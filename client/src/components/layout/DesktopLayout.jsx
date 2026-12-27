import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Sparkles,
  Settings,
  LogOut,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { DesktopIcon } from '../retro/DesktopIcon';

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

  // Keep lightweight keyboard shortcuts (N = add problem, T = theme)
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
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Left Icon Rail — single clean navigation, zero duplication */}
      <aside className="hidden lg:flex flex-col items-center justify-between w-[96px] shrink-0 py-6 px-2 sticky top-0 h-screen">
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-mono text-xs font-extrabold tracking-tight px-2 py-1 rounded-md bg-[#FAF4E6] text-[#3C342E] border-2 border-[#3C342E] shadow-[2px_2px_0px_#3C342E] mb-2"
            title="AlgoVault"
          >
            AV
          </button>

          {NAV_ITEMS.map((item) => (
            <DesktopIcon
              key={item.to}
              label={item.label}
              icon={item.icon}
              active={item.match(location.pathname)}
              onClick={() => navigate(item.to)}
              size={46}
              desktopContrast
            />
          ))}
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex flex-col items-center gap-1 p-2 rounded-lg text-[#2B231D] bg-[#FAF4E6]/85 border-[1.5px] border-[#3C342E] hover:bg-[#d94a4a] hover:text-white transition-colors font-mono text-[10px] font-bold"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit</span>
        </button>
      </aside>

      {/* Mobile Compact Top Nav Strip */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FAF4E6] border-b-2 border-[#3C342E] px-2 py-2 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1 overflow-x-auto flex-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, match }) => {
            const active = match(location.pathname);
            return (
              <button
                key={to}
                type="button"
                onClick={() => navigate(to)}
                className={`inline-flex flex-col items-center justify-center px-2.5 py-1.5 rounded-md border-[1.5px] text-[10px] font-bold shrink-0 ${
                  active
                    ? 'bg-[#778EE8] text-white border-[#3C342E]'
                    : 'bg-transparent text-[#3C342E] border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={logout}
          className="p-2 rounded-md border-[1.5px] border-[#3C342E] bg-[#d94a4a] text-white shrink-0"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Main Workspace — Single Focused Window */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col max-w-[1260px] w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
