import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Sparkles,
  Settings,
  LogOut,
  Code2,
  Menu,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { FloatingAiWidget } from '../ai/FloatingAiWidget';

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: (p) => p === '/' },
      { to: '/problems', label: 'Problems', icon: BookOpen, match: (p) => p.startsWith('/problems') },
      { to: '/topics', label: 'Topics & Patterns', icon: Layers, match: (p) => p.startsWith('/topics') },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/assistant', label: 'AI Assistant', icon: Sparkles, match: (p) => p.startsWith('/assistant') },
    ],
  },
  {
    label: 'Account',
    items: [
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
  const gPrefixRef = useRef(false);
  const gTimerRef = useRef(null);

  // Close mobile drawer on route change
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

  const renderSidebarContent = (isDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-4 h-16 flex items-center justify-between border-b-2 border-border shrink-0">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="inline-flex items-center gap-2.5 text-left focus:outline-none group"
        >
          <span className="w-9 h-9 rounded-lg bg-[#F5A623] border-2 border-[#3C342E] flex items-center justify-center text-[#2B231D] shadow-[2px_2px_0px_#3C342E] shrink-0">
            <Code2 className="w-4.5 h-4.5" />
          </span>
          <div className="leading-tight min-w-0">
            <div className="font-sans font-bold text-base tracking-tight text-text truncate">
              AlgoVault
            </div>
            <div className="font-mono text-[10px] font-medium text-text-muted truncate">
              DSA Workspace
            </div>
          </div>
        </button>

        {isDrawer && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="retro-win-ctrl retro-win-close"
            aria-label="Close navigation menu"
          >
            <X className="w-3.5 h-3.5 stroke-[2.75]" />
          </button>
        )}
      </div>

      {/* Grouped Navigation Links */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-2.5 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              {group.label}
            </div>
            {group.items.map(({ to, label, icon: Icon, match }) => {
              const active = match(location.pathname);
              return (
                <button
                  key={to}
                  type="button"
                  onClick={() => handleNav(to)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border-2 text-sm font-bold text-left transition-colors ${
                    active
                      ? 'bg-[#778EE8] text-white border-[#3C342E] shadow-[2px_2px_0px_#3C342E]'
                      : 'bg-transparent text-text-secondary border-transparent hover:bg-surface-hover hover:text-text'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Account Footer */}
      <div className="p-3 border-t-2 border-border shrink-0 space-y-2">
        {user && (
          <div className="px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border/50 flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[#F5A623] border-[1.5px] border-[#3C342E] text-[#2B231D] font-mono font-bold text-xs flex items-center justify-center shrink-0">
              {(user.name || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-xs font-bold text-text truncate">
                {user.name || 'Developer'}
              </div>
              <div className="text-[10px] text-text-muted truncate">{user.email}</div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border-2 border-border bg-bg-elevated text-text hover:bg-[#d94a4a] hover:text-white transition-colors font-mono text-xs font-bold"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[244px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface border-r-2 border-border z-30">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Compact Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface border-b-2 border-border shadow-[0_2px_0px_rgba(60,52,46,0.16)]">
        <div className="px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 focus:outline-none"
          >
            <span className="w-8 h-8 rounded-lg bg-[#F5A623] border-2 border-[#3C342E] flex items-center justify-center text-[#2B231D] shadow-[2px_2px_0px_#3C342E]">
              <Code2 className="w-4 h-4" />
            </span>
            <span className="font-sans font-bold text-base tracking-tight text-text">
              AlgoVault
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center justify-center p-2 rounded-lg border-2 border-border bg-bg-elevated text-text hover:bg-surface-hover transition-colors"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="w-5 h-5" />
          </button>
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
              className="absolute inset-0 bg-[#282A22]/55"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              aria-label="Mobile navigation"
              className="relative w-[264px] max-w-[82vw] h-full bg-surface border-r-2 border-border shadow-[6px_0px_0px_rgba(60,52,46,0.28)]"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area (extra bottom padding keeps floating AI launcher clear) */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 flex flex-col">
        <div className="w-full max-w-[1260px] mx-auto flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {/* Global Fixed Bottom-Right Floating AI Chatbot */}
      <FloatingAiWidget />
    </div>
  );
}
