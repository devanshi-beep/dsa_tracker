import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  LogOut,
  Sun,
  Moon,
  LayoutDashboard,
  BookOpen,
  Layers,
  Sparkles,
  Settings,
  Monitor,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { DesktopIcon } from '../retro/DesktopIcon';
import { QuickAccessBar } from '../retro/QuickAccessBar';

const DESKTOP_FOLDERS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: (p) => p === '/' },
  { to: '/problems', label: 'My Problems', icon: BookOpen, match: (p) => p.startsWith('/problems') },
  { to: '/topics', label: 'Topics & Patterns', icon: Layers, match: (p) => p.startsWith('/topics') },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles, match: (p) => p.startsWith('/assistant') },
  { to: '/settings', label: 'Settings', icon: Settings, match: (p) => p.startsWith('/settings') },
];

function getPathLabel(pathname) {
  if (pathname === '/') return 'C:\\ALGOVAULT\\DASHBOARD';
  if (pathname.startsWith('/problems/')) return 'C:\\ALGOVAULT\\PROBLEMS\\NOTEBOOK.CPP';
  if (pathname.startsWith('/problems')) return 'C:\\ALGOVAULT\\PROBLEMS';
  if (pathname.startsWith('/topics')) return 'C:\\ALGOVAULT\\TOPICS';
  if (pathname.startsWith('/assistant')) return 'C:\\ALGOVAULT\\AI_ASSISTANT';
  if (pathname.startsWith('/settings')) return 'C:\\ALGOVAULT\\SETTINGS.INI';
  return 'C:\\ALGOVAULT\\DESKTOP';
}

export function DesktopLayout({ onQuickAdd }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );
  const searchInputRef = useRef(null);
  const gPressedRef = useRef(false);

  const { theme, toggleTheme } = useTheme();
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const id = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(id);
  }, []);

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
        gTimeout = setTimeout(() => (gPressedRef.current = false), 900);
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

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/problems?search=${encodeURIComponent(q)}` : '/problems');
  };

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    updateProfile({ preferences: { theme: next } }).catch(() => {});
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Retro Menu Strip */}
      <header className="sticky top-0 z-30 bg-[#69734D] text-[#F7F2E5] border-b-2 border-[#424B32] px-3 sm:px-6 h-11 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider hover:text-[#F4D75E] transition-colors shrink-0"
        >
          <Monitor className="w-4 h-4 text-[#F4D75E]" />
          <span>ALGOVAULT OS</span>
        </button>

        <form onSubmit={handleSearch} className="relative flex-1 max-w-sm hidden sm:block">
          <Search className="w-3.5 h-3.5 text-[#424B32] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="FIND PROBLEM... (Ctrl+K)"
            className="w-full pl-8 pr-3 py-1 rounded bg-[#F7F2E5] text-[#282A22] border border-[#282A22] font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-[#E58A35]"
          />
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleThemeToggle}
            className="p-1.5 rounded bg-[#424B32] border border-[#282A22] text-[#F7F2E5] hover:bg-[#E58A35] hover:text-[#282A22] transition-colors"
            title={theme === 'light' ? 'Switch to CRT Night mode' : 'Switch to Cream Desktop'}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
          <span className="hidden md:inline font-mono text-[11px] px-2 py-0.5 rounded bg-[#424B32] border border-[#282A22]">
            {user?.name || 'USER'}
          </span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#d65a4f] border border-[#282A22] font-mono text-[10px] font-bold text-white hover:brightness-105"
            title="Sign out"
          >
            <LogOut className="w-3 h-3" />
            <span className="hidden sm:inline">EXIT</span>
          </button>
        </div>
      </header>

      {/* Main Graph-Paper Desktop Workspace */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-6">
        {/* Hero Desktop Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-sans font-light text-4xl sm:text-5xl tracking-[0.14em] text-text leading-none">
              ALGO<span className="text-[#E58A35] font-normal">VAULT</span>
            </h1>
            <p className="font-mono text-xs sm:text-sm text-text-muted">
              Your personal algorithm knowledge system.
            </p>
          </div>
          <QuickAccessBar onQuickAdd={onQuickAdd} />
        </div>

        {/* Clickable Yellow Folder Desktop Icons */}
        <nav
          aria-label="Desktop folders"
          className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-4 max-w-2xl"
        >
          {DESKTOP_FOLDERS.map((item) => (
            <DesktopIcon
              key={item.to}
              label={item.label}
              icon={item.icon}
              active={item.match(location.pathname)}
              onClick={() => navigate(item.to)}
              size={54}
            />
          ))}
        </nav>

        {/* Active Retro Window Outlet */}
        <main className="w-full min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Nostalgic Bottom Taskbar */}
      <footer className="fixed bottom-0 inset-x-0 z-20 bg-[#69734D] text-[#F7F2E5] border-t-2 border-[#424B32] px-3 sm:px-6 h-9 flex items-center justify-between gap-3 font-mono text-[11px]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded bg-[#E58A35] text-[#282A22] border border-[#282A22] font-bold text-[10px] shrink-0">
            START
          </span>
          <span className="truncate opacity-95">{getPathLabel(location.pathname)}</span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline opacity-80">READY</span>
          <span className="px-2 py-0.5 rounded bg-[#424B32] border border-[#282A22]">{clock}</span>
        </div>
      </footer>
    </div>
  );
}
