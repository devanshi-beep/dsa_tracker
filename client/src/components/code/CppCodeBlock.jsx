import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const CPP_KEYWORDS = new Set([
  'alignas', 'alignof', 'and', 'auto', 'break', 'case', 'catch', 'class', 'const',
  'constexpr', 'continue', 'default', 'delete', 'do', 'else', 'enum', 'explicit',
  'extern', 'false', 'for', 'friend', 'goto', 'if', 'inline', 'mutable', 'namespace',
  'new', 'noexcept', 'nullptr', 'operator', 'override', 'private', 'protected', 'public',
  'return', 'sizeof', 'static', 'struct', 'switch', 'template', 'this', 'throw', 'true',
  'try', 'typedef', 'typename', 'union', 'using', 'virtual', 'while',
]);

const CPP_TYPES = new Set([
  'bool', 'char', 'double', 'float', 'int', 'long', 'short', 'signed', 'size_t',
  'unsigned', 'void', 'string', 'vector', 'map', 'unordered_map', 'set', 'unordered_set',
  'multiset', 'multimap', 'pair', 'tuple', 'queue', 'deque', 'stack', 'priority_queue',
  'list', 'array', 'bitset', 'std', 'TreeNode', 'ListNode', 'Node', 'INT_MAX', 'INT_MIN',
  'LLONG_MAX', 'LLONG_MIN', 'cout', 'cin', 'endl', 'max', 'min', 'swap', 'sort', 'reverse',
  'push_back', 'emplace_back', 'pop_back', 'begin', 'end', 'size', 'empty', 'first', 'second',
]);

const TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^\s*#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?(?:LL|UL|ULL|f)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

function tokenizeLine(line, isDark) {
  const palette = isDark
    ? {
        comment: '#6b7a99',
        preproc: '#f472b6',
        string: '#34d399',
        number: '#fbbf24',
        keyword: '#c084fc',
        type: '#38bdf8',
        plain: '#e2e8f0',
      }
    : {
        comment: '#6b7280',
        preproc: '#be185d',
        string: '#047857',
        number: '#b45309',
        keyword: '#6d28d9',
        type: '#0369a1',
        plain: '#111827',
      };

  const parts = [];
  let lastIndex = 0;
  let match;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), color: palette.plain });
    }
    const tok = match[0];
    let color = palette.plain;
    let fontWeight = undefined;

    if (tok.startsWith('//') || tok.startsWith('/*')) {
      color = palette.comment;
    } else if (tok.trimStart().startsWith('#')) {
      color = palette.preproc;
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      color = palette.string;
    } else if (/^\d/.test(tok)) {
      color = palette.number;
    } else if (CPP_KEYWORDS.has(tok)) {
      color = palette.keyword;
      fontWeight = 600;
    } else if (CPP_TYPES.has(tok)) {
      color = palette.type;
    }

    parts.push({ text: tok, color, fontWeight });
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), color: palette.plain });
  }
  return parts;
}

export function CppCodeBlock({ code = '', title = 'C++', maxHeight = '440px' }) {
  const [copied, setCopied] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const lines = useMemo(() => (code || '').replace(/\r\n/g, '\n').split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!code?.trim()) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-text-muted">
        No C++ code saved for this approach yet. Click Edit to add your solution.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        isDark
          ? 'bg-[#0b1120] border-slate-700/70'
          : 'bg-[#fbfaf5] border-2 border-[#141414] shadow-[3px_3px_0px_#141414]'
      }`}
    >
      <div
        className={`flex items-center justify-between px-3.5 py-2 border-b text-[11px] font-bold font-mono ${
          isDark
            ? 'bg-slate-900/90 border-slate-700/60 text-slate-400'
            : 'bg-[#f0eee4] border-b-2 border-[#141414] text-[#111111]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </span>
          <span className="uppercase tracking-wider">{title}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-surface-muted transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" /> Copy
            </>
          )}
        </button>
      </div>

      <div className="overflow-auto p-3.5 font-mono text-[12.5px] leading-6" style={{ maxHeight }}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td className="select-none pr-4 text-right text-text-muted/60 w-8 align-top text-[11px]">
                  {i + 1}
                </td>
                <td className="whitespace-pre">
                  {line.length === 0
                    ? '\u00A0'
                    : tokenizeLine(line, isDark).map((part, idx) => (
                        <span
                          key={idx}
                          style={{ color: part.color, fontWeight: part.fontWeight }}
                        >
                          {part.text}
                        </span>
                      ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
