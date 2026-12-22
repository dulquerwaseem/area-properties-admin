import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import DetailsStep from "./wizard/DetailsStep";
import ReviewStep from "./wizard/ReviewStep";
import { SAMPLE_MEDIA } from "../lib/sampleMedia";
import { uploadMedia, getListing } from "../lib/listings";
import { buildSlug, sortMedia } from "../lib/utils";
import { generateSeo } from "../lib/generateSeo";

async function resolveMediaFile(m) {
  if (m.file) return m.file;
  const res = await fetch(m.src);
  const blob = await res.blob();
  return new File([blob], m.name || "media", { type: blob.type });
}

function mediaFromUrls(urls, type) {
  return (urls || []).map((url) => ({ type, src: url, url, name: url.split("/").pop() || "media" }));
}

const EMPTY_FORM = {
  headline: "",
  description: "",
  locality: "",
  type: "Plot",
  bhk: "2",
  facing: "East",
  size: "",
  price: "",
  approval: "BDA Site",
  project: "",
  amenities: [{ icon: "", name: "", distance: "" }],
};

// We always say "BDA Site". Listings saved earlier may still hold the old "BDA Approved" / "BDA Allotted".
function approvalLabel(saved) {
  return !saved || saved === "BDA Approved" || saved === "BDA Allotted" ? "BDA Site" : saved;
}

export default function WizardPage({ onPublish, onCancel }) {
  const { id: listingId } = useParams();
  const [step, setStep] = useState("details");
  const [error, setError] = useState("");
  const [loadingListing, setLoadingListing] = useState(!!listingId);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [media, setMedia] = useState(() => (listingId ? [] : sortMedia(SAMPLE_MEDIA)));
  const [phase, setPhase] = useState("");
  const [seo, setSeo] = useState(null);
  const showBhk = form.type === "Villa" || form.type === "Flat";

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    setLoadingListing(true);
    setLoadError("");
    getListing(listingId)
      .then((row) => {
        if (!active) return;
        setForm((f) => ({
          ...f,
          headline: row.title || "",
          description: row.description || "",
          locality: row.locality || "",
          type: row.property_type || "Plot",
          bhk: row.bhk ? String(row.bhk) : "2",
          facing: row.facing || "East",
          size: row.area_sqft ? String(row.area_sqft) : "",
          price: row.price_amount ? String(row.price_amount) : "",
          approval: approvalLabel(row.approval),
          project: row.project || "",
          amenities: row.amenities?.length
            ? row.amenities.map((a) => ({ icon: a.icon || a.type || "", name: a.name || "", distance: a.distance || "" }))
            : [{ icon: "", name: "", distance: "" }],
        }));
        const photoMedia = mediaFromUrls(row.photos, "image");
        const videoMedia = mediaFromUrls(row.videos, "video");
        setMedia(sortMedia([...photoMedia, ...videoMedia]));
        if (row.meta_title || row.meta_description || row.og_description) {
          setSeo({
            metaTitle: row.meta_title || "",
            metaDescription: row.meta_description || "",
            ogDescription: row.og_description || "",
            altTexts: photoMedia.map((_, i) => (row.photo_alt_texts || [])[i] || ""),
          });
        }
      })
      .catch((err) => { if (active) setLoadError(err.message); })
      .finally(() => { if (active) setLoadingListing(false); });
    return () => { active = false; };
  }, [listingId]);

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
          if (m.url) {
            if (m.type === "video") videos.push(m.url); else photos.push(m.url);
            continue;
          }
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
        facing: form.facing,
        approval: form.approval,
        project: form.project || null,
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
      }, listingId);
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
          <h1 className="text-2xl font-semibold text-neutral-900">{listingId ? "Edit property" : "Add property"}</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {step === "details" ? "Step 1 of 2 — property details" : "Step 2 of 2 — review & publish"}
          </p>
        </div>
        <button onClick={onCancel} className="text-sm text-neutral-500 hover:text-neutral-900">Cancel</button>
      </div>

      {loadingListing && (
        <div className="text-center py-16 text-neutral-400 text-sm">Loading listing…</div>
      )}
      {!loadingListing && loadError && (
        <p className="text-sm text-rose-600">{loadError}</p>
      )}

      {!loadingListing && !loadError && step === "details" && (
        <DetailsStep form={form} setForm={setForm} media={media} setMedia={setMedia} onContinue={handleContinue} error={error} />
      )}
      {!loadingListing && !loadError && step === "review" && (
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
