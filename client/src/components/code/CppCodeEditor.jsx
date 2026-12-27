import { useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeCppLine, VSCODE_COLORS } from '../../utils/cppHighlight';

/**
 * VS Code Dark+ live syntax-highlighted C++17 code editor.
 * Zero extra dependencies: synchronized transparent textarea over live highlighted overlay.
 */
export function CppCodeEditor({
  value = '',
  onChange,
  placeholder = '// Write your C++17 solution here...',
  minHeight = '260px',
  maxHeight = '440px',
  filename = 'solution.cpp',
}) {
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);

  const lines = useMemo(() => (value || '').replace(/\r\n/g, '\n').split('\n'), [value]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = `${value.slice(0, start)}    ${value.slice(end)}`;
      onChange?.(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 4;
      });
    }
  };

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="rounded-lg overflow-hidden border-2 border-[#3C3C3C] shadow-[3px_3px_0px_rgba(60,52,46,0.22)]"
      style={{ backgroundColor: VSCODE_COLORS.bg }}
    >
      {/* Editor Header */}
      <div
        className="flex items-center justify-between px-3.5 py-2 border-b text-[11px] font-mono"
        style={{
          backgroundColor: VSCODE_COLORS.header,
          borderColor: VSCODE_COLORS.border,
          color: '#CCCCCC',
        }}
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#4EC9B0]" />
          <span className="font-semibold">{filename}</span>
          <span className="text-[10px] opacity-60">C++17 · Tab = 4 spaces</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] hover:bg-white/10 transition-colors"
          style={{ color: copied ? '#7CD489' : '#CCCCCC' }}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" /> Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" /> Copy
            </>
          )}
        </button>
      </div>

      {/* Gutter + Overlay Editor */}
      <div className="relative flex font-mono text-[13px] leading-[1.6]" style={{ minHeight, maxHeight }}>
        {/* Line Numbers Gutter — exact same font-size & line-height as code layers */}
        <div
          ref={gutterRef}
          className="select-none overflow-hidden py-3 pl-3 pr-3 text-right border-r shrink-0 w-12 font-mono text-[13px] leading-[1.6]"
          style={{
            backgroundColor: VSCODE_COLORS.bg,
            borderColor: '#2D2D2D',
            color: VSCODE_COLORS.gutter,
          }}
        >
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Highlighted Layer + Input Layer */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 py-3 px-4 overflow-hidden whitespace-pre font-mono text-[13px] leading-[1.6]"
          >
            {value
              ? lines.map((line, i) => (
                  <div key={i}>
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
                  </div>
                ))
              : <span style={{ color: '#6E7681' }}>{placeholder}</span>}
          </pre>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            aria-label="C++ code editor"
            className="relative z-10 w-full h-full m-0 py-3 px-4 resize-none overflow-auto bg-transparent text-transparent caret-[#F5F5F5] focus:outline-none whitespace-pre font-mono text-[13px] leading-[1.6]"
            style={{ minHeight, maxHeight }}
          />
        </div>
      </div>
    </div>
  );
}
