import { Edge, Graph } from './graphInput';

export interface Point {
  x: number;
  y: number;
}
export type Positions = Record<string, Point>;

/** The drawing's own units. Phones show it a little smaller, large screens a little bigger. */
export const board = { width: 400, height: 320 };
/** Nodes get smaller when there are more of them. */
export const nodeRadius = (count: number) => (count > 22 ? 13 : count > 14 ? 15 : 18);
/** Long names get a wider node. */
export const nodeHalfWidth = (name: string, radius: number) =>
  Math.max(radius, name.length * 4.9 + radius - 11);

// Leaves room for the number under a node.
const margin = { top: 24, bottom: 38 };

/** Steps between every two nodes, ignoring the direction of the edges. */
const distances = ({ nodes, edges }: Graph): number[][] => {
  const at = new Map(nodes.map((node, i) => [node, i]));
  const near: number[][] = nodes.map(() => []);
  for (const { from, to } of edges) {
    near[at.get(from)!].push(at.get(to)!);
    near[at.get(to)!].push(at.get(from)!);
  }
  return nodes.map((_, start) => {
    const found = Array<number>(nodes.length).fill(Infinity);
    found[start] = 0;
    const queue = [start];
    for (let next = 0; next < queue.length; next++)
      for (const other of near[queue[next]])
        if (found[other] === Infinity) {
          found[other] = found[queue[next]] + 1;
          queue.push(other);
        }
    return found;
  });
};

/**
 * Moves every node to where its distance on the page best matches its distance
 * in the graph ("stress majorization"). `fixedY` keeps the rows of a layered drawing.
 */
const relax = (points: Point[], wanted: number[][], fixedY = false): Point[] => {
  const placed = points.map((point) => ({ ...point }));
  for (let round = 0; round < 120; round++)
    placed.forEach((point, i) => {
      let x = 0;
      let y = 0;
      let total = 0;
      placed.forEach((other, j) => {
        if (i === j) return;
        const weight = 1 / wanted[i][j] ** 2;
        const apart = Math.sqrt((point.x - other.x) ** 2 + (point.y - other.y) ** 2) || 0.01;
        x += weight * (other.x + (wanted[i][j] * (point.x - other.x)) / apart);
        y += weight * (other.y + (wanted[i][j] * (point.y - other.y)) / apart);
        total += weight;
      });
      if (!total) return;
      point.x = x / total;
      if (!fixedY) point.y = y / total;
    });
  return placed;
};

/** Stretches a drawing to fill the board. */
const fit = (points: Point[], nodes: string[]): Point[] => {
  const radius = nodeRadius(nodes.length);
  const side = Math.max(...nodes.map((node) => nodeHalfWidth(node, radius))) + 6;
  const across = (values: number[], from: number, to: number) => {
    const low = Math.min(...values);
    const range = Math.max(...values) - low;
    return (value: number) =>
      Math.round(range < 0.05 ? (from + to) / 2 : from + ((value - low) / range) * (to - from));
  };
  const x = across(
    points.map((point) => point.x),
    side,
    board.width - side,
  );
  const y = across(
    points.map((point) => point.y),
    margin.top,
    board.height - margin.bottom,
  );
  return points.map((point) => ({ x: x(point.x), y: y(point.y) }));
};

const side = (a: Point, b: Point, c: Point) =>
  Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));

const distanceToLine = (point: Point, a: Point, b: Point) => {
  const length = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const along = length
    ? ((point.x - a.x) * (b.x - a.x) + (point.y - a.y) * (b.y - a.y)) / length
    : 0;
  const t = Math.max(0, Math.min(1, along));
  return Math.sqrt((point.x - a.x - t * (b.x - a.x)) ** 2 + (point.y - a.y - t * (b.y - a.y)) ** 2);
};

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** How hard a drawing is to read. Lower is better. */
const clutter = (points: Point[], { nodes, edges }: Graph): number => {
  const at = new Map(nodes.map((node, i) => [node, i]));
  const radius = nodeRadius(nodes.length);
  const lines = edges
    .filter(({ from, to }) => from !== to)
    .map(({ from, to }) => [at.get(from)!, at.get(to)!]);
  let score = 0;
  lines.forEach(([a, b], i) => {
    for (const [c, d] of lines.slice(i + 1)) {
      if (a === c || a === d || b === c || b === d) continue;
      const crosses =
        side(points[a], points[b], points[c]) !== side(points[a], points[b], points[d]) &&
        side(points[c], points[d], points[a]) !== side(points[c], points[d], points[b]);
      if (crosses) score += 1;
    }
    points.forEach((point, node) => {
      if (node === a || node === b) return;
      const gap = distanceToLine(point, points[a], points[b]);
      if (gap < radius + 5) score += 4;
    });
  });
  let closest = 200;
  points.forEach((point, i) =>
    points.slice(i + 1).forEach((other, offset) => {
      const wide = nodeHalfWidth(nodes[i], radius) + nodeHalfWidth(nodes[i + 1 + offset], radius);
      const x = Math.abs(point.x - other.x) - wide + 2 * radius;
      const apart = Math.max(x, Math.abs(point.y - other.y));
      if (apart < 2 * radius + 5) score += 6;
      closest = Math.min(closest, apart);
    }),
  );
  return score - closest / 100;
};

