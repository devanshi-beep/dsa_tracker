import { FolderIcon } from './FolderIcon';
import { cn } from '../../utils/format';

export function DesktopIcon({
  label,
  active = false,
  badge = null,
  onClick,
  icon: SubIcon,
  size = 48,
  desktopContrast = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex flex-col items-center gap-1.5 p-2 rounded-lg border-2 transition-colors text-center focus:outline-none',
        active
          ? 'bg-[#778EE8]/30 border-[#3C342E]'
          : desktopContrast
          ? 'border-transparent hover:bg-white/20'
          : 'border-transparent hover:bg-surface-hover'
      )}
    >
      <div className="relative transition-transform duration-150 group-hover:-translate-y-0.5">
        <FolderIcon size={size} badge={badge} />
        {SubIcon && (
          <SubIcon className="w-4 h-4 text-[#3C342E] absolute bottom-[9px] left-1/2 -translate-x-1/2 pointer-events-none" />
        )}
      </div>
      <span
        className={cn(
          'font-sans text-[11px] leading-tight font-bold px-1.5 py-0.5 rounded max-w-[90px] break-words',
          active
            ? 'bg-[#3C342E] text-[#FAF4E6]'
            : desktopContrast
            ? 'text-[#2B231D] bg-[#FAF4E6]/85 border border-[#3C342E]/40'
            : 'text-text'
        )}
      >
        {label}
      </span>
    </button>
  );
}
