import { useNavigate } from 'react-router-dom';
import { Github, Code2, BookOpen, Sparkles, Plus } from 'lucide-react';

export function QuickAccessBar({ onQuickAdd }) {
  const navigate = useNavigate();

  const items = [
    {
      label: 'GitHub',
      icon: Github,
      onClick: () => window.open('https://github.com/devanshi-beep/dsa_tracker', '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'LeetCode',
      icon: Code2,
      onClick: () => window.open('https://leetcode.com/problemset/', '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'My Problems',
      icon: BookOpen,
      onClick: () => navigate('/problems'),
    },
    {
      label: 'AI Assistant',
      icon: Sparkles,
      onClick: () => navigate('/assistant'),
    },
    {
      label: 'Add Problem',
      icon: Plus,
      onClick: () => onQuickAdd?.(),
      accent: true,
    },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-[#69734D] border-2 border-[#424B32] shadow-[4px_4px_0px_rgba(66,75,50,0.3)]">
      {items.map(({ label, icon: Icon, onClick, accent }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          title={label}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border-[1.5px] border-[#282A22] font-mono text-[11px] font-bold transition-transform active:translate-y-[1px] ${
            accent
              ? 'bg-[#E58A35] text-[#282A22] hover:brightness-105'
              : 'bg-[#F7F2E5] text-[#282A22] hover:bg-[#F4D75E]'
          }`}
        >
          <Icon className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
