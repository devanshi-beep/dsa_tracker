import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Sparkles,
  Settings,
  LogOut,
  Code2,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: (p) => p === '/' },
  { to: '/problems', label: 'Problems', icon: BookOpen, match: (p) => p.startsWith('/problems') },
  { to: '/topics', label: 'Topics', icon: Layers, match: (p) => p.startsWith('/topics') },
  { to: '/assistant', label: 'AI Chat', icon: Sparkles, match: (p) => p.startsWith('/assistant') },
  { to: '/settings', label: 'Settings', icon: Settings, match: (p) => p.startsWith('/settings') },
];

export function DesktopLayout({ onQuickAdd }) {
  const { theme, toggleTheme } = useTheme();
  const { logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if (typing) return;
      const key = e.key.toLowerCase();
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
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onQuickAdd, theme, toggleTheme, updateProfile]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Single Clean Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-surface border-b-2 border-border shadow-[0_3px_0px_rgba(60,52,46,0.18)]">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 shrink-0 group focus:outline-none"
          >
            <span className="w-8 h-8 rounded-lg bg-[#F5A623] border-2 border-[#3C342E] flex items-center justify-center text-[#2B231D] shadow-[2px_2px_0px_#3C342E]">
              <Code2 className="w-4 h-4" />
            </span>
            <span className="font-sans font-bold text-base tracking-tight text-text hidden sm:inline">
              AlgoVault
            </span>
          </button>

          {/* Horizontal Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-1"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, match }) => {
              const active = match(location.pathname);
              return (
                <button
                  key={to}
                  type="button"
                  onClick={() => navigate(to)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg border-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#778EE8] text-white border-[#3C342E] shadow-[2px_2px_0px_#3C342E]'
                      : 'bg-transparent text-text-secondary border-transparent hover:bg-surface-hover hover:text-text'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sign Out */}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border-2 border-[#3C342E] bg-bg-elevated text-text hover:bg-[#d94a4a] hover:text-white transition-colors font-mono text-xs font-bold shrink-0"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* Main Centered Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col max-w-[1380px] w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