/** The row of each node when every arrow can point down, or null when there's a cycle. */
const rowsOf = ({ nodes, edges }: Graph): number[] | null => {
  const rows = new Map(nodes.map((node) => [node, 0]));
  for (let round = 0; round <= nodes.length; round++) {
    let moved = false;
    for (const { from, to } of edges)
      if (rows.get(to)! <= rows.get(from)!) {
        rows.set(to, rows.get(from)! + 1);
        moved = true;
      }
    if (!moved) return nodes.map((node) => rows.get(node)!);
  }
  return null;
};

/** A tree with its root on top and every parent centered above its children. */
const treePoints = ({ nodes, edges, directed }: Graph): Point[] | null => {
  if (edges.length !== nodes.length - 1 || edges.some(({ from, to }) => from === to)) return null;
  const near = new Map(nodes.map((node) => [node, [] as string[]]));
  const pointedAt = new Set(directed ? edges.map(({ to }) => to) : []);
  // A node with two arrows into it has two parents.
  if (directed && pointedAt.size < edges.length) return null;
  for (const { from, to } of edges) {
    near.get(from)!.push(to);
    near.get(to)!.push(from);
  }
  const placed = new Map<string, Point>();
  let column = 0;
  const place = (node: string, row: number): number => {
    placed.set(node, { x: 0, y: row });
    const columns = near
      .get(node)!
      .filter((child) => !placed.has(child))
      .map((child) => place(child, row + 1));
    const x = columns.length ? (columns[0] + columns[columns.length - 1]) / 2 : column++;
    placed.get(node)!.x = x;
    return x;
  };
  place(nodes.find((node) => !pointedAt.has(node)) || nodes[0], 0);
  return placed.size === nodes.length ? nodes.map((node) => placed.get(node)!) : null;
};

/**
 * Finds a readable place for every node. It draws the graph a few ways and keeps
 * the one with the fewest crossed lines. The same graph always gets the same drawing.
 */
export function layoutGraph(graph: Graph): Positions {
  const { nodes } = graph;
  const steps = distances(graph);
  const longest = Math.max(1, ...steps.flat().filter(Number.isFinite));
  // Separate parts of the graph should sit apart, but not far apart.
  const wanted = steps.map((row) =>
    row.map((value) => (Number.isFinite(value) ? value : longest / 2 + 1)),
  );

  const drawings: { points: Point[]; bonus: number; canFlip?: boolean }[] = [];
  const tree = treePoints(graph);
  if (tree) drawings.push({ points: tree, bonus: 10 });

  const circles = [1, 3, 5, 7].map((stride) =>
    nodes.map((_, at) => {
      const angle = (2 * Math.PI * ((at * stride) % nodes.length)) / nodes.length;
      // The small extra keeps two nodes from starting on the same spot.
      return { x: Math.cos(angle) + at * 0.01, y: Math.sin(angle) };
    }),
  );
  const rows = graph.directed && graph.edges.length ? rowsOf(graph) : null;
  for (const circle of circles) {
    if (rows) {
      const start = circle.map(({ x }, at) => ({ x: 2 * x, y: rows[at] }));
      const points = relax(start, wanted, true);
      // Bending the columns keeps an arrow that skips a row away from the nodes in that row.
      for (const bend of [0, 0.1, 0.2, 0.35])
        drawings.push({
          points: points.map(({ x, y }) => ({ x: x + bend * y * y, y })),
          bonus: 4,
        });
    }
    const points = relax(circle, wanted);
    for (let turn = 0; turn < 12; turn++) {
      const cos = Math.cos((turn * Math.PI) / 12);
      const sin = Math.sin((turn * Math.PI) / 12);
      drawings.push({
        points: points.map(({ x, y }) => ({ x: x * cos - y * sin, y: x * sin + y * cos })),
        bonus: 0,
        canFlip: true,
      });
    }
  }

  let best = fit(drawings[0].points, nodes);
  let lowest = Infinity;
  for (const { points, bonus, canFlip } of drawings) {
    // A search usually starts at the first node, so keep it at the top, on the left.
    const flipX = canFlip && points[0].x > average(points.map(({ x }) => x)) ? -1 : 1;
    const flipY = canFlip && points[0].y > average(points.map(({ y }) => y)) ? -1 : 1;
    const fitted = fit(
      points.map(({ x, y }) => ({ x: x * flipX, y: y * flipY })),
      nodes,
    );
    const score = clutter(fitted, graph) - bonus;
    if (score < lowest - 1e-6) {
      best = fitted;
      lowest = score;
    }
  }
  return Object.fromEntries(nodes.map((node, at) => [node, best[at]]));
}

/** The emptiest spot on the board, for a node that someone adds to a drawing they arranged. */
export const emptySpot = (placed: Positions, edges: Edge[]): Point => {
  const taken = Object.values(placed);
  for (const { from, to } of edges)
    if (placed[from] && placed[to])
      taken.push({
        x: (placed[from].x + placed[to].x) / 2,
        y: (placed[from].y + placed[to].y) / 2,
      });
  let best = { x: board.width / 2, y: board.height / 2 };
  let widest = -1;
  for (let y = margin.top; y <= board.height - margin.bottom; y += 12)
    for (let x = margin.top; x <= board.width - margin.top; x += 12) {
      const gap = Math.min(
        // The edges of the board count a little, so the first spots aren't all corners.
        2.5 * Math.min(x, board.width - x, y, board.height - y),
        ...taken.map((point) => (point.x - x) ** 2 + (point.y - y) ** 2).map(Math.sqrt),
      );
      if (gap > widest) {
        widest = gap;
        best = { x, y };
      }
    }
  return best;
};
