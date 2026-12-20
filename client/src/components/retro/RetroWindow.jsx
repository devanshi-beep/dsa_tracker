import { motion } from 'framer-motion';
import { RetroTitleBar } from './RetroTitleBar';
import { cn } from '../../utils/format';

export function RetroWindow({
  title,
  onClose,
  rightSlot,
  className,
  contentClassName,
  children,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={cn('retro-window w-full', className)}
    >
      <RetroTitleBar title={title} onClose={onClose} rightSlot={rightSlot} />
      <div className={cn('p-4 sm:p-6', contentClassName)}>{children}</div>
    </motion.section>
  );
}
