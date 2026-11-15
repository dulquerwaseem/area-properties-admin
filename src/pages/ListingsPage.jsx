import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Eye, Pencil, Trash2, Tag } from "lucide-react";
import PillButton from "../components/PillButton";
import StatCard from "../components/StatCard";
import { formatPrice, formatDate } from "../lib/utils";
import { getListings, deleteListing, markAsSold } from "../lib/listings";

const PUBLIC_SITE_URL = "https://areaproperties.in";

export default function ListingsPage({ onAdd }) {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [workingId, setWorkingId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getListings()
      .then((data) => { if (active) setListings(data); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Delete this listing? This can't be undone.")) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMarkSold(listing) {
    if (!window.confirm("Mark this listing as sold? This permanently deletes all of its photos and videos and can't be undone.")) return;
    setError("");
    setWorkingId(listing.id);
    try {
      await markAsSold(listing.id, listing.slug);
      setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, sale_status: "sold", photos: [], videos: [] } : l)));
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId(null);
    }
  }

  const filtered = listings.filter((l) => l.title.toLowerCase().includes(query.toLowerCase()) || l.locality.toLowerCase().includes(query.toLowerCase()));
  const published = listings.filter((l) => l.status === "Published").length;
  const drafts = listings.filter((l) => l.status === "Draft").length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Listings</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{listings.length} total properties</p>
        </div>
        <PillButton onClick={onAdd} variant="accent"><Plus className="w-4 h-4" /> Add property</PillButton>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <StatCard label="Total listings" value={listings.length} />
        <StatCard label="Published" value={published} />
        <StatCard label="Drafts" value={drafts} />
      </div>

      <div className="flex items-center gap-2 mb-4 px-3.5 py-2.5 rounded-xl bg-neutral-50 max-w-sm">
        <Search className="w-4 h-4 text-neutral-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search listings" className="bg-transparent outline-none text-sm w-full" />
      </div>

      {error && <p className="text-sm text-rose-600 mb-4">{error}</p>}

      <div className="rounded-2xl border border-neutral-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-neutral-50 text-left text-neutral-500">
              <th className="px-4 py-3 font-medium">Property</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Sale</th>
              <th className="px-4 py-3 font-medium">Added</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-t border-neutral-100">
                <td className="px-4 py-3">
                  <div className="font-medium text-neutral-900 line-clamp-1 max-w-xs">{l.title}</div>
                  <div className="text-xs text-neutral-400">{l.locality}</div>
                </td>
                <td className="px-4 py-3 text-neutral-700 tabular-nums whitespace-nowrap">{formatPrice(l.price_amount)}</td>
                <td className="px-4 py-3 text-neutral-500">{l.property_type}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${l.status === "Published" ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${l.status === "Published" ? "bg-emerald-500" : "bg-neutral-400"}`} />
                    {l.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${l.sale_status === "sold" ? "bg-neutral-900 text-white" : "bg-blue-50 text-blue-600"}`}>
                    {l.sale_status === "sold" ? "Sold" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-400 whitespace-nowrap">{formatDate(l.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-neutral-400">
                    <button
                      onClick={() => window.open(`${PUBLIC_SITE_URL}/property/${l.slug}`, "_blank", "noopener,noreferrer")}
                      title="View live listing"
                      className="hover:text-neutral-900"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate(`/wizard/${l.id}`)}
                      title="Edit listing"
                      className="hover:text-neutral-900"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {l.sale_status !== "sold" && (
                      <button
                        onClick={() => handleMarkSold(l)}
                        disabled={workingId === l.id}
                        title="Mark as sold"
                        className="hover:text-neutral-900 disabled:opacity-50"
                      >
                        <Tag className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(l.id)} className="hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && (
          <div className="text-center py-16 text-neutral-400 text-sm">Loading listings…</div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-neutral-400 text-sm">
            {listings.length === 0 ? "No listings yet. Add your first property." : "No listings match your search."}
          </div>
        )}
      </div>
    </div>
  );
}
