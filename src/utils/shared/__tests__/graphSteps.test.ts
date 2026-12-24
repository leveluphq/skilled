import { execFileSync } from 'child_process';
import { graphCode } from 'components/pages/Resources/tools/graphCode';
import { Graph, parseGraph } from '../graphInput';
import { graphMethods, graphSteps, GraphStep, neighborsOf, routeTo } from '../graphSteps';

const sources = [
  'A',
  'A B',
  'A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2',
  // A cycle, a node that is found twice, and a part nobody reaches.
  'A B 3\nB C 3\nC A 3\nC D 1\nB D 1\nE F 2\nG',
  'A B 2\nA C 2\nB D 2\nC D 2\nD E 0\nE F 7\nC F 9',
  'A A 1\nA B 1',
  '1 2 5\n2 10 1\n10 3 1\n1 3 9\n3 4 2\n4 2 1',
  'A: B C D E\nB: C D E\nC: D E\nD: E',
];
const graphs = sources.flatMap((source) =>
  [false, true].map((directed) => parseGraph(source, directed)),
);
const last = (steps: GraphStep[]) => steps[steps.length - 1];
const values = (step: GraphStep, label: string) =>
  step.lists.find((list) => list.label.startsWith(label))?.values || [];

/** A slow, simple way to the same answers. */
const shortest = (graph: Graph, start: string, weightOf: (weight: number) => number) => {
  const distance: Record<string, number> = { [start]: 0 };
  for (let round = 0; round < graph.nodes.length; round++)
    for (const [node, neighbors] of neighborsOf(graph))
      for (const { to, weight } of neighbors)
        if (node in distance)
          distance[to] = Math.min(distance[to] ?? Infinity, distance[node] + weightOf(weight));
  return distance;
};
const lightestTree = ({ nodes, edges }: Graph) => {
  // Try every set of edges.
  let best = Infinity;
  for (let set = 0; set < 2 ** edges.length; set++) {
    const chosen = edges.filter((_, at) => Math.floor(set / 2 ** at) % 2);
    if (chosen.length !== nodes.length - 1) continue;
    const reached = shortest({ nodes, edges: chosen, directed: false }, nodes[0], () => 1);
    if (Object.keys(reached).length === nodes.length)
      best = Math.min(
        best,
        chosen.reduce((sum, { weight }) => sum + weight, 0),
      );
  }
  return best;
};

it('finds the fewest steps with BFS and visits what can be reached', () => {
  for (const graph of graphs)
    for (const start of graph.nodes) {
      const wanted = shortest(graph, start, () => 1);
      const end = last(graphSteps(graph, 'bfs', start));
      expect(end.labels).toEqual(wanted);
      for (const method of ['bfs', 'dfs', 'dfs-stack'] as const)
        expect(
          [
            ...values(
              last(graphSteps(graph, method, start)),
              method === 'bfs' ? 'Order' : 'Visited',
            ),
          ].sort(),
        ).toEqual(Object.keys(wanted).sort());
      for (const node of Object.keys(wanted))
        expect(routeTo(node, start, end.cameFrom)).toHaveLength(wanted[node] + 1);
    }
});

it('visits in the same order with recursion and with a stack', () => {
  for (const graph of graphs)
    for (const start of graph.nodes)
      expect(values(last(graphSteps(graph, 'dfs-stack', start)), 'Visited')).toEqual(
        values(last(graphSteps(graph, 'dfs', start)), 'Visited'),
      );
});

it('finds the shortest distances with Dijkstra', () => {
  for (const graph of graphs)
    for (const start of graph.nodes) {
      const wanted = shortest(graph, start, (weight) => weight);
      const end = last(graphSteps(graph, 'dijkstra', start));
      expect(end.labels).toEqual(
        Object.fromEntries(graph.nodes.map((node) => [node, wanted[node] ?? '∞'])),
      );
    }
});

it('puts every arrow’s start before its end, or reports the cycle', () => {
  for (const graph of graphs) {
    const steps = graphSteps(graph, 'topological-sort', '');
    if (!graph.directed) {
      expect(steps).toHaveLength(1);
      continue;
    }
    const order = values(last(steps), 'Order');
    const found = values(last(graphSteps(graph, 'cycles', '')), 'Cycle');
    expect(last(steps).line).toBe(found.length ? 'cycle' : 'end');
    if (!found.length)
      for (const { from, to } of graph.edges)
        expect(order.indexOf(from)).toBeLessThan(order.indexOf(to));
  }
});

it('finds a real cycle exactly when there is one', () => {
  for (const graph of graphs) {
    const found = values(last(graphSteps(graph, 'cycles', '')), 'Cycle');
    const has = (from: unknown, to: unknown) =>
      neighborsOf(graph)
        .get(from as string)!
        .some((neighbor) => neighbor.to === to);
    found.slice(1).forEach((node, at) => expect(has(found[at], node)).toBe(true));
    if (!graph.directed) {
      const components = last(graphSteps(graph, 'components', '')).lists.length - 1;
      expect(found.length > 0).toBe(graph.edges.length > graph.nodes.length - components);
    }
  }
});

