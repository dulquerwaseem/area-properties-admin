import { useEffect, useRef } from "react";
import PillButton from "./PillButton";

export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel = "Cancel", onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      className="w-[calc(100%-2rem)] max-w-sm rounded-2xl p-6 text-neutral-900 backdrop:bg-black/40"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="text-sm text-neutral-600 leading-relaxed mt-2">{children}</div>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6">
        <PillButton variant="outline" onClick={onCancel}>{cancelLabel}</PillButton>
        <PillButton variant="danger" onClick={onConfirm}>{confirmLabel}</PillButton>
      </div>
    </dialog>
  );
}
