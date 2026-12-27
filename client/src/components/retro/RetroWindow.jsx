import { RetroTitleBar } from './RetroTitleBar';
import { cn } from '../../utils/format';

export function RetroWindow({
  title,
  onClose,
  rightSlot,
  showControls = true,
  className,
  contentClassName,
  children,
}) {
  return (
    <section className={cn('retro-window w-full', className)}>
      <RetroTitleBar title={title} onClose={onClose} rightSlot={rightSlot} showControls={showControls} />
      <div className={cn('p-4 sm:p-6', contentClassName)}>{children}</div>
    </section>
  );
}
