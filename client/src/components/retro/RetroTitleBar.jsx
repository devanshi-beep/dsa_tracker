import { Minus, Square, X } from 'lucide-react';

export function RetroTitleBar({ title, onClose, rightSlot, showControls = true }) {
  return (
    <div className="retro-titlebar flex items-center justify-between gap-3 px-3.5 py-2 select-none">
      <span className="font-mono text-xs font-bold tracking-wide truncate text-[#2B231D]">
        {title}
      </span>

      <div className="flex items-center gap-1.5 shrink-0">
        {rightSlot}
        {showControls && (
          <div className="inline-flex items-center gap-1" aria-label="Window controls">
            <span className="retro-win-ctrl pointer-events-none opacity-85" aria-hidden="true">
              <Minus className="w-3 h-3 stroke-[2.75]" />
            </span>
            <span className="retro-win-ctrl pointer-events-none opacity-85" aria-hidden="true">
              <Square className="w-2.5 h-2.5 stroke-[2.75]" />
            </span>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="retro-win-ctrl retro-win-close"
                aria-label="Close window"
                title="Close window"
              >
                <X className="w-3 h-3 stroke-[2.75]" />
              </button>
            ) : (
              <span className="retro-win-ctrl pointer-events-none opacity-85" aria-hidden="true">
                <X className="w-3 h-3 stroke-[2.75]" />
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
