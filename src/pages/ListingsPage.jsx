import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, Search, Eye, Pencil, Trash2, Tag } from "lucide-react";
import PillButton from "../components/PillButton";
import StatCard from "../components/StatCard";
import ConfirmDialog from "../components/ConfirmDialog";
import PreviewOverlay from "../components/PreviewOverlay";
import { formatPrice, formatRate, formatDate, isRateType } from "../lib/utils";
import { getListings, deleteListing, markAsSold, allMedia } from "../lib/listings";

const PUBLIC_SITE_URL = "https://areaproperties.in";

function countMedia(l) {
  const photos = l.photos?.length || 0;
  const videos = l.videos?.length || 0;
  const parts = [];
  if (photos) parts.push(`${photos} photo${photos > 1 ? "s" : ""}`);
  if (videos) parts.push(`${videos} video${videos > 1 ? "s" : ""}`);
  return parts.join(" and ");
}

function Price({ l }) {
  const rate = formatRate(l.price_amount, l.area_sqft);
  const total = formatPrice(l.price_amount);
  const [main, small] = isRateType(l.property_type) && rate ? [rate, `Total ${total}`] : [total, rate];
  return (
    <div className="tabular-nums whitespace-nowrap">
      <div className="text-neutral-900">{main}</div>
      <div className="text-xs text-neutral-500">{small}</div>
    </div>
  );
}

function Status({ l }) {
  const published = l.status === "Published";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${published ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-600"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${published ? "bg-emerald-500" : "bg-neutral-400"}`} />
      {l.status}
    </span>
  );
}

