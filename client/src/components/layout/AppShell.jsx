import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Sparkles,
  Settings,
  Plus,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Code2,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';
import { cn } from '../../utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/problems', label: 'All Problems', icon: BookOpen },
  { to: '/topics', label: 'Topics & Patterns', icon: Layers },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ onQuickAdd }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const gPressedRef = useRef(false);

  const { theme, toggleTheme } = useTheme();
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let gTimeout;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (typing) return;

      const key = e.key.toLowerCase();
      if (key === 'n') {
        e.preventDefault();
        onQuickAdd?.();
        return;
      }
      if (key === 't') {
        e.preventDefault();
        const next = theme === 'dark' ? 'light' : 'dark';
        toggleTheme();
        updateProfile({ preferences: { theme: next } }).catch(() => {});
        return;
      }
      if (key === 'g') {
        gPressedRef.current = true;
        clearTimeout(gTimeout);
        gTimeout = setTimeout(() => {
          gPressedRef.current = false;
        }, 900);
        return;
      }
      if (gPressedRef.current) {
        gPressedRef.current = false;
        const map = { d: '/', p: '/problems', t: '/topics', a: '/assistant', s: '/settings' };
        if (map[key]) {
          e.preventDefault();
          navigate(map[key]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(gTimeout);
    };
  }, [navigate, onQuickAdd, theme, toggleTheme, updateProfile]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/problems?search=${encodeURIComponent(q)}` : '/problems');
  };

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    updateProfile({ preferences: { theme: next } }).catch(() => {});
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const renderNav = (isMobile = false) => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 h-16 border-b border-border shrink-0">
        <NavLink to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div
            className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-border',
              theme === 'dark'
                ? 'bg-violet-600 text-white'
                : 'bg-[#d4f82d] text-[#111111] shadow-[2px_2px_0px_#141414]'
            )}
          >
            <Code2 className="w-4 h-4" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="leading-tight truncate">
              <div className="font-extrabold text-[15px] tracking-tight text-text">AlgoVault</div>
              <div className="text-[10px] font-medium text-text-muted">DSA Notebook</div>
            </div>
          )}
        </NavLink>
        {isMobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed && !isMobile ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold relative',
                isActive
                  ? 'nav-link-active'
                  : 'text-text-secondary hover:text-text hover:bg-surface-muted border border-transparent'
              )
            }
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border shrink-0 space-y-2">
        {(!collapsed || isMobile) && (
          <button
            onClick={onQuickAdd}
            className="ui-btn-primary w-full flex items-center justify-center gap-2 py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Problem</span>
            <kbd className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-black/15 font-mono">N</kbd>
          </button>
        )}
        <button
          onClick={logout}
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors',
            collapsed && !isMobile && 'justify-center'
          )}
          title="Sign out"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <aside
        className={cn(
          'hidden lg:block glass-sidebar sticky top-0 h-screen shrink-0 transition-[width] duration-200 z-30',
          collapsed ? 'w-[74px]' : 'w-[236px]'
        )}
      >
        {renderNav(false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2 }}
              className="relative w-[256px] max-w-[82vw] h-full glass-sidebar z-10"
            >
              {renderNav(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="glass-topbar sticky top-0 z-20 h-16 px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-border text-text hover:bg-surface-muted"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search problems..."
                className="ui-input w-full pl-9 pr-14 py-2 text-sm"
              />
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-muted text-text-muted border border-border/60">
                Ctrl K
              </kbd>
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" onClick={onQuickAdd} className="hidden sm:inline-flex">
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </Button>

            <button
              onClick={handleThemeToggle}
              className="p-2 rounded-xl border border-border bg-surface text-text hover:bg-surface-hover transition-colors"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode (T)`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-border bg-surface hover:bg-surface-hover transition-colors"
              title={user?.email || 'Settings'}
            >
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold',
                  theme === 'dark'
                    ? 'bg-violet-600 text-white'
                    : 'bg-[#d4f82d] text-[#111111] border border-[#141414]'
                )}
              >
                {initials}
              </span>
              <span className="hidden md:inline text-xs font-semibold text-text max-w-[110px] truncate">
                {user?.name || 'Coder'}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
