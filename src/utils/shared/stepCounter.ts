/**
 * Rewrites JavaScript so that it counts its own steps: one for every pass of a
 * loop and one for every function call. The code between two counted steps never
 * loops, so it takes a fixed amount of time, and the count grows at the same
 * rate as the work. stepWorker.ts runs the result, and counts what built-ins
 * such as sort and slice do.
 */
interface Token {
  kind: 'word' | 'value' | 'mark';
  text: string;
  start: number;
  end: number;
  /** A line break before this token. JavaScript may end a statement there. */
  newLine: boolean;
}

const operatorWords =
  /^(return|typeof|case|in|of|delete|void|throw|new|else|do|instanceof|yield|await)$/;
const wordAt = /[\w$#\u0080-\uffff]+/y;
const numberAt = /0[xXbBoO][\da-fA-F_]+n?|(\d[\d_]*\.?[\d_]*|\.\d[\d_]*)([eE][+-]?\d+)?n?/y;
const stringAt = /'(\\[^]|[^\\'\n])*'|"(\\[^]|[^\\"\n])*"/y;
const regexAt = /\/(\\.|\[(\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/y;
const markAt = /=>|\+\+|--|\.\.\.|\?\?|\?\.(?!\d)|!=|[^]/y;

const templateEnd = (source: string, start: number): number => {
  let at = start + 1;
  while (at < source.length && source[at] !== '`') {
    if (source[at] === '\\') at += 2;
    else if (source.startsWith('${', at)) {
      let depth = 1;
      at += 2;
      while (at < source.length && depth) {
        if (source[at] === '`') at = templateEnd(source, at);
        else {
          depth += { '{': 1, '}': -1 }[source[at]] || 0;
          at += 1;
        }
      }
    } else at += 1;
  }
  return at + 1;
};

const endsValue = (token?: Token) =>
  !!token &&
  (token.kind === 'value' ||
    (token.kind === 'word' && !operatorWords.test(token.text)) ||
    [')', ']', '}', '++', '--'].includes(token.text));

const tokenize = (source: string): Token[] => {
  const tokens: Token[] = [];
  let at = 0;
  let newLine = false;
  const read = (pattern: RegExp) => {
    pattern.lastIndex = at;
    return pattern.exec(source)?.[0];
  };
  while (at < source.length) {
    const space = read(/\s+|\/\/.*|\/\*[^]*?\*\//y);
    if (space) {
      newLine = newLine || space.includes('\n');
      at += space.length;
      continue;
    }
    let kind: Token['kind'] = 'value';
    let text =
      source[at] === '`'
        ? source.slice(at, templateEnd(source, at))
        : read(stringAt) ||
          read(numberAt) ||
          (endsValue(tokens[tokens.length - 1]) ? undefined : read(regexAt));
    if (!text) {
      text = read(wordAt);
      kind = 'word';
    }
    if (!text) {
      text = read(markAt)!;
      kind = 'mark';
    }
    tokens.push({ kind, text, start: at, end: at + text.length, newLine });
    at += text.length;
    newLine = false;
  }
  return tokens;
};

const closing: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

/** For each bracket, the position of its partner in the list of tokens. */
const matchBrackets = (tokens: Token[]): number[] => {
  const partner: number[] = [];
  const open: number[] = [];
  tokens.forEach(({ kind, text }, at) => {
    if (kind !== 'mark') return;
    if (closing[text]) open.push(at);
    else if (text === ')' || text === ']' || text === '}') {
      const start = open.pop();
      if (start === undefined || closing[tokens[start].text] !== text)
        throw new SyntaxError(`There is a ${text} without its opening bracket.`);
      partner[start] = at;
      partner[at] = start;
    }
  });
  if (open.length)
    throw new SyntaxError(`A ${tokens[open[open.length - 1]].text} is never closed.`);
  return partner;
};

/** Where the expression after an arrow stops, as the position of its last token. */
const arrowBodyEnd = (tokens: Token[], partner: number[], start: number): number => {
  let questions = 0;
  let at = start;
  while (at < tokens.length) {
    const { kind, text, newLine } = tokens[at];
    if (kind === 'mark') {
      if ([',', ';', ')', ']', '}'].includes(text)) break;
      if (text === '?') questions += 1;
      if (text === ':' && questions-- === 0) break;
    }
    const startsStatement =
      kind === 'mark'
        ? ['{', '++', '--', '!', '~'].includes(text)
        : !['in', 'instanceof'].includes(text) && text[0] !== '`';
    if (at > start && newLine && startsStatement && endsValue(tokens[at - 1])) break;
    at = kind === 'mark' && closing[text] ? partner[at] + 1 : at + 1;
  }
  return at - 1;
};

export interface CountingCode {
  code: string;
  /** Top-level names that may be the function to measure, the likeliest first. */
  names: string[];
}

export const countSteps = (pasted: string): CountingCode => {
  // "export default" works in a file, but not in the code we run.
  const source = pasted.replace(/^\s*export\s+(default\s+)?/gm, '');
  const tokens = tokenize(source);
  const partner = matchBrackets(tokens);
  const inserts: { at: number; text: string; order: number }[] = [];
  const before = (token: Token, text: string) =>
    inserts.push({ at: token.start, text, order: inserts.length + 1e6 });
  // At one position, whatever closes the code on the left goes first.
  const after = (token: Token, text: string) =>
    inserts.push({ at: token.end, text, order: inserts.length });
  const isKeyword = (at: number, ...words: string[]) =>
    tokens[at]?.kind === 'word' &&
    words.includes(tokens[at].text) &&
    !['.', '?.'].includes(tokens[at - 1]?.text);

  tokens.forEach((token, at) => {
    if (token.kind !== 'mark') return;
    if (token.text === '(' && isKeyword(at - 1, 'while')) after(token, '__step(),');
    if (token.text === '(' && isKeyword(at - 1, 'for')) {
      for (let i = at + 1; i < partner[at]; i += 1) {
        const { text } = tokens[i];
        if (text === ';') {
          after(tokens[i], tokens[i + 1].text === ';' ? '__step(),true' : '__step(),');
          break;
        }
        // Iterators count the passes of for...of, but for...in doesn't use one.
        if (text === 'in') {
          after(tokens[i], ' __keys(');
          before(tokens[partner[at]], ')');
          break;
        }
        if (closing[text]) i = partner[i];
      }
    }
    if (token.text === '{' && tokens[at - 1]?.text === ')') {
      if (!isKeyword(partner[at - 1] - 1, 'if', 'for', 'while', 'switch', 'with', 'catch'))
        after(token, '__step();');
    }
    if (token.text === '=>' && tokens[at + 1]) {
      if (tokens[at + 1].text === '{') after(tokens[at + 1], '__step();');
      else {
        before(tokens[at + 1], '(__step(),');
        after(tokens[arrowBodyEnd(tokens, partner, at + 1)], ')');
      }
    }
  });

  let code = '';
  let from = 0;
  inserts
    .sort((a, b) => a.at - b.at || a.order - b.order)
    .forEach(({ at, text }) => {
      code += source.slice(from, at) + text;
      from = at;
    });
  code += source.slice(from);

  return { code, names: functionNames(tokens, partner) };
};

/** A helper is mentioned by the function that calls it, so names nobody mentions go first. */
const functionNames = (tokens: Token[], partner: number[]): string[] => {
  const found: { name: string; at: number }[] = [];
  for (let at = 0; at < tokens.length; at += 1) {
    const { kind, text } = tokens[at];
    if (kind === 'mark' && closing[text]) at = partner[at];
    else if (kind === 'word' && ['function', 'const', 'let', 'var'].includes(text)) {
      const name = tokens[at + 1]?.text === '*' ? at + 2 : at + 1;
      if (tokens[name]?.kind === 'word' && tokens[at - 1]?.text !== '=')
        found.push({ name: tokens[name].text, at });
    }
  }
  const isMentioned = ({ name }: { name: string }, own: number) =>
    found.some(({ at }, other) => {
      const end = found[other + 1]?.at ?? tokens.length;
      return other !== own && tokens.slice(at, end).some(({ text }) => text === name);
    });
  const mentioned = found.map(isMentioned);
  return [
    ...found.filter((_, at) => !mentioned[at]),
    ...found.filter((_, at) => mentioned[at]),
  ].map(({ name }) => name);
};
