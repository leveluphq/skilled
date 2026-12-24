export const searchMethods = ['bfs', 'dfs', 'dijkstra', 'a-star', 'greedy'] as const;
export type SearchMethod = (typeof searchMethods)[number];

export const WALL = 0;
export const OPEN = 1;
export const HEAVY = 5;

/** Squares are numbered row by row, from the top left. */
export interface Grid {
  rows: number;
  cols: number;
  /** What it costs to step onto each square, or WALL. */
  cells: number[];
}

/** Everything a search did, so any moment of it can be drawn. */
export interface Search {
  /** The squares in the order they were checked. */
  order: number[];
  /** For each square, the step that checked it. */
  checkedAt: number[];
  /** For each square, the step that put it in the queue. */
  addedAt: number[];
  /** What the way to each square costs, when it is checked. */
  costs: number[];
  /** From the start to the end, or empty when there is no way. */
  path: number[];
  /** What the path costs. The start is free. */
  pathCost: number;
}

export const neighborsOf = ({ rows, cols, cells }: Grid, square: number): number[] => {
  const row = Math.floor(square / cols);
  const col = square % cols;
  const near: number[] = [];
  if (row > 0) near.push(square - cols);
  if (col < cols - 1) near.push(square + 1);
  if (row < rows - 1) near.push(square + cols);
  if (col > 0) near.push(square - 1);
  return near.filter((other) => cells[other] !== WALL);
};

/** Steps between two squares when nothing is in the way. */
export const stepsBetween = (cols: number, a: number, b: number) =>
  Math.abs(Math.floor(a / cols) - Math.floor(b / cols)) + Math.abs((a % cols) - (b % cols));

interface Waiting {
  square: number;
  from: number;
  cost: number;
  /** Compared first to last. The lowest goes next. */
  rank: number[];
}

const isBefore = (a: number[], b: number[]) => {
  const at = a.findIndex((value, i) => value !== b[i]);
  return at >= 0 && a[at] < b[at];
};

/** Runs a real search over the grid and records when it reached every square. */
export function searchGrid(grid: Grid, start: number, end: number, method: SearchMethod): Search {
  const { cols, cells } = grid;
  const order: number[] = [];
  const checkedAt = cells.map(() => Infinity);
  const addedAt = cells.map(() => Infinity);
  const costs = cells.map(() => Infinity);
  const cameFrom = cells.map(() => -1);
  const waiting: Waiting[] = [];
  let added = 0;

  const rankOf = (square: number, cost: number): number[] => {
    const left = stepsBetween(cols, square, end);
    if (method === 'dijkstra') return [cost, added];
    if (method === 'a-star') return [cost + left, left, square];
    return [left, square];
  };
  const add = (square: number, from: number, cost: number) => {
    waiting.push({ square, from, cost, rank: rankOf(square, cost) });
    added++;
    addedAt[square] = Math.min(addedAt[square], order.length);
  };
  const takeNext = (): Waiting => {
    if (method === 'bfs') return waiting.shift()!;
    if (method === 'dfs') return waiting.pop()!;
    let best = 0;
    for (let at = 1; at < waiting.length; at++)
      if (isBefore(waiting[at].rank, waiting[best].rank)) best = at;
    return waiting.splice(best, 1)[0];
  };

  costs[start] = 0;
  add(start, -1, 0);
  while (waiting.length) {
    const { square, from, cost } = takeNext();
    // DFS, Dijkstra and A* can add a square twice. Only the first time out counts.
    if (checkedAt[square] !== Infinity) continue;
    order.push(square);
    checkedAt[square] = order.length;
    if (method === 'dfs') {
      cameFrom[square] = from;
      costs[square] = cost;
    }
    if (square === end) break;
    for (const next of neighborsOf(grid, square)) {
      const nextCost = costs[square] + cells[next];
      const isBetter =
        method === 'dfs'
          ? checkedAt[next] === Infinity
          : method === 'dijkstra' || method === 'a-star'
            ? nextCost < costs[next]
            : costs[next] === Infinity;
      if (!isBetter) continue;
      if (method !== 'dfs') {
        costs[next] = nextCost;
        cameFrom[next] = square;
      }
      add(next, square, nextCost);
    }
  }

  const path: number[] = [];
  if (checkedAt[end] !== Infinity)
    for (let square = end; square !== -1; square = cameFrom[square]) path.unshift(square);
  return { order, checkedAt, addedAt, costs, path, pathCost: path.length ? costs[end] : 0 };
}

