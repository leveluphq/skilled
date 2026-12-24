import { Graph } from './graphInput';

export const graphMethods = [
  'bfs',
  'dfs',
  'dfs-stack',
  'dijkstra',
  'topological-sort',
  'components',
  'cycles',
  'prim',
  'kruskal',
] as const;
export type GraphMethod = (typeof graphMethods)[number];

type Tone = 'active' | 'changed' | 'done' | 'special';

/** One moment of a graph algorithm. */
export interface GraphStep {
  /** The color of each node that has one. */
  nodes: Record<string, Tone>;
  /** The color of each edge that has one, by its place in `graph.edges`. */
  edges: Record<number, Tone>;
  /** A short note under each node, such as its distance. */
  labels: Record<string, string | number>;
  /** What the algorithm is holding: its queue, stack, order and so on. */
  lists: { label: string; values: (string | number)[]; tone?: Tone }[];
  table?: { head: string[]; rows: (string | number)[][] };
  /** The node each node was reached from, to read a path back to the start. */
  cameFrom: Record<string, string>;
  text: string;
  line: string;
}

interface Neighbor {
  to: string;
  weight: number;
  edge: number;
}

/** Each node's neighbors, in the order the edge list gives them. */
export const neighborsOf = ({ nodes, edges, directed }: Graph): Map<string, Neighbor[]> => {
  const near = new Map<string, Neighbor[]>(nodes.map((node) => [node, []]));
  edges.forEach(({ from, to, weight }, edge) => {
    near.get(from)!.push({ to, weight, edge });
    if (!directed && from !== to) near.get(to)!.push({ to: from, weight, edge });
  });
  return near;
};

const paint = <K extends string | number>(groups: Partial<Record<Tone, Iterable<K>>>) => {
  const painted = {} as Record<K, Tone>;
  // Later colors go on top.
  for (const tone of ['done', 'active', 'special', 'changed'] as const)
    for (const key of groups[tone] || []) painted[key] = tone;
  return painted;
};

