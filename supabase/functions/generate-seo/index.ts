import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

function buildPrompt({ title, description, locality, propertyType, priceAmount, areaSqft, bhk, amenities, photoCount }: any) {
  const amenityList = (amenities || [])
    .filter((a: any) => a.name?.trim())
    .map((a: any) => `${a.name}${a.distance ? ` (${a.distance})` : ""}`)
    .join(", ") || "none listed";

  return `You are writing SEO metadata for a real estate listing on an Indian property website called Area Properties.

Listing facts:
- Headline: ${title || "(not set)"}
- Description: ${description || "(not set)"}
- Locality: ${locality || "(not set)"}
- Property type: ${propertyType}${bhk ? ` (${bhk} BHK)` : ""}
- Price: ₹${priceAmount}
- Size: ${areaSqft} sq.ft
- Nearby amenities: ${amenityList}
- Number of photos: ${photoCount}

Generate SEO metadata as a JSON object with exactly these keys:
- "metaTitle": under 60 characters, compelling, must include the property type and the locality.
- "metaDescription": under 160 characters, should reference price or size and a key amenity if one is relevant.
- "altTexts": an array of exactly ${photoCount} descriptive, SEO-friendly alt text strings, one per photo. Each must be distinct and specific to this property — grounded in the facts above (locality, property type, approval/amenities if mentioned) — not generic and not repeated across entries.
- "ogDescription": a slightly more narrative version for social share previews, under 200 characters.

Respond with ONLY the JSON object. No markdown fences, no commentary, no leading or trailing text.`;
}

function extractJson(text: string) {
  const match = text.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : text);
}

export default {
  fetch: withSupabase({ auth: ["publishable", "secret"] }, async (req) => {
    if (req.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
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
        max_tokens: 2048,
        messages: [{ role: "user", content: buildPrompt({ ...input, photoCount }) }],
      });
    } catch {
      return Response.json({ error: "Couldn't reach the SEO generator. Please check your connection and try again." }, { status: 502 });
    }

    const text = response?.content?.find((block: any) => block.type === "text")?.text;
    if (!text) {
      return Response.json({ error: "The SEO generator returned an empty response." }, { status: 502 });
    }

    let parsed;
    try {
      parsed = extractJson(text);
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