/** Mazes need walls on even rows and columns, so the ends must be on odd ones. */
export const toOdd = (value: number, size: number) =>
  value % 2 ? value : Math.min(value + 1, size - 2);

/** Digs a maze, then opens a few more walls so that there is more than one way through. */
export const makeMaze = (rows: number, cols: number, random: () => number = Math.random): Grid => {
  const cells = Array<number>(rows * cols).fill(WALL);
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  const path = [cols + 1];
  cells[cols + 1] = OPEN;
  while (path.length) {
    const square = path[path.length - 1];
    const row = Math.floor(square / cols);
    const col = square % cols;
    const ways = [
      row > 2 && -cols,
      col < cols - 3 && 1,
      row < rows - 3 && cols,
      col > 2 && -1,
    ].filter((way): way is number => way !== false && cells[square + 2 * way] === WALL);
    if (!ways.length) {
      path.pop();
      continue;
    }
    const way = pick(ways);
    cells[square + way] = OPEN;
    cells[square + 2 * way] = OPEN;
    path.push(square + 2 * way);
  }
  for (let row = 1; row < rows - 1; row++)
    for (let col = 1; col < cols - 1; col++) {
      const isBetweenRooms = row % 2 !== col % 2;
      if (isBetweenRooms && random() < 0.08) cells[row * cols + col] = OPEN;
    }
  return { rows, cols, cells };
};

export const scatterWalls = (
  rows: number,
  cols: number,
  random: () => number = Math.random,
): Grid => ({
  rows,
  cols,
  cells: Array.from({ length: rows * cols }, () => (random() < 0.28 ? WALL : OPEN)),
});

/** Round patches of heavy squares, with a few walls between them. */
export const scatterMud = (
  rows: number,
  cols: number,
  random: () => number = Math.random,
): Grid => {
  const cells: number[] = Array.from({ length: rows * cols }, () =>
    random() < 0.06 ? WALL : OPEN,
  );
  for (let patch = 0; patch < (rows * cols) / 45; patch++) {
    const y = random() * rows;
    const x = random() * cols;
    const size = 1.5 + random() * 2;
    cells.forEach((cell, square) => {
      const isInside =
        (Math.floor(square / cols) - y) ** 2 + ((square % cols) - x) ** 2 < size ** 2;
      if (isInside && cell !== WALL) cells[square] = HEAVY;
    });
  }
  return { rows, cols, cells };
};

/** The squares on the line between two squares, so a fast stroke leaves no gaps. */
export const lineBetween = (cols: number, a: number, b: number): number[] => {
  const [rowA, colA] = [Math.floor(a / cols), a % cols];
  const [rowB, colB] = [Math.floor(b / cols), b % cols];
  const count = Math.max(Math.abs(rowB - rowA), Math.abs(colB - colA));
  return Array.from({ length: count + 1 }, (_, at) => {
    const t = count ? at / count : 0;
    return Math.round(rowA + t * (rowB - rowA)) * cols + Math.round(colA + t * (colB - colA));
  });
};

/**
 * The grid the tool opens on. The way around the top of the wall is shorter but
 * muddy, so searches that count cost go around the bottom.
 */
export const exampleGrid = (rows: number, cols: number): Grid => {
  const left = Math.round(cols * 0.38);
  const right = Math.round(cols * 0.62);
  const top = 4;
  const bottom = rows - 4;
  const cells = Array.from({ length: rows * cols }, (_, square) => {
    const row = Math.floor(square / cols);
    const col = square % cols;
    if (col < left || col > right) return OPEN;
    const isWall = (col === right && row >= top && row <= bottom) || row === top || row === bottom;
    if (isWall) return WALL;
    return row > 0 && row < top ? HEAVY : OPEN;
  });
  return { rows, cols, cells };
};
