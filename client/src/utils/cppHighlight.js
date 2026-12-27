// VS Code Dark+ inspired C++17 syntax highlighter (shared by viewer & live editor)

const CONTROL_KEYWORDS = new Set([
  'break', 'case', 'catch', 'continue', 'default', 'delete', 'do', 'else',
  'for', 'goto', 'if', 'namespace', 'new', 'return', 'switch', 'throw', 'try',
  'using', 'while', 'and', 'or', 'not',
]);

const DECL_KEYWORDS = new Set([
  'alignas', 'alignof', 'auto', 'class', 'const', 'constexpr', 'enum',
  'explicit', 'extern', 'false', 'friend', 'inline', 'mutable', 'noexcept',
  'nullptr', 'operator', 'override', 'private', 'protected', 'public',
  'sizeof', 'static', 'struct', 'template', 'this', 'true', 'typedef',
  'typename', 'union', 'virtual',
]);

const CPP_TYPES = new Set([
  'bool', 'char', 'char16_t', 'char32_t', 'double', 'float', 'int', 'int32_t',
  'int64_t', 'long', 'short', 'signed', 'size_t', 'uint32_t', 'uint64_t',
  'unsigned', 'void', 'wchar_t', 'string', 'string_view', 'vector', 'array',
  'deque', 'list', 'forward_list', 'set', 'multiset', 'unordered_set', 'map',
  'multimap', 'unordered_map', 'stack', 'queue', 'priority_queue', 'pair',
  'tuple', 'bitset', 'optional', 'variant', 'std', 'TreeNode', 'ListNode',
  'Node', 'Solution', 'ostream', 'istream', 'iterator', 'INT_MAX', 'INT_MIN',
  'LLONG_MAX', 'LLONG_MIN', 'UINT_MAX', 'endl',
]);

export const VSCODE_COLORS = {
  bg: '#1E1E1E',
  header: '#252526',
  gutter: '#6E7681',
  border: '#3C3C3C',
  plain: '#D4D4D4',
  control: '#C586C0',
  keyword: '#569CD6',
  type: '#4EC9B0',
  fn: '#DCDCAA',
  variable: '#9CDCFE',
  string: '#CE9178',
  comment: '#6A9955',
  number: '#B5CEA8',
  preproc: '#C586C0',
  operator: '#D4D4D4',
};

// Order matters: comments -> preprocessor -> strings/chars -> numbers -> identifiers -> operators
const MASTER_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[a-zA-Z_][a-zA-Z0-9_]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?(?:LL|ll|UL|ul|ULL|ull|U|u|L|l|f|F)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|<<=|>>=|->|::|==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|[+\-*/%=<>!&|^~?:])/gm;

export function tokenizeCppLine(line) {
  if (!line) return [];

  // Handle preprocessor directive line specially so <header> highlights as string
  const preprocMatch = line.match(/^([ \t]*)(#[a-zA-Z_][a-zA-Z0-9_]*)([\s\S]*)$/);
  if (preprocMatch) {
    const [, indent, directive, rest] = preprocMatch;
    const tokens = [];
    if (indent) tokens.push({ text: indent, color: VSCODE_COLORS.plain });
    tokens.push({ text: directive, color: VSCODE_COLORS.preproc, fontWeight: 500 });

    const headerMatch = rest.match(/^([ \t]+)(<[^>]+>|"[^"]+")([\s\S]*)$/);
    if (headerMatch) {
      tokens.push({ text: headerMatch[1], color: VSCODE_COLORS.plain });
      tokens.push({ text: headerMatch[2], color: VSCODE_COLORS.string });
      if (headerMatch[3]) {
        tokens.push(...tokenizeCppLine(headerMatch[3]));
      }
      return tokens;
    }
    if (rest) tokens.push(...tokenizeCppLine(rest));
    return tokens;
  }

  const tokens = [];
  let lastIndex = 0;
  let match;
  MASTER_TOKEN_RE.lastIndex = 0;

  while ((match = MASTER_TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), color: VSCODE_COLORS.plain });
    }

    const tok = match[0];
    const after = line.slice(match.index + tok.length);
    let color = VSCODE_COLORS.plain;
    let fontStyle;
    let fontWeight;

    if (tok.startsWith('//') || tok.startsWith('/*')) {
      color = VSCODE_COLORS.comment;
      fontStyle = 'italic';
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      color = VSCODE_COLORS.string;
    } else if (/^\d/.test(tok)) {
      color = VSCODE_COLORS.number;
    } else if (/^[A-Za-z_]/.test(tok)) {
      if (CONTROL_KEYWORDS.has(tok)) {
        color = VSCODE_COLORS.control;
        fontWeight = 500;
      } else if (DECL_KEYWORDS.has(tok)) {
        color = VSCODE_COLORS.keyword;
        fontWeight = 500;
      } else if (CPP_TYPES.has(tok)) {
        color = VSCODE_COLORS.type;
      } else if (/^[ \t]*\(/.test(after)) {
        // Function definition or call
        color = VSCODE_COLORS.fn;
      } else {
        // Variables / parameters / fields
        color = VSCODE_COLORS.variable;
      }
    } else {
      // Operators
      color = VSCODE_COLORS.operator;
    }

    tokens.push({ text: tok, color, fontStyle, fontWeight });
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), color: VSCODE_COLORS.plain });
  }
  return tokens;
}
