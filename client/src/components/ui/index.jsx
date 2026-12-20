import { forwardRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/format';
import { RetroTitleBar } from '../retro/RetroTitleBar';

export function Card({ className, interactive = false, children, ...props }) {
  return (
    <div
      className={cn('ui-card p-5', interactive && 'ui-card-interactive cursor-pointer', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}) {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-sm gap-2',
    icon: 'p-2',
  };

  const variants = {
    primary: 'ui-btn-primary',
    orange: 'ui-btn-orange',
    secondary: 'ui-btn-secondary',
    ghost: 'rounded-ctrl text-text-secondary hover:text-text hover:bg-surface-muted transition-colors',
    danger:
      'rounded-ctrl border-[1.5px] border-[#424B32] bg-[#d65a4f] text-white hover:brightness-105 font-bold shadow-[2px_2px_0px_#424B32] transition-all',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-bold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = 'neutral', className, children }) {
  const tones = {
    neutral: 'bg-surface-muted text-text-secondary border-border/70',
    accent: 'bg-[#F4D75E]/55 text-[#282A22] border-[#424B32]',
    cyan: 'bg-[#69734D]/20 text-text border-[#424B32]',
    blue: 'bg-[#69734D]/20 text-text border-[#424B32]',
    easy: 'bg-[#dce8cf] text-[#2f5228] border-[#3f6f3b]',
    medium: 'bg-[#fbe6cc] text-[#8c4b0e] border-[#c46e18]',
    hard: 'bg-[#f6d6d4] text-[#8e2925] border-[#b83b36]',
    lime: 'bg-[#F4D75E] text-[#282A22] border-[#424B32]',
    olive: 'bg-[#69734D] text-[#F7F2E5] border-[#424B32]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold rounded border whitespace-nowrap uppercase tracking-wide',
        tones[tone] || tones.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }) {
  const map = { Easy: 'easy', Medium: 'medium', Hard: 'hard' };
  return <Badge tone={map[difficulty] || 'neutral'}>{difficulty}</Badge>;
}

export function StatusBadge({ status }) {
  const map = { Solved: 'easy', Attempted: 'medium', 'Not Started': 'neutral' };
  return <Badge tone={map[status] || 'neutral'}>{status}</Badge>;
}

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn('ui-input w-full px-3 py-2 text-sm', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn('ui-input w-full px-3 py-2 text-sm resize-y min-h-[82px]', className)}
      {...props}
    />
  );
});

export function Select({ className, children, ...props }) {
  return (
    <select className={cn('ui-input w-full px-3 py-2 text-sm cursor-pointer', className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ children, required, className }) {
  return (
    <label className={cn('block text-[11px] font-mono font-bold uppercase tracking-wide text-text-secondary mb-1.5', className)}>
      {children}
      {required && <span className="text-[#c0392b] ml-0.5">*</span>}
    </label>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'ui-card flex flex-col items-center justify-center text-center py-10 px-6 border-dashed',
        className
      )}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-lg bg-[#F4D75E]/60 border-[1.5px] border-[#424B32] flex items-center justify-center mb-3 text-[#282A22]">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-base font-bold text-text">{title}</h3>
      {description && <p className="text-xs text-text-muted mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-lg bg-surface-muted border border-border/30', className)} />;
}

export function Modal({ open, onClose, title, subtitle, size = 'lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-4xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#282A22]/55"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className={cn(
              'relative retro-window w-full max-h-[90vh] flex flex-col p-0',
              sizes[size]
            )}
          >
            <RetroTitleBar
              title={`C:\\ALGOVAULT\\${String(title || 'DIALOG').toUpperCase().replace(/\s+/g, '_')}`}
              onClose={onClose}
            />
            {subtitle && (
              <div className="px-5 py-2 bg-surface-muted/70 border-b border-border/60 text-xs text-text-muted">
                {subtitle}
              </div>
            )}
            <div className="overflow-y-auto px-5 py-4 flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmText = 'Delete',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-[#f6d6d4] border border-[#b83b36] text-[#8e2925] shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center justify-end gap-2 mt-5">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting...' : confirmText}
        </Button>
      </div>
    </Modal>
  );
}
