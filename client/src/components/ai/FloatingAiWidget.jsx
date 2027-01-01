import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Minus, X, Maximize2, ChevronUp } from 'lucide-react';
import { useAiWidget } from '../../context/AiWidgetContext';
import { AiChatPanel } from './AiChatPanel';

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

  // Hide the floating launcher/panel on the dedicated full AI Assistant page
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
    : 'General DSA Mentor';

  return (
    <>
      <AnimatePresence mode="wait">
        {/* Expanded floating chat panel */}
        {isOpen && !isMinimized && (
          <motion.aside
            key="ai-panel"
            aria-label="AlgoVault AI Assistant"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed bottom-4 right-3 sm:bottom-5 sm:right-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[420px] max-w-[440px] h-[min(600px,calc(100dvh-5rem))] sm:h-[min(640px,calc(100dvh-2.5rem))] flex flex-col retro-window"
          >
            {/* Title bar with real minimize, expand, and close controls */}
            <div className="retro-titlebar flex items-center justify-between gap-2 px-3 py-2 shrink-0 select-none">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-[#3C342E] text-[#F5A623] flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="font-mono text-xs font-bold text-[#2B231D] truncate">
                    AI Mentor
                  </div>
                  <div className="text-[10px] font-medium text-[#2B231D]/80 truncate max-w-[210px] sm:max-w-[240px]">
                    {headerSubtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    closeWidget();
                    navigate('/assistant');
                  }}
                  className="retro-win-ctrl"
                  title="Open full AI Assistant page"
                  aria-label="Open full AI Assistant page"
                >
                  <Maximize2 className="w-2.5 h-2.5 stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={toggleMinimize}
                  className="retro-win-ctrl"
                  title="Minimize chat"
                  aria-label="Minimize chat"
                >
                  <Minus className="w-3 h-3 stroke-[2.75]" />
                </button>
                <button
                  type="button"
                  onClick={closeWidget}
                  className="retro-win-ctrl retro-win-close"
                  title="Close chat"
                  aria-label="Close chat"
                >
                  <X className="w-3 h-3 stroke-[2.75]" />
                </button>
              </div>
            </div>

            {/* Panel body */}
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

        {/* Minimized compact floating bar */}
        {isOpen && isMinimized && (
          <motion.div
            key="ai-minimized"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.14 }}
            className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex items-center gap-2 rounded-lg border-2 border-border bg-[#F5A623] text-[#2B231D] shadow-[3px_3px_0px_#3C342E] pl-3 pr-2 py-2 max-w-[calc(100vw-2rem)]"
          >
            <button
              type="button"
              onClick={toggleMinimize}
              className="flex items-center gap-2 min-w-0 text-left focus:outline-none"
              aria-label="Restore AI Mentor chat"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <div className="min-w-0 leading-tight">
                <div className="font-mono text-xs font-bold truncate">AI Mentor</div>
                {activeContext?.problemTitle && (
                  <div className="text-[10px] opacity-80 truncate max-w-[160px]">
                    {activeContext.problemTitle}
                  </div>
                )}
              </div>
              <ChevronUp className="w-4 h-4 shrink-0 ml-1" />
            </button>
            <button
              type="button"
              onClick={closeWidget}
              className="retro-win-ctrl retro-win-close ml-1 shrink-0"
              title="Close chat"
              aria-label="Close chat"
            >
              <X className="w-3 h-3 stroke-[2.75]" />
            </button>
          </motion.div>
        )}

        {/* Floating bottom-right launcher button */}
        {!isOpen && (
          <motion.button
            key="ai-launcher"
            type="button"
            onClick={() => openWidget()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            aria-label="Open AI Mentor chatbot"
            title={
              activeContext?.problemTitle
                ? `Ask AI Mentor about ${activeContext.problemTitle}`
                : 'Ask AI Mentor'
            }
            className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center gap-2 rounded-full border-2 border-[#3C342E] bg-[#F5A623] hover:bg-[#f7b544] text-[#2B231D] shadow-[3px_3px_0px_#3C342E] hover:shadow-[4px_4px_0px_#3C342E] px-4 py-2.5 font-mono text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-[#778EE8]"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Ask AI</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
