export type SyntaxTokenType =
  | 'comment'
  | 'string'
  | 'keyword'
  | 'directive'
  | 'type'
  | 'number'
  | 'operator'
  | 'plain';

export interface SyntaxToken {
  type: SyntaxTokenType;
  text: string;
}

const LANGUAGE_ALIASES: Record<string, string> = {
  ino: 'cpp',
  arduino: 'cpp',
  'c++': 'cpp',
  cpp: 'cpp',
  c: 'cpp',
  h: 'cpp',
  hpp: 'cpp',
  py: 'python',
  python: 'python',
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  javascript: 'javascript',
  typescript: 'typescript',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  bash: 'bash',
  json: 'json',
  sql: 'sql',
  yaml: 'yaml',
  yml: 'yaml',
  css: 'css',
  html: 'html',
  xml: 'html',
  md: 'markdown',
  markdown: 'markdown',
};

const FILE_EXTENSIONS: Record<string, string> = {
  cpp: 'cpp',
  arduino: 'ino',
  c: 'c',
  python: 'py',
  typescript: 'ts',
  javascript: 'js',
  bash: 'sh',
  json: 'json',
  sql: 'sql',
  yaml: 'yml',
  css: 'css',
  html: 'html',
  markdown: 'md',
  plaintext: 'txt',
};

const KEYWORDS_COMMON = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'import',
  'from',
  'export',
  'as',
  'class',
  'struct',
  'enum',
  'interface',
  'type',
  'const',
  'let',
  'var',
  'function',
  'async',
  'await',
  'def',
  'pass',
  'lambda',
  'with',
  'in',
  'is',
  'not',
  'and',
  'or',
  'true',
  'false',
  'null',
  'undefined',
  'None',
  'True',
  'False',
  'SELECT',
  'FROM',
  'WHERE',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'CREATE',
  'TABLE',
  'ALTER',
  'POLICY',
  'ON',
  'AS',
  'JOIN',
  'LEFT',
  'ORDER',
  'BY',
  'LIMIT',
  'select',
  'from',
  'where',
  'insert',
  'update',
  'delete',
  'create',
  'table',
  'order',
  'by',
  'limit',
]);

const BUILTIN_TYPES = new Set([
  'void',
  'int',
  'long',
  'short',
  'float',
  'double',
  'bool',
  'boolean',
  'char',
  'byte',
  'string',
  'String',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'size_t',
  'HIGH',
  'LOW',
  'INPUT',
  'OUTPUT',
  'INPUT_PULLUP',
  'Serial',
  'Wire',
  'SPI',
  'WiFi',
  'pinMode',
  'digitalWrite',
  'digitalRead',
  'analogRead',
  'analogWrite',
  'delay',
  'millis',
  'setup',
  'loop',
  'Promise',
  'Record',
  'Array',
]);

export function normalizeLanguage(raw?: string): string {
  if (!raw) return 'plaintext';
  const cleaned = raw.trim().toLowerCase();
  return LANGUAGE_ALIASES[cleaned] ?? (cleaned || 'plaintext');
}

export function formatLanguageLabel(raw?: string): string {
  if (!raw) return 'TEXT';
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === 'cpp' || trimmed === 'c++') return 'C++';
  if (trimmed === 'ino' || trimmed === 'arduino') return 'ARDUINO C++';
  if (trimmed === 'tsx') return 'TSX';
  if (trimmed === 'jsx') return 'JSX';
  return trimmed.toUpperCase();
}

