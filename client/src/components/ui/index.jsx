import { forwardRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/format';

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
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-5 py-3 text-sm gap-2',
    icon: 'p-2',
  };

  const variants = {
    primary: 'ui-btn-primary',
    secondary: 'ui-btn-secondary',
    ghost: 'rounded-ctrl text-text-secondary hover:text-text hover:bg-surface-muted transition-colors',
    danger:
      'rounded-ctrl border border-rose-500/40 bg-rose-500/15 text-rose-500 hover:bg-rose-500/25 font-semibold transition-colors',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-semibold disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap',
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
    neutral: 'bg-surface-muted text-text-secondary border-border/60',
    accent: 'bg-accent/20 text-accent-ink border-accent/40',
    cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    easy: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    medium: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    hard: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
    lime: 'bg-[#d4f82d] text-[#111111] border-[#141414]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border whitespace-nowrap',
        tones[tone] || tones.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }) {
  const map = {
    Easy: 'easy',
    Medium: 'medium',
    Hard: 'hard',
  };
  return <Badge tone={map[difficulty] || 'neutral'}>{difficulty}</Badge>;
}

export function StatusBadge({ status }) {
  const map = {
    Solved: 'easy',
    Attempted: 'medium',
    'Not Started': 'neutral',
  };
  return <Badge tone={map[status] || 'neutral'}>{status}</Badge>;
}

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn('ui-input w-full px-3.5 py-2.5 text-sm', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn('ui-input w-full px-3.5 py-2.5 text-sm resize-y min-h-[84px]', className)}
      {...props}
    />
  );
});

export function Select({ className, children, ...props }) {
  return (
    <select className={cn('ui-input w-full px-3.5 py-2.5 text-sm cursor-pointer', className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ children, required, className }) {
  return (
    <label className={cn('block text-xs font-semibold text-text-secondary mb-1.5', className)}>
      {children}
      {required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

export function ProgressBar({ value = 0, max = 100, className, barClassName, color }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn(
        'h-2.5 w-full rounded-full overflow-hidden bg-surface-muted border border-border/50',
        className
      )}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn('h-full rounded-full', !color && 'bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400', barClassName)}
        style={color ? { backgroundColor: color } : undefined}
      />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'ui-card flex flex-col items-center justify-center text-center py-12 px-6',
        className
      )}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-surface-muted border border-border flex items-center justify-center mb-4 text-accent-ink">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold text-text">{title}</h3>
      {description && <p className="text-sm text-text-muted mt-1.5 max-w-md">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-surface-muted', className)} />;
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'relative ui-card w-full max-h-[90vh] flex flex-col overflow-hidden p-0',
              sizes[size]
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-lg font-bold text-text">{title}</h2>
                {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5 flex-1">{children}</div>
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
        <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-500 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center justify-end gap-2.5 mt-6">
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
