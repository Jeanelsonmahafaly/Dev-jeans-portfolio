/** Petit colorateur syntaxique maison pour les extraits de la carte « Ma Passion ». */

export type CodeLanguage = 'python' | 'csharp' | 'c';
export type TokenKind = 'keyword' | 'string' | 'comment' | 'function' | 'plain';

export interface Token {
  text: string;
  kind: TokenKind;
}

/** Bloc affiché d'un seul coup pendant la génération. */
export interface CodeBlock {
  line: number;
  tokens: Token[];
}

const words = (list: string) => new Set(list.split(' '));

const KEYWORDS: Record<CodeLanguage, Set<string>> = {
  python: words(
    'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return True try while with yield',
  ),
  csharp: words(
    'abstract async await base bool break case catch class const continue decimal default do double else enum false finally float for foreach if in int interface internal namespace new null override private protected public readonly record return sealed static string struct switch this throw true try using var virtual void while',
  ),
  c: words(
    'bool break case char const continue default do double else enum false float for if int long return short signed sizeof static struct switch true typedef unsigned void volatile while',
  ),
};

export const highlightLine = (line: string, language: CodeLanguage): Token[] => {
  const comment = language === 'python' ? '#.*' : '//.*';
  const pattern = new RegExp(
    `(${comment})|("(?:\\\\.|[^"\\\\])*"?|'(?:\\\\.|[^'\\\\])*'?)|([A-Za-z_]\\w*)|(\\s+)|([\\s\\S])`,
    'g',
  );
  const tokens: Token[] = [];

  for (const match of line.matchAll(pattern)) {
    const [text, isComment, isString, identifier] = match;
    let kind: TokenKind = 'plain';
    if (isComment) kind = 'comment';
    else if (isString) kind = 'string';
    else if (identifier) {
      if (KEYWORDS[language].has(identifier)) kind = 'keyword';
      else if (/^\s*\(/.test(line.slice((match.index ?? 0) + text.length))) kind = 'function';
    }
    const last = tokens[tokens.length - 1];
    if (last && last.kind === kind) last.text += text;
    else tokens.push({ text, kind });
  }
  return tokens;
};

export const highlightCode = (code: string, language: CodeLanguage): Token[][] =>
  code.split('\n').map((line) => highlightLine(line, language));

const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

/**
 * Découpe les lignes colorées en blocs de 2 à 6 caractères, comme la sortie d'un
 * LLM. Les mots courts restent entiers, les mots longs sont fractionnés.
 */
export const chunkTokens = (lines: Token[][]): CodeBlock[] =>
  lines.flatMap((tokens, line) => {
    const atoms: Token[] = [];
    for (const { text, kind } of tokens) {
      // Un atome = les espaces qui précèdent + un mot.
      for (let atom of text.match(/\s*\S+|\s+$/g) ?? []) {
        while (atom.trimStart().length > 8) {
          const size = atom.length - atom.trimStart().length + randomInt(3, 5);
          atoms.push({ text: atom.slice(0, size), kind });
          atom = atom.slice(size);
        }
        atoms.push({ text: atom, kind });
      }
    }

    const blocks: CodeBlock[] = [];
    let current: Token[] = [];
    let length = 0;
    let target = randomInt(2, 6);
    for (const atom of atoms) {
      const size = atom.text.trim().length;
      if (current.length > 0 && length + size > target) {
        blocks.push({ line, tokens: current });
        current = [];
        length = 0;
        target = randomInt(2, 6);
      }
      current.push(atom);
      length += size;
    }
    if (current.length > 0) blocks.push({ line, tokens: current });
    return blocks;
  });
