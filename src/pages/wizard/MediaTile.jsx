import { ChevronLeft, ChevronRight, Play, Star, X } from "lucide-react";

export default function MediaTile({ item, name, isMain, canMoveBack, canMoveOn, onMove, onMakeMain, onRemove }) {
  const button = "flex items-center justify-center h-11 text-neutral-700 hover:bg-neutral-100 disabled:opacity-25 disabled:hover:bg-transparent";
  return (
    <div className="rounded-xl overflow-hidden border border-neutral-200">
      <div className="relative aspect-square bg-neutral-100">
        {item.type === "video" ? (
          <>
            <video src={`${item.src}#t=0.1`} className="w-full h-full object-cover" muted playsInline preload="metadata" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/25">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center">
                <Play className="w-4 h-4 text-neutral-900" fill="currentColor" />
              </div>
            </div>
          </>
        ) : (
          <img src={item.src} className="w-full h-full object-cover" alt="" />
        )}
        {isMain && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-neutral-900 shadow-sm">
            <Star className="w-3 h-3 text-amber-500" fill="currentColor" /> Main photo
          </span>
        )}
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} title="Remove" className="absolute top-0 right-0 w-11 h-11 flex items-center justify-center">
          <span className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center"><X className="w-4 h-4 text-neutral-700" /></span>
        </button>
      </div>
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem]">
        <button type="button" onClick={() => onMove(-1)} disabled={!canMoveBack} aria-label={`Move ${name} earlier`} title="Move earlier" className={button}>
          <ChevronLeft className="w-5 h-5" />
        </button>
        {item.type === "image" && !isMain ? (
          <button type="button" onClick={onMakeMain} aria-label={`Make ${name} the main photo`} className={`${button} text-xs font-medium`}>Make main</button>
        ) : <span />}
        <button type="button" onClick={() => onMove(1)} disabled={!canMoveOn} aria-label={`Move ${name} later`} title="Move later" className={button}>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
