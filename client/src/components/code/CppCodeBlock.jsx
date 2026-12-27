import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeCppLine, VSCODE_COLORS } from '../../utils/cppHighlight';

export function CppCodeBlock({ code = '', title = 'cpp', maxHeight = '460px' }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => (code || '').replace(/\r\n/g, '\n').split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!code?.trim()) {
    return (
      <div className="rounded-lg border-2 border-dashed border-border bg-bg-elevated p-5 text-center text-xs font-mono text-text-muted">
        No C++ code saved for this approach yet.
      </div>
    );
  }

  return (
    <div
      className="rounded-lg overflow-hidden border-2 border-[#3C3C3C] shadow-[3px_3px_0px_rgba(60,52,46,0.28)]"
      style={{ backgroundColor: VSCODE_COLORS.bg }}
    >
      {/* VS Code / ChatGPT clean dark header */}
      <div
        className="flex items-center justify-between px-3.5 py-2 border-b text-[11px] font-mono"
        style={{
          backgroundColor: VSCODE_COLORS.header,
          borderColor: VSCODE_COLORS.border,
          color: '#CCCCCC',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#4EC9B0] shrink-0" />
          <span className="font-semibold tracking-wide truncate">{title}</span>
          <span className="text-[10px] opacity-60 hidden sm:inline">C++17</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] hover:bg-white/10 transition-colors shrink-0"
          style={{ color: copied ? '#7CD489' : '#CCCCCC' }}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" /> Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" /> Copy code
            </>
          )}
        </button>
      </div>

      {/* Code body with line numbers & horizontal scroll */}
      <div
        className="overflow-auto py-3 px-0 font-mono text-[13px] leading-[1.6]"
        style={{ maxHeight }}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i} className="hover:bg-white/[0.03]">
                <td
                  className="select-none pl-3.5 pr-4 text-right align-top text-[12px] w-11"
                  style={{ color: VSCODE_COLORS.gutter }}
                >
                  {i + 1}
                </td>
                <td className="pr-4 whitespace-pre">
                  {line.length === 0
                    ? '\u00A0'
                    : tokenizeCppLine(line).map((part, idx) => (
                        <span
                          key={idx}
                          style={{
                            color: part.color,
                            fontStyle: part.fontStyle,
                            fontWeight: part.fontWeight,
                          }}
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
