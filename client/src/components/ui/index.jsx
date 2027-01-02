import { forwardRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '../../utils/format';

export function Card({ className, interactive = false, children, ...props }) {
  return (
    <div
      className={cn(
        'ui-card p-5',
        interactive && 'ui-card-interactive cursor-pointer',
        className
      )}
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
    sm: 'px-2.5 py-1.5 text-xs gap-1.5 h-8',
    md: 'px-3.5 py-2 text-sm gap-2 h-9',
    lg: 'px-4 py-2.5 text-sm gap-2 h-10',
    icon: 'h-8 w-8 p-0',
  };

  const variants = {
    primary: 'ui-btn-primary',
    orange: 'ui-btn-primary',
    secondary: 'ui-btn-secondary',
    ghost:
      'rounded-ctrl text-text-secondary hover:text-text hover:bg-surface-hover transition-colors font-medium',
    danger:
      'rounded-ctrl border border-danger/30 bg-danger/10 text-danger hover:bg-danger hover:text-white font-medium transition-colors',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60',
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
    neutral: 'bg-surface-muted text-text-secondary border-border',
    accent: 'bg-accent-soft text-accent-ink border-accent/25',
    cyan: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    blue: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    easy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    hard: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    lime: 'bg-accent-soft text-accent-ink border-accent/25',
    olive: 'bg-surface-muted text-text-secondary border-border',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border whitespace-nowrap',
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

export function ProgressBar({ value = 0, max = 100, colorClass = 'bg-accent', className }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn('h-1.5 w-full rounded-full bg-surface-muted overflow-hidden', className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'relative h-full rounded-full overflow-hidden',
          pct > 0 && 'av-shimmer',
          colorClass
        )}
      />
    </div>
  );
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
    <label className={cn('block text-xs font-medium text-text-secondary mb-1.5', className)}>
      {children}
      {required && <span className="text-danger ml-0.5">*</span>}
    </label>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'ui-card flex flex-col items-center justify-center text-center py-12 px-6 border-dashed',
        className
      )}
    >
      {Icon && (
        <div className="w-10 h-10 rounded-lg bg-surface-muted border border-border flex items-center justify-center mb-3 text-text-secondary">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-text">{title}</h3>
      {description && <p className="text-xs text-text-muted mt-1 max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-lg bg-surface-muted', className)} />;
}

export function PageHeader({ title, description, actions, className }) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border',
        className
      )}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-text">{title}</h1>
        {description && (
          <p className="text-sm text-text-secondary mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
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
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Dialog'}
            className={cn(
              'relative w-full max-h-[90vh] flex flex-col rounded-xl bg-surface border border-border-strong shadow-panel overflow-hidden',
              sizes[size]
            )}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-text truncate">{title || 'Dialog'}</h2>
                {subtitle && (
                  <p className="text-xs text-text-muted mt-0.5 leading-relaxed">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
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
        <div className="p-2 rounded-lg bg-danger/10 border border-danger/20 text-danger shrink-0">
          <AlertTriangle className="w-4 h-4" />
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
