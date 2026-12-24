import { formatGraph, MAX_NODES, parseGraph, randomGraph } from '../graphInput';
import { board, layoutGraph } from '../graphLayout';

const edges = (source: string, directed = false) =>
  parseGraph(source, directed).edges.map(({ from, to, weight }) => `${from}${to}${weight}`);

it('reads the ways people write an edge', () => {
  for (const source of ['A B 4', 'A, B, 4', 'A-B 4', 'A -> B 4', 'A->B,4', 'A-B-4', '  A   B  4 '])
    expect(edges(source)).toEqual(['AB4']);
  expect(edges('A B\n\nB C;C D')).toEqual(['AB1', 'BC1', 'CD1']);
  expect(parseGraph('10 2\n9 1\nX', false).nodes).toEqual(['1', '2', '9', '10', 'X']);
});

it('reads an adjacency list, and counts an undirected edge once', () => {
  const source = 'A: B C\nB: A\nC: A(5)\nD:';
  expect(edges(source)).toEqual(['AB1', 'AC5']);
  expect(edges(source, true)).toEqual(['AB1', 'AC1', 'BA1', 'CA5']);
  expect(parseGraph(source, false).nodes).toEqual(['A', 'B', 'C', 'D']);
});

it('reads lists from code', () => {
  expect(edges('[[0,1],[1,2]]')).toEqual(['011', '121']);
  expect(edges('edges = [(0, 1, 5), (1, 2, 3),]')).toEqual(['015', '123']);
  expect(edges("const graph = {\n  A: ['B', 'C'],\n  B: [],\n};", true)).toEqual(['AB1', 'AC1']);
  expect(edges('graph = {"A": [("B", 4)], "B": {"C": 2}}', true)).toEqual(['AB4', 'BC2']);
  expect(edges('{0: [1, 2]}', true)).toEqual(['011', '021']);
});

it('knows whether there are weights', () => {
  expect(parseGraph('A B', false).hasWeights).toBe(false);
  expect(parseGraph('A B 1', false).hasWeights).toBe(true);
});

it.each([
  ['', 'empty'],
  ['A B 4 5', 'too many parts'],
  ['A B -4', 'negative'],
  ['A B x', 'can’t be a weight'],
  ['A B 1.5', 'can’t be a weight'],
  ['A! B', 'can’t be a node'],
  ['VeryLongName B', 'can’t be a node'],
  ['[[0,1],[2]]', 'pair'],
  ['[[0,1', 'brackets'],
  [Array.from({ length: MAX_NODES + 1 }, (_, at) => at).join('\n'), `${MAX_NODES} nodes`],
])('explains what is wrong with %j', (source, message) => {
  expect(() => parseGraph(source, false)).toThrow(message);
});

it('writes a graph down so that it reads the same', () => {
  for (const source of ['A B 4\nB C 1\nD', '1 2\n2 1\n3 3']) {
    const graph = parseGraph(source, true);
    expect(formatGraph(graph, graph.hasWeights)).toBe(source);
  }
});

it('makes random graphs that are connected', () => {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let round = 0; round < 50; round++) {
    const graph = parseGraph(randomGraph(random), false);
    const reached = new Set([graph.nodes[0]]);
    for (const _ of graph.nodes)
      for (const { from, to } of graph.edges)
        if (reached.has(from) || reached.has(to)) reached.add(from).add(to);
    expect(reached.size).toBe(graph.nodes.length);
  }
});

describe('layout', () => {
  const sources = [
    'A',
    'A B',
    'A\nB\nC',
    'A A',
    'A B\nA C\nB D\nB E\nC E\nC F\nD G\nE G\nF H\nG H',
    'A B\nB C\nC A\nD E',
    Array.from({ length: 20 }, (_, at) => `${at} ${(at * 7 + 3) % 20}`).join('\n'),
    Array.from({ length: 29 }, (_, at) => `${Math.floor(at / 2)} ${at + 1}`).join('\n'),
  ];
  it('gives every node its own place on the board, and the same one every time', () => {
    for (const source of sources)
      for (const directed of [false, true]) {
        const graph = parseGraph(source, directed);
        const positions = layoutGraph(graph);
        expect(layoutGraph(graph)).toEqual(positions);
        const points = graph.nodes.map((node) => positions[node]);
        points.forEach(({ x, y }, at) => {
          expect(x).toBeGreaterThan(0);
          expect(x).toBeLessThan(board.width);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(board.height);
          for (const other of points.slice(at + 1))
            expect(Math.hypot(x - other.x, y - other.y)).toBeGreaterThan(20);
        });
      }
  });

  it('puts a tree’s root on top, and points the arrows of a graph without cycles down', () => {
    const tree = layoutGraph(parseGraph('A B\nA C\nB D\nB E', false));
    expect(tree.A.y).toBeLessThan(tree.B.y);
    expect(tree.B.y).toBe(tree.C.y);
    expect(tree.B.x).toBe((tree.D.x + tree.E.x) / 2);
    const graph = parseGraph('A B\nA C\nB D\nC D\nD E\nA E', true);
    const places = layoutGraph(graph);
    for (const { from, to } of graph.edges) expect(places[from].y).toBeLessThan(places[to].y);
  });
});
