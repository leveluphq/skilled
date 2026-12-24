export interface Edge {
  from: string;
  to: string;
  weight: number;
}

export interface Graph {
  /** In natural order: A, B, C or 1, 2, 10. */
  nodes: string[];
  /** In the order the text lists them, which decides the order of each node's neighbors. */
  edges: Edge[];
  directed: boolean;
}

export const MAX_NODES = 30;
export const MAX_EDGES = 80;

const byName = new Intl.Collator('en', { numeric: true }).compare;
const isPlain = (value: unknown): value is string | number =>
  typeof value === 'string' || typeof value === 'number';

/** Turns `[[0, 1], [1, 2]]` or `{A: ['B', 'C']}`, from someone's code, into lines of text. */
const linesFromCode = (source: string): string[] => {
  const json = source
    .replace(/^\s*(?:(?:const|let|var)\s+)?\w+\s*=/, '')
    .replace(/;\s*$/, '')
    .replace(/'/g, '"')
    .replace(/\(/g, '[')
    .replace(/\)/g, ']')
    .replace(/([{,]\s*)([\w.]+)\s*:/g, '$1"$2":')
    .replace(/,(\s*[\]}])/g, '$1');
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('Check the brackets, quotes and commas. That list doesn’t read as code.');
  }
  if (Array.isArray(data)) {
    if (data.some((edge) => !Array.isArray(edge) || edge.length < 2 || !edge.every(isPlain)))
      throw new Error('Write each edge as a pair, such as [[0, 1], [1, 2]].');
    return data.map((edge) => edge.join(' '));
  }
  return Object.entries(data as Record<string, unknown>).map(([node, neighbors]) => {
    const items = Array.isArray(neighbors) ? neighbors : Object.entries(neighbors || {});
    const names = items.map((item) => (Array.isArray(item) ? `${item[0]}(${item[1]})` : item));
    return `${node}: ${names.join(' ')}`;
  });
};

const checkName = (name: string) => {
  if (!/^[\p{L}\p{N}_.+#]{1,10}$/u.test(name))
    throw new Error(`“${name}” can’t be a node. Use up to 10 letters or digits, with no spaces.`);
  return name;
};

const checkWeight = (text: string) => {
  if (/^-\d/.test(text))
    throw new Error(`The weight ${text} is negative. Dijkstra’s algorithm needs 0 or more.`);
  if (!/^\d{1,3}$/.test(text))
    throw new Error(`“${text}” can’t be a weight. Use a whole number from 0 to 999.`);
  return Number(text);
};

/**
 * Reads an edge list (`A B 4` on each line), an adjacency list (`A: B C` or
 * `A: B(4) C(2)`), or the same two written as code.
 */
export function parseGraph(source: string, directed: boolean): Graph & { hasWeights: boolean } {
  const isCode = /^\s*(?:(?:const|let|var)\s+)?(?:\w+\s*=\s*)?[[{]/.test(source);
  const lines = isCode ? linesFromCode(source) : source.split(/[\n;]/);
  const nodes = new Set<string>();
  const edges = new Map<string, Edge>();
  let hasWeights = false;

  const add = (from: string, to: string, weight?: string) => {
    nodes.add(checkName(from));
    nodes.add(checkName(to));
    if (weight !== undefined) hasWeights = true;
    const isRepeat = !directed && edges.has(`${to} ${from}`);
    // An undirected adjacency list names every edge twice. Keep one of them.
    const [a, b] = isRepeat ? [to, from] : [from, to];
    edges.set(`${a} ${b}`, { from: a, to: b, weight: weight ? checkWeight(weight) : 1 });
  };

  for (const line of lines) {
    const list = /^\s*([^\s:]+)\s*:(.*)$/.exec(line);
    if (list) {
      const from = checkName(list[1]);
      nodes.add(from);
      for (const item of list[2].split(/[\s,]+/).filter(Boolean)) {
        const [, to, weight] = /^([^()]+)(?:\(([^()]*)\))?$/.exec(item) || [];
        if (!to) throw new Error(`Write “${item}” as a node, or as B(4) for a weight of 4.`);
        add(from, to, weight);
      }
      continue;
    }
    const [from, to, weight, ...rest] = line
      .replace(/->|→|--|–|—|,/g, ' ')
      // A-B and A-B-4 are edges, but the -4 in "A B -4" is a negative weight.
      .replace(/(\S)-(?=\S)/g, '$1 ')
      .split(/\s+/)
      .filter(Boolean);
    if (rest.length)
      throw new Error(`“${line.trim()}” has too many parts. Put one edge on each line: A B 4.`);
    if (to) add(from, to, weight);
    else if (from) nodes.add(checkName(from));
  }

  if (!nodes.size) throw new Error('The graph is empty. Add an edge, such as A B.');
  if (nodes.size > MAX_NODES || edges.size > MAX_EDGES)
    throw new Error(
      `That’s ${nodes.size} nodes and ${edges.size} edges. The most that stays readable here is ${MAX_NODES} nodes and ${MAX_EDGES} edges.`,
    );
  return {
    nodes: Array.from(nodes).sort(byName),
    edges: Array.from(edges.values()),
    directed,
    hasWeights,
  };
}

/** The edge list for a graph that was changed by clicking. */
export const formatGraph = ({ nodes, edges }: Graph, withWeights: boolean): string => {
  const connected = new Set(edges.flatMap(({ from, to }) => [from, to]));
  return [
    ...edges.map(({ from, to, weight }) => `${from} ${to}${withWeights ? ` ${weight}` : ''}`),
    ...nodes.filter((node) => !connected.has(node)),
  ].join('\n');
};

/** A connected graph with a few loops in it. */
export const randomGraph = (random: () => number = Math.random): string => {
  const count = 7 + Math.floor(random() * 4);
  const names = Array.from({ length: count }, (_, at) => String.fromCharCode(65 + at));
  const lines = new Map<string, string>();
  const connect = (a: number, b: number) => {
    const [low, high] = a < b ? [a, b] : [b, a];
    lines.set(`${low} ${high}`, `${names[low]} ${names[high]} ${1 + Math.floor(random() * 12)}`);
  };
  for (let at = 1; at < count; at++) connect(Math.floor(random() * at), at);
  for (let extra = 0; extra < count / 2; extra++) {
    const a = Math.floor(random() * count);
    const b = Math.floor(random() * count);
    if (a !== b) connect(a, b);
  }
  return Array.from(lines.values()).sort().join('\n');
};