const words = (names: (string | number)[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
    : `${names[0] ?? ''}`;

const neighborWords = (node: string, neighbors: Neighbor[], directed: boolean) => {
  const names = words(neighbors.map(({ to }) => to));
  if (directed) return names ? `Its arrows lead to ${names}.` : `No arrows leave ${node}.`;
  if (!names) return `${node} has no neighbors.`;
  return neighbors.length > 1 ? `Its neighbors are ${names}.` : `Its only neighbor is ${names}.`;
};

const unreached = (graph: Graph, reached: { has: (node: string) => boolean }, start: string) => {
  const left = graph.nodes.filter((node) => !reached.has(node));
  return left.length ? ` There is no way from ${start} to ${words(left)}.` : '';
};

const breadthFirst = (graph: Graph, start: string): GraphStep[] => {
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const queue = [start];
  const distance = new Map([[start, 0]]);
  const order: string[] = [];
  const treeEdges: number[] = [];
  const cameFrom: Record<string, string> = {};

  const record = (line: string, text: string, at?: string, edge?: number, added?: string) =>
    steps.push({
      nodes: paint({
        done: order,
        active: queue,
        special: at ? [at] : [],
        changed: added ? [added] : [],
      }),
      edges: paint({ done: treeEdges, active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(distance),
      lists: [
        { label: 'Queue (the front is on the left)', values: [...queue], tone: 'active' },
        { label: 'Seen', values: Array.from(distance.keys()) },
        { label: 'Order visited', values: [...order], tone: 'done' },
      ],
      cameFrom: { ...cameFrom },
      text,
      line,
    });

  record('start', `Put ${start} in the queue and mark it as seen.`);
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    record(
      'take',
      `Take ${node} from the front of the queue. ${neighborWords(
        node,
        near.get(node)!,
        graph.directed,
      )}`,
      node,
    );
    for (const { to, edge } of near.get(node)!) {
      if (distance.has(to)) {
        record('check', `${to} has been seen already, so skip it.`, node, edge);
        continue;
      }
      distance.set(to, distance.get(node)! + 1);
      cameFrom[to] = node;
      queue.push(to);
      treeEdges.push(edge);
      record(
        'add',
        `${to} is new. Mark it as seen and add it to the back of the queue. It is ${distance.get(
          to,
        )} ${distance.get(to) === 1 ? 'step' : 'steps'} from ${start}.`,
        node,
        edge,
        to,
      );
    }
  }
  record(
    'end',
    `The queue is empty, so BFS is done. It visited ${words(order)}.${unreached(
      graph,
      distance,
      start,
    )}`,
  );
  return steps;
};

const depthFirst = (graph: Graph, start: string): GraphStep[] => {
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const path: string[] = [];
  const order: string[] = [];
  const treeEdges: number[] = [];
  const cameFrom: Record<string, string> = {};

  const record = (line: string, text: string, edge?: number) =>
    steps.push({
      nodes: paint({ done: order, active: path, special: path.slice(-1) }),
      edges: paint({ done: treeEdges, active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(order.map((node, at) => [node, at + 1])),
      lists: [
        { label: 'Call stack (the newest is on the right)', values: [...path], tone: 'active' },
        { label: 'Visited, in order', values: [...order], tone: 'done' },
      ],
      cameFrom: { ...cameFrom },
      text,
      line,
    });

  const visit = (node: string) => {
    path.push(node);
    order.push(node);
    record('visit', `Visit ${node}. ${neighborWords(node, near.get(node)!, graph.directed)}`);
    for (const { to, edge } of near.get(node)!) {
      if (order.includes(to)) {
        record('check', `${to} has been visited already, so skip it.`, edge);
        continue;
      }
      record('go', `${to} is new, so go there right away. ${node} waits on the call stack.`, edge);
      cameFrom[to] = node;
      treeEdges.push(edge);
      visit(to);
    }
    path.pop();
    const back = path[path.length - 1];
    if (back) record('back', `${node} has nowhere new to go. Go back to ${back}.`);
  };

  record('start', `Start at ${start}. Nothing has been visited yet.`);
  visit(start);
  record(
    'end',
    `The call stack is empty, so DFS is done. It visited ${words(order)}.${unreached(
      graph,
      new Set(order),
      start,
    )}`,
  );
  return steps;
};

const depthFirstWithStack = (graph: Graph, start: string): GraphStep[] => {
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const stack: { node: string; from?: string; edge?: number }[] = [{ node: start }];
  const order: string[] = [];
  const treeEdges: number[] = [];
  const cameFrom: Record<string, string> = {};

  const record = (line: string, text: string, at?: string, edge?: number, added?: string) =>
    steps.push({
      nodes: paint({
        active: stack.map(({ node }) => node).filter((node) => !order.includes(node)),
        done: order,
        special: at ? [at] : [],
        changed: added ? [added] : [],
      }),
      edges: paint({ done: treeEdges, active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(order.map((node, i) => [node, i + 1])),
      lists: [
        {
          label: 'Stack (the top is on the right)',
          values: stack.map(({ node }) => node),
          tone: 'active',
        },
        { label: 'Visited, in order', values: [...order], tone: 'done' },
      ],
      cameFrom: { ...cameFrom },
      text,
      line,
    });

  record('start', `Put ${start} on the stack.`);
  while (stack.length) {
    const { node, from, edge: arrivedBy } = stack.pop()!;
    if (order.includes(node)) {
      record('stale', `Take ${node} off the top. It has been visited already, so skip it.`);
      continue;
    }
    order.push(node);
    if (from !== undefined) {
      cameFrom[node] = from;
      treeEdges.push(arrivedBy!);
    }
    record(
      'take',
      `Take ${node} off the top of the stack and visit it. ${neighborWords(
        node,
        near.get(node)!,
        graph.directed,
      )}`,
      node,
    );
    // Reversed, so the first neighbor ends up on top.
    for (const { to, edge } of [...near.get(node)!].reverse()) {
      if (order.includes(to)) {
        record('check', `${to} has been visited already, so skip it.`, node, edge);
        continue;
      }
      stack.push({ node: to, from: node, edge });
      record('add', `${to} hasn’t been visited, so put it on top of the stack.`, node, edge, to);
    }
  }
  record(
    'end',
    `The stack is empty, so DFS is done. It visited ${words(order)}.${unreached(
      graph,
      new Set(order),
      start,
    )}`,
  );
  return steps;
};

const dijkstra = (graph: Graph, start: string): GraphStep[] => {
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const distance = new Map([[start, 0]]);
  const done = new Set<string>();
  const cameFrom: Record<string, string> = {};
  const arrivedBy: Record<string, number> = {};
  let queue: { node: string; distance: number }[] = [{ node: start, distance: 0 }];

  const record = (line: string, text: string, at?: string, edge?: number, changed?: string) => {
    const status = (node: string) => {
      if (node === at) return 'Current';
      if (done.has(node)) return 'Final';
      return distance.has(node) ? 'In the queue' : 'Not reached';
    };
    steps.push({
      nodes: paint({
        done,
        active: queue.map(({ node }) => node).filter((node) => !done.has(node)),
        special: at ? [at] : [],
        changed: changed ? [changed] : [],
      }),
      edges: paint({ done: Object.values(arrivedBy), active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(graph.nodes.map((node) => [node, distance.get(node) ?? '∞'])),
      lists: [
        {
          label: 'Priority queue (closest first)',
          values: queue.map((item) => `${item.node}: ${item.distance}`),
          tone: 'active',
        },
        { label: 'Finished, in order', values: Array.from(done), tone: 'done' },
      ],
      table: {
        head: ['Node', 'Distance', 'Came from', 'Status'],
        rows: graph.nodes.map((node) => [
          node,
          distance.get(node) ?? '∞',
          cameFrom[node] ?? '–',
          status(node),
        ]),
      },
      cameFrom: { ...cameFrom },
      text,
      line,
    });
  };
  const sort = () => {
    // Equal distances go in order of name, which is what Python's heapq does with pairs.
    queue = queue.sort((a, b) => a.distance - b.distance || (a.node < b.node ? -1 : 1));
  };

  record('start', `${start} is 0 away from itself. Every other distance starts at infinity.`);
  while (queue.length) {
    const { node, distance: soFar } = queue.shift()!;
    if (soFar > distance.get(node)!) {
      record(
        'stale',
        `Take out ${node}: ${soFar}. We found a shorter way to ${node} after adding it, so skip it.`,
      );
      continue;
    }
    done.add(node);
    record(
      'take',
      `Take ${node}, the closest node in the queue. Nothing still waiting is closer, so its distance of ${soFar} is final.`,
      node,
    );
    for (const { to, weight, edge } of near.get(node)!) {
      const next = soFar + weight;
      const known = distance.get(to);
      const sum = `${node} to ${to} makes ${soFar} + ${weight} = ${next}.`;
      if (known !== undefined && next >= known) {
        record('check', `${sum} We already have ${known} for ${to}, so skip it.`, node, edge);
        continue;
      }
      distance.set(to, next);
      cameFrom[to] = node;
      arrivedBy[to] = edge;
      queue.push({ node: to, distance: next });
      sort();
      record(
        'update',
        known === undefined
          ? `${sum} It’s the first way we’ve found to ${to}, so write down ${next}.`
          : `${sum} That beats ${known}, so change ${to} to ${next}.`,
        node,
        edge,
        to,
      );
    }
  }
  record(
    'end',
    `The queue is empty, so every distance from ${start} is final.${unreached(
      graph,
      distance,
      start,
    )}`,
  );
  return steps;
};

const only = (text: string): GraphStep[] => [
  { nodes: {}, edges: {}, labels: {}, lists: [], cameFrom: {}, text, line: '' },
];

const topologicalSort = (graph: Graph): GraphStep[] => {
  if (!graph.directed)
    return only('Topological sort needs a directed graph. The arrows say what has to come first.');
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const incoming = new Map(graph.nodes.map((node) => [node, 0]));
  for (const { to } of graph.edges) incoming.set(to, incoming.get(to)! + 1);
  const ready: string[] = [];
  const order: string[] = [];
  const used: number[] = [];

  const record = (line: string, text: string, at?: string, edge?: number, changed?: string) =>
    steps.push({
      nodes: paint({
        done: order,
        active: ready,
        special: at ? [at] : [],
        changed: changed ? [changed] : [],
      }),
      edges: paint({ done: used, active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(incoming),
      lists: [
        { label: 'Ready (nothing left to wait for)', values: [...ready], tone: 'active' },
        { label: 'Order so far', values: [...order], tone: 'done' },
      ],
      cameFrom: {},
      text,
      line,
    });

  record('count', 'Count the arrows into each node. That is how many others it waits for.');
  ready.push(...graph.nodes.filter((node) => !incoming.get(node)));
  record(
    'ready',
    ready.length
      ? `${words(ready)} ${ready.length > 1 ? 'have' : 'has'} no arrows coming in, so ${
          ready.length > 1 ? 'they' : 'it'
        } can go first.`
      : 'Every node has an arrow coming in, so there is nothing to start with.',
  );
  while (ready.length) {
    const node = ready.shift()!;
    order.push(node);
    record(
      'take',
      `Take ${node} and add it to the order. ${neighborWords(node, near.get(node)!, true)}`,
      node,
    );
    for (const { to, edge } of near.get(node)!) {
      incoming.set(to, incoming.get(to)! - 1);
      used.push(edge);
      const left = incoming.get(to)!;
      if (!left) ready.push(to);
      record(
        left ? 'remove' : 'add',
        left
          ? `${to} has one less to wait for. It still waits for ${left}.`
          : `That was the last thing ${to} was waiting for, so it’s ready.`,
        node,
        edge,
        to,
      );
    }
  }
  const stuck = graph.nodes.filter((node) => !order.includes(node));
  record(
    stuck.length ? 'cycle' : 'end',
    stuck.length
      ? `Nothing is ready, but ${words(stuck)} ${
          stuck.length > 1 ? 'are' : 'is'
        } left. There is a cycle, so no order works.`
      : `Every node is placed. One valid order is ${order.join(', ')}.`,
  );
  return steps;
};

const connectedComponents = (graph: Graph): GraphStep[] => {
  const near = neighborsOf({ ...graph, directed: false });
  const steps: GraphStep[] = [];
  const seen = new Set<string>();
  const groups: string[][] = [];
  const treeEdges: number[] = [];
  let stack: string[] = [];

  const record = (line: string, text: string, at?: string, edge?: number, added?: string) =>
    steps.push({
      nodes: paint({
        done: groups.flat(),
        active: stack,
        special: at ? [at] : [],
        changed: added ? [added] : [],
      }),
      edges: paint({ done: treeEdges, active: edge === undefined ? [] : [edge] }),
      labels: Object.fromEntries(
        groups.flatMap((group, i) => group.map((node) => [node, `#${i + 1}`])),
      ),
      lists: [
        { label: 'Stack (the top is on the right)', values: [...stack], tone: 'active' },
        ...groups.map((group, i) => ({
          label: `Component ${i + 1}`,
          values: [...group],
          tone: 'done' as const,
        })),
      ],
      cameFrom: {},
      text,
      line,
    });

  record(
    'start',
    graph.directed
      ? 'Go through every node. Arrows count both ways here, which finds the weakly connected components.'
      : 'Go through every node, and search from each one that no earlier search has reached.',
  );
  for (const start of graph.nodes) {
    if (seen.has(start)) {
      record('skip', `${start} is in a component already, so skip it.`);
      continue;
    }
    seen.add(start);
    stack = [start];
    groups.push([]);
    const group = groups[groups.length - 1];
    record('new', `No search has reached ${start}, so it starts component ${groups.length}.`);
    while (stack.length) {
      const node = stack.pop()!;
      group.push(node);
      record('take', `Take ${node} off the stack and put it in component ${groups.length}.`, node);
      for (const { to, edge } of near.get(node)!) {
        if (seen.has(to)) continue;
        seen.add(to);
        stack.push(to);
        treeEdges.push(edge);
        record('add', `${to} is connected to ${node}, so it belongs here too.`, node, edge, to);
      }
    }
    record('finish', `Component ${groups.length} is complete: ${words(group)}.`);
  }
  record(
    'end',
    groups.length === 1
      ? 'One component, so the graph is connected.'
      : `The graph has ${groups.length} components.`,
  );
  return steps;
};

const findCycle = (graph: Graph): GraphStep[] => {
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const path: string[] = [];
  const pathEdges: number[] = [];
  const finished: string[] = [];

  const record = (line: string, text: string, edge?: number, cycle: string[] = []) =>
    steps.push({
      nodes: paint({
        done: finished,
        active: path,
        special: cycle.length ? [] : path.slice(-1),
        changed: cycle,
      }),
      edges: paint({
        active: [...pathEdges, ...(edge === undefined ? [] : [edge])],
        changed: cycle.length ? [...pathEdges.slice(path.indexOf(cycle[0])), edge!] : [],
      }),
      labels: {},
      lists: [
        { label: 'Current path', values: [...path], tone: 'active' },
        { label: 'Finished', values: [...finished], tone: 'done' },
        ...(cycle.length
          ? [{ label: 'Cycle', values: [...cycle, cycle[0]], tone: 'changed' as const }]
          : []),
      ],
      cameFrom: {},
      text,
      line,
    });

  const visit = (node: string, parent?: string): boolean => {
    path.push(node);
    record('visit', `Visit ${node}. ${neighborWords(node, near.get(node)!, graph.directed)}`);
    for (const { to, edge } of near.get(node)!) {
      if (!graph.directed && to === parent) {
        record('parent', `${to} is where we just came from. That doesn’t count as a cycle.`, edge);
        continue;
      }
      if (path.includes(to)) {
        const cycle = path.slice(path.indexOf(to));
        record(
          'found',
          `${to} is on the current path, so we’ve gone in a circle: ${[...cycle, to].join(', ')}.`,
          edge,
          cycle,
        );
        return true;
      }
      if (finished.includes(to)) {
        record('check', `${to} is finished, and no cycle goes through it. Skip it.`, edge);
        continue;
      }
      pathEdges.push(edge);
      if (visit(to, node)) return true;
      pathEdges.pop();
    }
    finished.push(path.pop()!);
    record('leave', `Nothing after ${node} leads back to the path, so ${node} is finished.`);
    return false;
  };

  record(
    'start',
    'Follow each path as deep as it goes, and watch for a node that’s already on it.',
  );
  for (const node of graph.nodes) if (!finished.includes(node) && visit(node)) return steps;
  record('end', 'Every node is finished, so there is no cycle.');
  return steps;
};

const edgeName = (from: string, to: string) => `${from}–${to}`;

const prim = (graph: Graph, start: string): GraphStep[] => {
  if (graph.directed)
    return only('A minimum spanning tree is for undirected graphs, where edges go both ways.');
  const near = neighborsOf(graph);
  const steps: GraphStep[] = [];
  const inTree = new Set<string>();
  const kept: number[] = [];
  let total = 0;
  type Item = { weight: number; node: string; from?: string; edge?: number };
  const queue: Item[] = [{ weight: 0, node: start }];

  const record = (line: string, text: string, at?: string, edge?: number) =>
    steps.push({
      nodes: paint({
        done: inTree,
        active: queue.map(({ node }) => node).filter((node) => !inTree.has(node)),
        special: at ? [at] : [],
      }),
      edges: paint({
        active: [
          ...queue.flatMap((item) =>
            item.edge === undefined || inTree.has(item.node) ? [] : [item.edge],
          ),
          ...(edge === undefined ? [] : [edge]),
        ],
        done: kept,
      }),
      labels: {},
      lists: [
        {
          label: 'Priority queue (lightest edge first)',
          values: queue.map(({ from, node, weight }) =>
            from === undefined ? node : `${edgeName(from, node)}: ${weight}`,
          ),
          tone: 'active',
        },
        {
          label: `Edges in the tree (total weight ${total})`,
          values: kept.map((at) => {
            const { from, to, weight } = graph.edges[at];
            return `${edgeName(from, to)}: ${weight}`;
          }),
          tone: 'done',
        },
      ],
      cameFrom: {},
      text,
      line,
    });

  record('start', `Grow the tree from ${start}. It’s the only node in the queue.`);
  while (queue.length) {
    const { weight, node, from, edge } = queue.shift()!;
    const name = from === undefined ? node : edgeName(from, node);
    if (inTree.has(node)) {
      record('stale', `Take out ${name}. ${node} is in the tree already, so skip this edge.`);
      continue;
    }
    inTree.add(node);
    if (edge !== undefined) kept.push(edge);
    total += weight;
    const fresh = near.get(node)!.filter(({ to }) => !inTree.has(to));
    queue.push(
      ...fresh.map((item) => ({ weight: item.weight, node: item.to, from: node, edge: item.edge })),
    );
    queue.sort(
      (a, b) =>
        a.weight - b.weight ||
        (a.node === b.node ? (a.from! < b.from! ? -1 : 1) : a.node < b.node ? -1 : 1),
    );
    const added = fresh.length
      ? `Add its edges to ${words(fresh.map(({ to }) => to))} to the queue.`
      : 'It has no edges to nodes outside the tree.';
    record(
      'join',
      from === undefined
        ? `Put ${node} in the tree. ${added}`
        : `${name} is the lightest edge that reaches a new node, so keep it. ${added}`,
      node,
    );
  }
  const left = graph.nodes.filter((node) => !inTree.has(node));
  record(
    'end',
    left.length
      ? `This tree weighs ${total}. No edge leads to ${words(left)}, so no tree can cover the whole graph.`
      : `Every node is connected. The minimum spanning tree weighs ${total}.`,
  );
  return steps;
};

const kruskal = (graph: Graph): GraphStep[] => {
  if (graph.directed)
    return only('A minimum spanning tree is for undirected graphs, where edges go both ways.');
  const steps: GraphStep[] = [];
  const parent = new Map(graph.nodes.map((node) => [node, node]));
  const find = (node: string): string => {
    let root = node;
    while (parent.get(root) !== root) root = parent.get(root)!;
    return root;
  };
  const edges = graph.edges
    .map((edge, at) => ({ ...edge, at }))
    .sort((a, b) => a.weight - b.weight || a.at - b.at);
  const kept: typeof edges = [];
  let total = 0;
  const show = (list: typeof edges) =>
    list.map(({ from, to, weight }) => `${edgeName(from, to)}: ${weight}`);

  const record = (line: string, text: string, next: number, joined?: (typeof edges)[number]) =>
    steps.push({
      nodes: paint({
        done: kept.flatMap(({ from, to }) => [from, to]),
        special: joined ? [joined.from, joined.to] : [],
      }),
      edges: paint({
        done: kept.map(({ at }) => at),
        active: joined && !kept.includes(joined) ? [joined.at] : [],
      }),
      labels: {},
      lists: [
        { label: 'Edges left, lightest first', values: show(edges.slice(next)) },
        { label: `Edges in the tree (total weight ${total})`, values: show(kept), tone: 'done' },
      ],
      cameFrom: {},
      text,
      line,
    });

  record(
    'sort',
    'Sort the edges from lightest to heaviest. Every node starts in its own group.',
    0,
  );
  edges.forEach((edge, at) => {
    const { from, to, weight } = edge;
    const a = find(from);
    const b = find(to);
    const name = edgeName(from, to);
    if (a === b) {
      record(
        'skip',
        `${name} weighs ${weight}, but ${from} and ${to} are connected already. It would make a cycle, so skip it.`,
        at + 1,
        edge,
      );
      return;
    }
    parent.set(a, b);
    kept.push(edge);
    total += weight;
    record(
      'keep',
      `${name} weighs ${weight} and joins two separate groups, so keep it.`,
      at + 1,
      edge,
    );
  });
  const parts = graph.nodes.length - kept.length;
  record(
    'end',
    parts > 1
      ? `No edges are left. The graph is in ${parts} parts, so this is a minimum spanning forest. It weighs ${total}.`
      : `Every node is connected. The minimum spanning tree weighs ${total}.`,
    edges.length,
  );
  return steps;
};

/** Runs a real graph algorithm and records what it does. */
export function graphSteps(graph: Graph, method: GraphMethod, start: string): GraphStep[] {
  switch (method) {
    case 'bfs':
      return breadthFirst(graph, start);
    case 'dfs':
      return depthFirst(graph, start);
    case 'dfs-stack':
      return depthFirstWithStack(graph, start);
    case 'dijkstra':
      return dijkstra(graph, start);
    case 'topological-sort':
      return topologicalSort(graph);
    case 'components':
      return connectedComponents(graph);
    case 'cycles':
      return findCycle(graph);
    case 'prim':
      return prim(graph, start);
    default:
      return kruskal(graph);
  }
}

/** The route the search found from its start to this node, or an empty list. */
export const routeTo = (target: string, start: string, cameFrom: Record<string, string>) => {
  if (target !== start && !Object.keys(cameFrom).includes(target)) return [];
  const route = [target];
  while (route[0] !== start) route.unshift(cameFrom[route[0]]);
  return route;
};