function Sale({ l }) {
  const sold = l.sale_status === "sold";
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${sold ? "bg-amber-50 text-amber-800" : "bg-blue-50 text-blue-700"}`}>
      {sold ? "Sold" : "For sale"}
    </span>
  );
}

// Buttons with words on a phone, icons with a tooltip in the table.
function Actions({ l, labels, onPreview, onSold, onDelete }) {
  const live = l.status === "Published";
  const style = labels
    ? "inline-flex items-center justify-center gap-2 min-h-11 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-800"
    : "inline-flex items-center justify-center w-10 h-10 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900";
  const text = (words) => (labels ? words : null);
  const name = (words) => (labels ? {} : { title: words, "aria-label": words });
  return (
    <div className={labels ? "grid grid-cols-2 gap-2 mt-4" : "flex items-center"}>
      {live ? (
        <a href={`${PUBLIC_SITE_URL}/property/${l.slug}`} target="_blank" rel="noopener noreferrer" className={style} {...name("See it on the website")}>
          <Eye className="w-4 h-4" /> {text("View")}
        </a>
      ) : (
        <button onClick={() => onPreview(l)} className={style} {...name("Preview the draft")}>
          <Eye className="w-4 h-4" /> {text("Preview")}
        </button>
      )}
      <Link to={`/wizard/${l.id}`} className={style} {...name("Edit")}>
        <Pencil className="w-4 h-4" /> {text("Edit")}
      </Link>
      {l.sale_status !== "sold" && (
        <button onClick={() => onSold(l)} className={style} {...name("Mark as sold")}>
          <Tag className="w-4 h-4" /> {text("Mark as sold")}
        </button>
      )}
      <button onClick={() => onDelete(l)} className={`${style} ${labels ? "!text-rose-600" : "hover:!text-rose-600"}`} {...name("Delete")}>
        <Trash2 className="w-4 h-4" /> {text("Delete")}
      </button>
    </div>
  );
}

export default function ListingsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [query, setQuery] = useState("");
  const [asking, setAsking] = useState(null); // { action: "sold" | "delete", listing }
  const [working, setWorking] = useState(false);
  const [preview, setPreview] = useState(null);
  const closePreview = useCallback(() => setPreview(null), []);

  useEffect(() => {
    if (location.state?.notice) navigate(".", { replace: true, state: null }); // shown once, not again after a refresh
  }, []);

  useEffect(() => {
    let active = true;
    getListings()
      .then((data) => { if (active) setListings(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleConfirmed() {
    const { action, listing } = asking;
    setAsking(null);
    setError("");
    setNotice("");
    setWorking(true);
    try {
      let filesLeft;
      if (action === "sold") {
        filesLeft = await markAsSold(listing.id);
        setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, sale_status: "sold", photos: [], videos: [] } : l)));
        setNotice("Marked as sold.");
      } else {
        filesLeft = await deleteListing(listing.id);
        setListings((prev) => prev.filter((l) => l.id !== listing.id));
        setNotice("Listing deleted.");
      }
      if (filesLeft > 0) setError(`${filesLeft} of its photos and videos could not be deleted from storage.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setWorking(false);
    }
  }

  const search = query.trim().toLowerCase();
  const filtered = listings.filter((l) => l.title.toLowerCase().includes(search) || l.locality.toLowerCase().includes(search));
  const published = listings.filter((l) => l.status === "Published").length;
  const drafts = listings.filter((l) => l.status === "Draft").length;
  const actions = {
    onPreview: setPreview,
    onSold: (listing) => setAsking({ action: "sold", listing }),
    onDelete: (listing) => setAsking({ action: "delete", listing }),
  };
  const files = asking && allMedia(asking.listing).length > 0 ? countMedia(asking.listing) : "";

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Listings</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{listings.length} total properties</p>
        </div>
        <PillButton onClick={() => navigate("/wizard")}><Plus className="w-4 h-4" /> Add property</PillButton>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Total listings" value={listings.length} />
        <StatCard label="Published" value={published} />
        <StatCard label="Drafts" value={drafts} />
      </div>

      <div className="flex items-center gap-2 mb-4 px-3.5 py-2.5 rounded-xl bg-neutral-50 max-w-sm">
        <Search className="w-4 h-4 text-neutral-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search listings" aria-label="Search listings" className="bg-transparent outline-none text-sm w-full" />
      </div>

      {working && <p className="text-sm text-neutral-500 mb-4">Working…</p>}
      {notice && <p role="status" className="text-sm text-emerald-800 bg-emerald-50 rounded-xl px-4 py-3 mb-4">{notice}</p>}
      {error && <p role="alert" className="text-sm text-rose-600 mb-4">{error}</p>}

      <div className={working ? "opacity-50 pointer-events-none" : ""}>
        <div className="md:hidden space-y-3">
          {filtered.map((l) => (
            <div key={l.id} className="rounded-2xl border border-neutral-200 p-4">
              <div className="flex gap-2 mb-2"><Status l={l} /><Sale l={l} /></div>
              <div className="font-medium text-neutral-900 leading-snug">{l.title}</div>
              <div className="text-xs text-neutral-500 mt-1 mb-2">{l.locality} · {l.property_type} · {formatDate(l.created_at)}</div>
              <Price l={l} />
              <Actions l={l} labels {...actions} />
            </div>
          ))}
        </div>

        {filtered.length > 0 && (
          <div className="hidden md:block rounded-2xl border border-neutral-200 overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-neutral-50 text-left text-neutral-500">
                  {["Property", "Price", "Type", "Status", "Sale", "Added", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.map((l) => (
                  <tr key={l.id} className="border-t border-neutral-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-neutral-900 line-clamp-2 max-w-xs">{l.title}</div>
                      <div className="text-xs text-neutral-500">{l.locality}</div>
                    </td>
                    <td className="px-4 py-3"><Price l={l} /></td>
                    <td className="px-4 py-3 text-neutral-600">{l.property_type}</td>
                    <td className="px-4 py-3"><Status l={l} /></td>
                    <td className="px-4 py-3"><Sale l={l} /></td>
                    <td className="px-4 py-3 text-neutral-500 whitespace-nowrap">{formatDate(l.created_at)}</td>
                    <td className="px-2 py-3"><Actions l={l} {...actions} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {loading && <div className="text-center py-16 text-neutral-500 text-sm">Loading listings…</div>}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16 text-neutral-500 text-sm">
            {listings.length === 0 ? "No listings yet. Add your first property." : "No listings match your search."}
          </div>
        )}
      </div>

      {preview && <PreviewOverlay listing={preview} onClose={closePreview} />}
      {asking && (
        <ConfirmDialog
          title={asking.action === "sold" ? "Mark as sold?" : "Delete this listing?"}
          confirmLabel={asking.action === "sold" ? "Mark as sold" : "Delete"}
          onConfirm={handleConfirmed}
          onCancel={() => setAsking(null)}
        >
          <p className="font-medium text-neutral-900">{asking.listing.title}</p>
          <p className="mt-2">
            {asking.action === "sold"
              ? "It leaves the listings on your website, and its own page says it has been sold."
              : asking.listing.status === "Published" ? "It disappears from your website and from here." : "It disappears from here."}
            {files && ` Its ${files} will be deleted too.`} This can't be undone.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}