it('groups the nodes that are connected', () => {
  const steps = graphSteps(parseGraph(sources[3], true), 'components', '');
  expect(
    last(steps)
      .lists.slice(1)
      .map((list) => [...list.values].sort()),
  ).toEqual([['A', 'B', 'C', 'D'], ['E', 'F'], ['G']]);
});

it('builds the lightest tree with Prim and Kruskal', () => {
  for (const graph of graphs.filter(({ directed }) => !directed)) {
    const best = lightestTree(graph);
    if (best === Infinity) {
      expect(last(graphSteps(graph, 'kruskal', '')).text).toContain('forest');
      continue;
    }
    for (const step of [
      last(graphSteps(graph, 'kruskal', '')),
      ...graph.nodes.map((start) => last(graphSteps(graph, 'prim', start))),
    ])
      expect(step.text).toContain(`weighs ${best}.`);
  }
});

describe.each(graphMethods)('%s code', (method) => {
  const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
  const codeFor = (graph: Graph) =>
    graphCode[method === 'cycles' && !graph.directed ? 'cycles-undirected' : method];

  it('has every line that a step highlights', () => {
    for (const graph of graphs)
      for (const { line } of graphSteps(graph, method, graph.nodes[0]))
        for (const code of Object.values(codeFor(graph)))
          if (line) expect(code).toMatch(new RegExp(`#@${line}$`, 'm'));
  });

  it('gives the answer the drawing gives', () => {
    const isWeighted = ['dijkstra', 'prim'].includes(method);
    const runs = graphs
      .filter((graph) => graphSteps(graph, method, graph.nodes[0]).length > 1)
      .map((graph) => {
        const near = neighborsOf(method === 'components' ? { ...graph, directed: false } : graph);
        const adjacency = Object.fromEntries(
          Array.from(near, ([node, list]) => [
            node,
            list.map(({ to, weight }) => (isWeighted ? [to, weight] : to)),
          ]),
        );
        const end = last(graphSteps(graph, method, graph.nodes[0]));
        const pairs = (label: string) =>
          values(end, label).map((value) => String(value).split(':')[0].split('–'));
        const total = Number(/weighs (\d+)/.exec(end.text)?.[1]);
        const cycle = values(end, 'Cycle').slice(0, -1);
        const args: Partial<Record<typeof method, unknown[]>> = {
          'topological-sort': [adjacency],
          components: [adjacency],
          cycles: [adjacency],
          kruskal: [graph.nodes, graph.edges.map(({ from, to, weight }) => [from, to, weight])],
        };
        const answers = {
          bfs: () => values(end, 'Order'),
          dfs: () => values(end, 'Visited'),
          'dfs-stack': () => values(end, 'Visited'),
          dijkstra: () => [
            Object.fromEntries(
              Object.entries(end.labels).map(([node, value]) => [node, value === '∞' ? -1 : value]),
            ),
            end.cameFrom,
          ],
          'topological-sort': () => (end.line === 'cycle' ? null : values(end, 'Order')),
          components: () => end.lists.slice(1).map((list) => list.values),
          cycles: () => (cycle.length ? cycle : null),
          prim: () => [pairs('Edges in'), total],
          kruskal: () => [pairs('Edges in'), total],
        };
        return {
          code: codeFor(graph),
          args: args[method] || [adjacency, graph.nodes[0]],
          answer: answers[method](),
        };
      });
    expect(runs.length).toBeGreaterThan(5);

    // Prim's tree edges are listed from the edge's first node, not from the parent.
    const tidy = (value: unknown) => {
      if (method !== 'prim' || !value) return value;
      const [tree, total] = value as [string[][], number];
      return [tree.map((edge) => [...edge].sort()), total];
    };
    for (const { code, args, answer } of runs) {
      const js = plain(code.javascript);
      // eslint-disable-next-line no-new-func
      const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
      const result = JSON.parse(
        JSON.stringify(run(...args), (_, value) => (value === Infinity ? -1 : value)),
      );
      expect(tidy(result)).toEqual(tidy(answer));
    }
    const python = Array.from(new Set(runs.map(({ code }) => plain(code.python))));
    for (const source of python) {
      const group = runs.filter(({ code }) => plain(code.python) === source);
      const output = execFileSync('python3', [
        '-c',
        `${source}\nimport json, sys\nprint(json.dumps([${
          /def (\w+)/.exec(source)![1]
        }(*x) for x in json.loads(sys.argv[1])]).replace("Infinity", "-1"))`,
        JSON.stringify(group.map(({ args }) => args)),
      ]);
      expect(JSON.parse(String(output)).map(tidy)).toEqual(group.map((run) => tidy(run.answer)));
    }
  });
});
