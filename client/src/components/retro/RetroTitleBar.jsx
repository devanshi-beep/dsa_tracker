import { X } from 'lucide-react';

export function RetroTitleBar({ title, onClose, rightSlot, compact = false }) {
  return (
    <div
      className={`retro-titlebar flex items-center justify-between gap-3 select-none ${
        compact ? 'px-3 py-1.5' : 'px-3.5 py-2'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-[#F4D75E] border border-[#282A22]" />
          <span className="w-2 h-2 rounded-full bg-[#E58A35] border border-[#282A22]" />
        </span>
        <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-wide truncate text-[#F7F2E5]">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {rightSlot}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="retro-close-btn"
            aria-label="Close window"
            title="Close window"
          >
            <X className="w-3.5 h-3.5 stroke-[2.75]" />
          </button>
        )}
      </div>
    </div>
  );
}
