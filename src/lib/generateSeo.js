import { supabase } from "./supabase";

export async function generateSeo(input) {
  const { data, error } = await supabase.functions.invoke("generate-seo", { body: input });
  if (error) {
    throw new Error(error.message || "Couldn't reach the SEO generator. Please check your connection and try again.");
  }
  if (data?.error) {
    throw new Error(data.error);
  }

  const { metaTitle, metaDescription, altTexts, ogDescription } = data || {};
  if (
    typeof metaTitle !== "string" ||
    typeof metaDescription !== "string" ||
    typeof ogDescription !== "string" ||
    !Array.isArray(altTexts)
  ) {
    throw new Error("The SEO generator response was missing expected fields. Please try again.");
  }

  return { metaTitle, metaDescription, ogDescription, altTexts };
}
