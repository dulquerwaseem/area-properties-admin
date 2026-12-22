import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

// Plots are always advertised by rate, never by total price.
function priceText({ propertyType, priceAmount, areaSqft }: any) {
  if (propertyType === "Plot" && areaSqft > 0) {
    return `₹${Math.round(priceAmount / areaSqft).toLocaleString("en-IN")} per sq.ft`;
  }
  return `₹${priceAmount.toLocaleString("en-IN")}`;
}

function buildPrompt(input: any) {
  const { title, description, locality, propertyType, areaSqft, bhk, facing, approval, project, amenities, photoCount } = input;
  const nearby = (amenities || [])
    .filter((a: any) => a.name?.trim())
    .map((a: any) => `${a.name}${a.distance ? ` (${a.distance})` : ""}`)
    .join(", ") || "none listed";
  return `Write the search and sharing texts for one listing on Area Properties, a real estate website in Bengaluru, India. Buyers see them in Google results and in WhatsApp link previews.

<listing>
Headline: ${title || "(not set)"}
Description: ${description || "(not set)"}
Location: ${locality || "(not set)"}
Property type: ${propertyType}${bhk ? ` (${bhk} BHK)` : ""}
Size: ${areaSqft} sq.ft
Price: ${priceText(input)}
Facing: ${facing || "(not set)"}
Approval: ${approval || "(not set)"}
Project or layout: ${project || "(not set)"}
Nearby: ${nearby}
Number of photos: ${photoCount}
</listing>

What to write:
- metaTitle: at most 60 characters, with the property type and the location.
- metaDescription: at most 160 characters, with the price and the most useful nearby place.
- ogDescription: at most 200 characters, a little warmer, for link previews.
- altTexts: exactly ${photoCount} short photo descriptions, all different. You cannot see the photos, so describe the property and its location in each one, and do not claim to know what a photo shows.

House rules:
- Use only facts from the listing. Buyers rely on these texts, so never add or guess a fact.
- Write the price exactly as given above. For a plot, never work out or mention a total price, and never write that the price is negotiable.
- For BDA property say "BDA site". Never write "BDA approved" or "BDA allotted".
- Write the location exactly as given.
- Leave out phone numbers, property documents, brokers and brokerage.
- Plain, simple English without exclamation marks.`;
}

const ANSWER_FORMAT = {
  type: "json_schema" as const,
  schema: {
    type: "object",
    properties: {
      metaTitle: { type: "string" },
      metaDescription: { type: "string" },
      ogDescription: { type: "string" },
      altTexts: { type: "array", items: { type: "string" } },
    },
    required: ["metaTitle", "metaDescription", "ogDescription", "altTexts"],
    additionalProperties: false,
  },
};

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    // Every use costs money, so only the owner's login may call this.
    const { data: isOwner } = await ctx.supabase.rpc("is_owner");
    if (isOwner !== true) {
      return Response.json({ error: "You don't have access to this." }, { status: 403 });
    }

    const input = await req.json().catch(() => null);
    if (
      !input ||
      typeof input.propertyType !== "string" ||
      typeof input.priceAmount !== "number" ||
      typeof input.areaSqft !== "number"
    ) {
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const photoCount = Math.max(0, Number(input.photoCount) || 0);

    let response;
    try {
      response = await client.messages.create({
        model: "claude-sonnet-5",
        max_tokens: 8000,
        output_config: { effort: "low", format: ANSWER_FORMAT },
        messages: [{ role: "user", content: buildPrompt({ ...input, photoCount }) }],
      });
    } catch {
      return Response.json({ error: "Couldn't reach the SEO generator. Please check your connection and try again." }, { status: 502 });
    }

    // Anything other than a finished answer (cut off or declined) is not usable.
    const text = response.stop_reason === "end_turn" ? (response.content as any[]).find((block) => block.type === "text")?.text : undefined;
    if (!text) {
      return Response.json({ error: "The SEO generator didn't finish its answer. Please try again." }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return Response.json({ error: "The SEO generator returned an unexpected format. Please try again." }, { status: 502 });
    }

    const { metaTitle, metaDescription, altTexts, ogDescription } = parsed || {};
    if (
      typeof metaTitle !== "string" ||
      typeof metaDescription !== "string" ||
      typeof ogDescription !== "string" ||
      !Array.isArray(altTexts)
    ) {
      return Response.json({ error: "The SEO generator response was missing expected fields. Please try again." }, { status: 502 });
    }

    return Response.json({ metaTitle, metaDescription, ogDescription, altTexts });
  }),
};
