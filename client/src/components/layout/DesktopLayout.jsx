import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  Workflow,
  BarChart3,
  RotateCcw,
  Sparkles,
  Settings,
  LogOut,
  Code2,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FloatingAiWidget } from '../ai/FloatingAiWidget';
import { AmbientBackdrop } from './AmbientBackdrop';

const NAV_GROUPS = [
  {
    label: 'Core',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: (p) => p === '/' },
      { to: '/problems', label: 'All Problems', icon: ListTodo, match: (p) => p.startsWith('/problems') },
      { to: '/topics', label: 'Topics', icon: FolderKanban, match: (p) => p.startsWith('/topics') },
      { to: '/patterns', label: 'Patterns', icon: Workflow, match: (p) => p.startsWith('/patterns') },
    ],
  },
  {
    label: 'Review',
    items: [
      { to: '/progress', label: 'My Progress', icon: BarChart3, match: (p) => p.startsWith('/progress') },
      { to: '/revision', label: 'Revision', icon: RotateCcw, match: (p) => p.startsWith('/revision') },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/assistant', label: 'AI Assistant', icon: Sparkles, match: (p) => p.startsWith('/assistant') },
      { to: '/settings', label: 'Settings', icon: Settings, match: (p) => p.startsWith('/settings') },
    ],
  },
];

export function DesktopLayout({ onQuickAdd }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('algovault-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  });

  const gPrefixRef = useRef(false);
  const gTimerRef = useRef(null);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('algovault-sidebar-collapsed', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const typing =
        tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (gPrefixRef.current) {
        gPrefixRef.current = false;
        clearTimeout(gTimerRef.current);
        if (key === 'd') { e.preventDefault(); navigate('/'); return; }
        if (key === 'p') { e.preventDefault(); navigate('/problems'); return; }
        if (key === 't') { e.preventDefault(); navigate('/topics'); return; }
        if (key === 'r') { e.preventDefault(); navigate('/revision'); return; }
        if (key === 'a') { e.preventDefault(); navigate('/assistant'); return; }
      }

      if (key === 'g') {
        gPrefixRef.current = true;
        clearTimeout(gTimerRef.current);
        gTimerRef.current = setTimeout(() => {
          gPrefixRef.current = false;
        }, 900);
        return;
      }

      if (key === 'n') {
        e.preventDefault();
        onQuickAdd?.();
      } else if (key === 't') {
        e.preventDefault();
        const next = theme === 'dark' ? 'light' : 'dark';
        toggleTheme();
        updateProfile({ preferences: { theme: next } }).catch(() => {});
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(gTimerRef.current);
    };
  }, [onQuickAdd, theme, toggleTheme, updateProfile, navigate]);

  const handleNav = (to) => {
    navigate(to);
    setMobileOpen(false);
  };

  const renderSidebarContent = (isDrawer = false) => {
    const isRail = !isDrawer && collapsed;
    return (
      <div className="flex flex-col h-full">
        {/* Brand & Collapse Toggle */}
        <div
          className={`h-14 flex items-center border-b border-border shrink-0 ${
            isRail ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="inline-flex items-center gap-2.5 text-left focus:outline-none min-w-0"
            title="AlgoVault"
          >
            <span className="w-7 h-7 rounded-md bg-accent/15 border border-accent/30 flex items-center justify-center text-accent-ink shrink-0">
              <Code2 className="w-4 h-4" />
            </span>
            {!isRail && (
              <span className="font-semibold text-sm tracking-tight text-text truncate">
                AlgoVault
              </span>
            )}
          </button>

          {isDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isRail && (
              <button
                type="button"
                onClick={toggleCollapsed}
                className="p-1 rounded-md text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when in compact icon rail */}
        {isRail && (
          <div className="pt-2.5 px-2 flex justify-center shrink-0">
            <button
              type="button"
              onClick={toggleCollapsed}
              className="w-9 h-8 rounded-md flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Add shortcut */}
        <div className={`px-2.5 pt-3 shrink-0 ${isRail ? 'flex justify-center' : ''}`}>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onQuickAdd?.();
            }}
            title="New Problem (N)"
            aria-label="New Problem"
            className={`inline-flex items-center justify-center gap-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-colors whitespace-nowrap overflow-hidden ${
              isRail ? 'w-9 h-9 p-0' : 'w-full h-9 px-3'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!isRail && (
              <>
                <span className="flex-1 text-left">New Problem</span>
                <kbd className="text-[10px] font-mono opacity-75 px-1.5 py-0.5 rounded bg-white/15">
                  N
                </kbd>
              </>
            )}
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              {!isRail && (
                <div className="px-2.5 pb-1.5 text-[11px] font-medium text-text-muted">
                  {group.label}
                </div>
              )}
              {group.items.map(({ to, label, icon: Icon, match }) => {
                const active = match(location.pathname);
                return (
                  <button
                    key={to}
                    type="button"
                    onClick={() => handleNav(to)}
                    title={isRail ? label : undefined}
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center rounded-lg text-[13px] font-medium transition-colors ${
                      isRail ? 'justify-center h-9 px-0' : 'gap-2.5 h-8 px-2.5'
                    } ${
                      active
                        ? 'nav-link-active'
                        : 'text-text-secondary border border-transparent hover:bg-surface-hover hover:text-text'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!isRail && <span className="truncate">{label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-2.5 border-t border-border shrink-0 space-y-1">
          {user && !isRail && (
            <div className="px-2 py-1.5 flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-surface-muted border border-border-strong text-text text-xs font-semibold flex items-center justify-center shrink-0">
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-medium text-text truncate">
                  {user.name || 'Developer'}
                </div>
                <div className="text-[11px] text-text-muted truncate">{user.email}</div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className={`w-full flex items-center rounded-lg text-xs font-medium text-text-muted hover:text-danger hover:bg-danger/10 transition-colors whitespace-nowrap overflow-hidden ${
              isRail ? 'justify-center h-9' : 'gap-2.5 h-8 px-2.5'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isRail && <span>Sign out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-bg text-text relative">
      <AmbientBackdrop showGrid />

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-bg-elevated/80 backdrop-blur-md border-r border-border z-30 transition-[width] duration-200 ease-out ${
          collapsed ? 'lg:w-[64px]' : 'lg:w-[236px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-bg-elevated/85 backdrop-blur-md border-b border-border">
        <div className="px-4 h-13 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 focus:outline-none"
          >
            <span className="w-7 h-7 rounded-md bg-accent/15 border border-accent/30 flex items-center justify-center text-accent-ink">
              <Code2 className="w-4 h-4" />
            </span>
            <span className="font-semibold text-sm tracking-tight text-text">AlgoVault</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onQuickAdd?.()}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-accent text-white"
              aria-label="New problem"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-border-strong bg-surface text-text hover:bg-surface-hover transition-colors"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile navigation"
              className="relative w-[256px] max-w-[82vw] h-full bg-bg-elevated border-r border-border shadow-panel"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Workspace */}
      <main className="relative z-10 flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[1160px] mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Global Fixed Bottom-Right AI Copilot */}
      <FloatingAiWidget />
    </div>
  );
}
