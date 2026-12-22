import { GRADIENT } from "../lib/constants";

const VARIANTS = {
  accent: "text-white hover:opacity-90",
  outline: "border border-neutral-300 text-neutral-900 bg-white hover:border-neutral-500",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

export default function PillButton({ children, onClick, variant = "accent", className = "", type = "button", disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium text-sm px-5 min-h-11 transition ${VARIANTS[variant]} ${className} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      style={variant === "accent" ? { background: GRADIENT } : undefined}
    >
      {children}
    </button>
  );
}