export function inferDownloadFilename(
  filename?: string,
  language?: string,
  fallbackBase = 'snippet'
): string {
  if (filename && filename.trim()) {
    const clean = filename
      .trim()
      .replace(/[\\/:*?"<>|]/g, '-')
      .slice(0, 120);
    if (clean) return clean;
  }
  const normalized = (language ?? '').trim().toLowerCase();
  const ext = FILE_EXTENSIONS[normalized] ?? FILE_EXTENSIONS[normalizeLanguage(language)] ?? 'txt';
  const safeBase = fallbackBase
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'snippet';
  return `${safeBase}.${ext}`;
}

export function tokenizeCodeLines(
  code: string,
  rawLanguage?: string
): SyntaxToken[][] {
  const lang = normalizeLanguage(rawLanguage);
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  let inBlockComment = false;

  return lines.map((line) => {
    const tokens: SyntaxToken[] = [];
    let i = 0;

    if (lang === 'plaintext') {
      return [{ type: 'plain', text: line }];
    }

    const pushToken = (type: SyntaxTokenType, text: string) => {
      if (!text) return;
      const last = tokens[tokens.length - 1];
      if (last && last.type === type) {
        last.text += text;
      } else {
        tokens.push({ type, text });
      }
    };

    while (i < line.length) {
      if (inBlockComment) {
        const endIdx = line.indexOf('*/', i);
        if (endIdx === -1) {
          pushToken('comment', line.slice(i));
          i = line.length;
          break;
        }
        pushToken('comment', line.slice(i, endIdx + 2));
        i = endIdx + 2;
        inBlockComment = false;
        continue;
      }

      const ch = line[i];

      // Block comment start for C-style & CSS
      if (
        (lang === 'cpp' ||
          lang === 'javascript' ||
          lang === 'typescript' ||
          lang === 'css') &&
        line.startsWith('/*', i)
      ) {
        const endIdx = line.indexOf('*/', i + 2);
        if (endIdx === -1) {
          pushToken('comment', line.slice(i));
          inBlockComment = true;
          break;
        }
        pushToken('comment', line.slice(i, endIdx + 2));
        i = endIdx + 2;
        continue;
      }

      // Single-line comments
      if (
        ((lang === 'cpp' ||
          lang === 'javascript' ||
          lang === 'typescript') &&
          line.startsWith('//', i)) ||
        ((lang === 'python' || lang === 'bash' || lang === 'yaml') &&
          ch === '#') ||
        (lang === 'sql' && line.startsWith('--', i))
      ) {
        pushToken('comment', line.slice(i));
        break;
      }

      // Preprocessor directives (C / C++ / Arduino)
      if (
        lang === 'cpp' &&
        ch === '#' &&
        /^\s*$/.test(line.slice(0, i))
      ) {
        const match = /^#[a-zA-Z_]+/.exec(line.slice(i));
        if (match) {
          pushToken('directive', match[0]);
          i += match[0].length;
          continue;
        }
      }

      // Quoted strings
      if (ch === '"' || ch === "'" || ch === '`') {
        const quote = ch;
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === '\\' && j + 1 < line.length) {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        pushToken('string', line.slice(i, j));
        i = j;
        continue;
      }

      // Numeric literals (hex, binary, float, int)
      if (/\d/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
        const numMatch = /^(0x[0-9a-fA-F_]+|0b[01_]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*)/.exec(
          line.slice(i)
        );
        if (numMatch) {
          pushToken('number', numMatch[0]);
          i += numMatch[0].length;
          continue;
        }
      }

      // Identifiers & keywords
      if (/[A-Za-z_]/.test(ch)) {
        const idMatch = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.slice(i));
        if (idMatch) {
          const word = idMatch[0];
          if (KEYWORDS_COMMON.has(word)) {
            pushToken('keyword', word);
          } else if (BUILTIN_TYPES.has(word)) {
            pushToken('type', word);
          } else {
            pushToken('plain', word);
          }
          i += word.length;
          continue;
        }
      }

      // Operators / punctuation
      if (/[{}()[\].,:;+\-*/%=<>!&|^~?]/.test(ch)) {
        pushToken('operator', ch);
        i++;
        continue;
      }

      // Whitespace or any other character
      pushToken('plain', ch);
      i++;
    }

    return tokens.length > 0 ? tokens : [{ type: 'plain', text: '' }];
  });
}
