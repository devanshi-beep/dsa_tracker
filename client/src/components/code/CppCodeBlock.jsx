import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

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

function tokenizeLine(line) {
  // Warm vintage olive-charcoal editor palette with crisp readability
  const palette = {
    comment: '#8b9676',
    preproc: '#e58a35',
    string: '#b5d68a',
    number: '#f4d75e',
    keyword: '#f09f63',
    type: '#9bd2b3',
    plain: '#f3eedd',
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
    let fontWeight;

    if (tok.startsWith('//') || tok.startsWith('/*')) color = palette.comment;
    else if (tok.trimStart().startsWith('#')) color = palette.preproc;
    else if (tok.startsWith('"') || tok.startsWith("'")) color = palette.string;
    else if (/^\d/.test(tok)) color = palette.number;
    else if (CPP_KEYWORDS.has(tok)) {
      color = palette.keyword;
      fontWeight = 600;
    } else if (CPP_TYPES.has(tok)) color = palette.type;

    parts.push({ text: tok, color, fontWeight });
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), color: palette.plain });
  }
  return parts;
}

export function CppCodeBlock({ code = '', title = 'SOLUTION.CPP', maxHeight = '440px' }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => (code || '').replace(/\r\n/g, '\n').split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  if (!code?.trim()) {
    return (
      <div className="rounded-lg border-[1.5px] border-dashed border-[#424B32] bg-bg-elevated p-6 text-center text-xs font-mono text-text-muted">
        No C++ source code saved yet. Click Edit to add your code.
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-[#424B32] bg-[#24291f] overflow-hidden shadow-[3px_3px_0px_rgba(66,75,50,0.3)]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#424B32] border-b border-[#282A22] font-mono text-[11px] font-bold text-[#F7F2E5]">
        <div className="flex items-center gap-2">
          <span className="inline-flex gap-1">
            <span className="w-2 h-2 rounded-full bg-[#F4D75E]" />
            <span className="w-2 h-2 rounded-full bg-[#E58A35]" />
          </span>
          <span className="uppercase tracking-wider">{title}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#69734D] border border-[#282A22] text-[#F7F2E5] hover:bg-[#E58A35] hover:text-[#282A22] transition-colors text-[10px]"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" /> COPIED
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" /> COPY
            </>
          )}
        </button>
      </div>

      <div className="overflow-auto p-3.5 font-mono text-[12.5px] leading-6" style={{ maxHeight }}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td className="select-none pr-4 text-right text-[#7e886d] w-8 align-top text-[11px]">
                  {i + 1}
                </td>
                <td className="whitespace-pre">
                  {line.length === 0
                    ? '\u00A0'
                    : tokenizeLine(line).map((part, idx) => (
                        <span key={idx} style={{ color: part.color, fontWeight: part.fontWeight }}>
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
