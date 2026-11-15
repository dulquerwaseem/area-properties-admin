import { useState } from "react";
import DetailsStep from "./wizard/DetailsStep";
import ReviewStep from "./wizard/ReviewStep";
import { SAMPLE_MEDIA } from "../lib/sampleMedia";
import { uploadMedia } from "../lib/listings";
import { buildSlug, sortMedia } from "../lib/utils";
import { generateSeo } from "../lib/generateSeo";

async function resolveMediaFile(m) {
  if (m.file) return m.file;
  const res = await fetch(m.src);
  const blob = await res.blob();
  return new File([blob], m.name || "media", { type: blob.type });
}

export default function WizardPage({ onPublish, onCancel }) {
  const [step, setStep] = useState("details");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    headline: "",
    description: "",
    locality: "",
    type: "Plot",
    bhk: "2",
    facing: "East",
    size: "",
    price: "",
    approval: "BDA Approved",
    project: "",
    amenities: [{ icon: "", name: "", distance: "" }],
  });
  const [media, setMedia] = useState(sortMedia(SAMPLE_MEDIA));
  const [phase, setPhase] = useState("");
  const [seo, setSeo] = useState(null);
  const showBhk = form.type === "Villa" || form.type === "Flat";

  async function handleGenerateSeo() {
    const photos = media.filter((m) => m.type === "image");
    const result = await generateSeo({
      title: form.headline,
      description: form.description,
      locality: form.locality,
      propertyType: form.type,
      priceAmount: Number(form.price) || 0,
      areaSqft: Number(form.size) || 0,
      bhk: showBhk ? Number(form.bhk) : null,
      amenities: form.amenities,
      photoCount: photos.length,
    });
    setSeo({
      metaTitle: result.metaTitle,
      metaDescription: result.metaDescription,
      ogDescription: result.ogDescription,
      altTexts: photos.map((_, i) => result.altTexts[i] || ""),
    });
  }

  function handleContinue() {
    if (!form.headline.trim() || !form.description.trim() || !form.locality.trim() || !form.size || !form.price) {
      setError("Add the headline, description, location, size and price before continuing.");
      return;
    }
    setError("");
    setStep("review");
  }

  async function handlePublish(status) {
    setError("");
    setPhase("uploading");
    const slug = buildSlug(form.headline);
    const folder = slug || "temp";
    const photos = [];
    const videos = [];
    try {
      for (const m of media) {
        try {
          const file = await resolveMediaFile(m);
          const url = await uploadMedia(file, folder);
          if (m.type === "video") videos.push(url); else photos.push(url);
        } catch (err) {
          throw new Error(`Failed to upload "${m.name}": ${err.message}`);
        }
      }
    } catch (err) {
      setError(err.message);
      setPhase("");
      return;
    }

    setPhase("publishing");
    try {
      await onPublish({
        title: form.headline,
        property_type: form.type,
        price_amount: Number(form.price) || 0,
        locality: form.locality,
        latitude: null,
        longitude: null,
        area_sqft: Number(form.size) || 0,
        bhk: showBhk ? Number(form.bhk) : null,
        slug,
        description: form.description,
        meta_title: seo?.metaTitle || form.headline,
        meta_description: seo?.metaDescription || form.description,
        og_description: seo?.ogDescription || null,
        photo_alt_texts: seo?.altTexts || [],
        amenities: form.amenities.filter((a) => a.name.trim()),
        photos,
        videos,
        status,
      });
    } catch (err) {
      setError(err.message || "Failed to publish listing.");
    } finally {
      setPhase("");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8 gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Add property</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {step === "details" ? "Step 1 of 2 — property details" : "Step 2 of 2 — review & publish"}
          </p>
        </div>
        <button onClick={onCancel} className="text-sm text-neutral-500 hover:text-neutral-900">Cancel</button>
      </div>

      {step === "details" && (
        <DetailsStep form={form} setForm={setForm} media={media} setMedia={setMedia} onContinue={handleContinue} error={error} />
      )}
      {step === "review" && (
        <ReviewStep
          form={form}
          media={media}
          seo={seo}
          setSeo={setSeo}
          onGenerateSeo={handleGenerateSeo}
          onPublish={handlePublish}
          onBack={() => setStep("details")}
          error={error}
          phase={phase}
        />
      )}
    </div>
  );
}
