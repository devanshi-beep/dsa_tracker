import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AiWidgetContext = createContext(null);

export function AiWidgetProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [pageContext, setPageContext] = useState(null);
  const [overrideContext, setOverrideContext] = useState(null);

  const openWidget = useCallback((ctx = undefined) => {
    if (ctx !== undefined) {
      setOverrideContext(ctx);
    }
    setIsOpen(true);
    setIsMinimized(false);
  }, []);

  const closeWidget = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
    setOverrideContext(null);
  }, []);

  const toggleMinimize = useCallback(() => {
    setIsMinimized((prev) => !prev);
  }, []);

  const setActiveProblemContext = useCallback((ctx) => {
    setPageContext(ctx);
  }, []);

  const clearActiveProblemContext = useCallback(() => {
    setPageContext(null);
  }, []);

  const clearOverrideContext = useCallback(() => {
    setOverrideContext(null);
  }, []);

  const activeContext = overrideContext ?? pageContext;

  const value = useMemo(
    () => ({
      isOpen,
      isMinimized,
      activeContext,
      hasOverride: overrideContext !== null,
      openWidget,
      closeWidget,
      toggleMinimize,
      setActiveProblemContext,
      clearActiveProblemContext,
      clearOverrideContext,
    }),
    [
      isOpen,
      isMinimized,
      activeContext,
      overrideContext,
      openWidget,
      closeWidget,
      toggleMinimize,
      setActiveProblemContext,
      clearActiveProblemContext,
      clearOverrideContext,
    ]
  );

  return <AiWidgetContext.Provider value={value}>{children}</AiWidgetContext.Provider>;
}

export function useAiWidget() {
  const ctx = useContext(AiWidgetContext);
  if (!ctx) throw new Error('useAiWidget must be used inside AiWidgetProvider');
  return ctx;
}
