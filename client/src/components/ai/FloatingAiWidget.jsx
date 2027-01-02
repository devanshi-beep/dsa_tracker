import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, X, Maximize2, ChevronUp } from 'lucide-react';
import { useAiWidget } from '../../context/AiWidgetContext';
import { AiChatPanel } from './AiChatPanel';
import { AiOrb } from './AiOrb';

export function FloatingAiWidget() {
  const {
    isOpen,
    isMinimized,
    activeContext,
    openWidget,
    closeWidget,
    toggleMinimize,
  } = useAiWidget();
  const location = useLocation();
  const navigate = useNavigate();

  const isAssistantRoute = location.pathname.startsWith('/assistant');

  useEffect(() => {
    if (!isOpen || isMinimized || isAssistantRoute) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        toggleMinimize();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isMinimized, isAssistantRoute, toggleMinimize]);

  if (isAssistantRoute) return null;

  const headerSubtitle = activeContext?.problemTitle
    ? activeContext.problemTitle
    : 'DSA Copilot';

  return (
    <AnimatePresence mode="wait">
      {/* Expanded floating copilot panel */}
      {isOpen && !isMinimized && (
        <motion.aside
          key="ai-panel"
          aria-label="AlgoVault AI Assistant"
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[420px] max-w-[440px] h-[min(600px,calc(100dvh-4.5rem))] sm:h-[min(640px,calc(100dvh-2.5rem))] flex flex-col rounded-xl bg-surface border border-border-strong shadow-panel overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-border bg-bg-elevated shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <AiOrb size="sm" float={false} />
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-semibold text-text truncate flex items-center gap-1.5">
                  AI Assistant
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                </div>
                <div className="text-[11px] text-text-muted truncate max-w-[210px] sm:max-w-[240px]">
                  {headerSubtitle}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  closeWidget();
                  navigate('/assistant');
                }}
                className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
                title="Open full view"
                aria-label="Open full AI Assistant view"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={toggleMinimize}
                className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
                title="Minimize"
                aria-label="Minimize chat"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={closeWidget}
                className="p-1.5 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                title="Close"
                aria-label="Close chat"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 min-h-0 flex flex-col p-3 bg-surface overflow-hidden">
            <AiChatPanel
              problemId={activeContext?.problemId || null}
              problemTitle={activeContext?.problemTitle || null}
              activeApproachIndex={activeContext?.activeApproachIndex ?? null}
              compact
              floating
            />
          </div>
        </motion.aside>
      )}

      {/* Minimized bar */}
      {isOpen && isMinimized && (
        <motion.div
          key="ai-minimized"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.14 }}
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex items-center gap-1 rounded-xl border border-border-strong bg-surface shadow-panel pl-3 pr-1.5 py-1.5 max-w-[calc(100vw-2rem)]"
        >
          <button
            type="button"
            onClick={toggleMinimize}
            className="flex items-center gap-2 min-w-0 text-left focus:outline-none pr-1"
            aria-label="Restore AI Assistant chat"
          >
            <AiOrb size="xs" float={false} />
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-semibold text-text truncate">AI Assistant</div>
              {activeContext?.problemTitle && (
                <div className="text-[10px] text-text-muted truncate max-w-[160px]">
                  {activeContext.problemTitle}
                </div>
              )}
            </div>
            <ChevronUp className="w-3.5 h-3.5 text-text-muted shrink-0" />
          </button>
          <button
            type="button"
            onClick={closeWidget}
            className="p-1 rounded-md text-text-muted hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
            title="Close"
            aria-label="Close chat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Fixed bottom-right live orb launcher */}
      {!isOpen && (
        <motion.button
          key="ai-launcher"
          type="button"
          onClick={() => openWidget()}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.16 }}
          aria-label="Open AI Assistant"
          title={
            activeContext?.problemTitle
              ? `Ask AI about ${activeContext.problemTitle}`
              : 'Open AI Assistant'
          }
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2.5 h-11 pl-2 pr-4 rounded-full bg-surface border border-border-strong hover:border-accent-2 text-text shadow-panel text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="relative flex items-center justify-center">
            <span className="av-pulse-ring absolute inset-0 rounded-full bg-violet-500/45" />
            <AiOrb size="xs" float={false} />
          </span>
          <span>Ask AI</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
