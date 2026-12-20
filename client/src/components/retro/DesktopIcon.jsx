import { motion } from 'framer-motion';
import { FolderIcon } from './FolderIcon';
import { cn } from '../../utils/format';

export function DesktopIcon({ label, active = false, badge = null, onClick, icon: SubIcon, size = 56 }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -3 }}
      whileTap={{ y: 1, scale: 0.97 }}
      className={cn(
        'group flex flex-col items-center gap-1.5 p-2.5 rounded-lg border transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E58A35]',
        active
          ? 'bg-[#69734D]/15 border-[#424B32] border-dashed'
          : 'border-transparent hover:bg-[#E9E2CA]/70 hover:border-[#D9D2BC]'
      )}
    >
      <div className="relative">
        <FolderIcon size={size} badge={badge} />
        {SubIcon && (
          <SubIcon className="w-4 h-4 text-[#424B32] absolute bottom-[10px] left-1/2 -translate-x-1/2 pointer-events-none opacity-80" />
        )}
      </div>
      <span
        className={cn(
          'font-mono text-[11px] leading-tight font-semibold px-1.5 py-0.5 rounded max-w-[104px] break-words',
          active
            ? 'bg-[#69734D] text-[#F7F2E5]'
            : 'text-text group-hover:bg-[#E58A35]/25'
        )}
      >
        {label}
      </span>
    </motion.button>
  );
}
