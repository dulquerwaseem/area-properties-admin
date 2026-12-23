import StatCard from "./StatCard";

export const PERIODS = [
  { label: "Today", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "All", days: null },
];

export default function VisitorCards({ visits, days, onDays }) {
  const show = (kind) => (visits ? visits.site[kind].toLocaleString("en-IN") : "–");
  return (
    <section aria-label="Website visitors" className="mb-6">
      <div role="group" aria-label="Period" className="inline-flex rounded-full bg-neutral-100 p-1 mb-3">
        {PERIODS.map((p) => (
          <button
            key={p.label}
            onClick={() => onDays(p.days)}
            aria-pressed={days === p.days}
            className={`min-h-10 px-3.5 rounded-full text-sm font-medium transition ${days === p.days ? "bg-white text-blue-700 shadow-sm" : "text-neutral-600"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Website visitors" value={show("visit")} />
        <StatCard label="Tapped WhatsApp" value={show("whatsapp")} />
        <StatCard label="Tapped Call" value={show("call")} />
      </div>
      <p className="text-xs text-neutral-500 mt-2">
        Each phone or computer counts once a day. Open your website once with the View button, and your own visits stop counting on that device.
      </p>
    </section>
  );
}
