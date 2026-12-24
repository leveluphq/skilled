import { execFileSync } from 'child_process';
import { pathCode } from 'components/pages/Resources/tools/pathCode';
import {
  Grid,
  HEAVY,
  lineBetween,
  makeMaze,
  neighborsOf,
  OPEN,
  scatterMud,
  scatterWalls,
  searchGrid,
  searchMethods,
  WALL,
} from '../gridSearch';

const randomFrom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const draw = (...lines: string[]) => {
  const text = lines.join('');
  return {
    grid: {
      rows: lines.length,
      cols: lines[0].length,
      cells: Array.from(text, (mark) => ({ '#': WALL, '5': HEAVY })[mark] ?? OPEN),
    },
    start: text.indexOf('A'),
    end: text.indexOf('B'),
  };
};
const boards = [
  draw('AB'),
  draw('A.B'),
  draw('A#B'),
  draw('A...', '.##.', '...B'),
  // The short way is heavy, and the long way is light.
  draw('A555B', '.###.', '.....'),
  draw('..A..#.', '.##.#..', '...55.B', '.#...#.'),
  ...Array.from({ length: 24 }, (_, at) => {
    const make = [makeMaze, scatterWalls, scatterMud][at % 3];
    const grid = make(11, 13, randomFrom(at + 1));
    const [start, end] = [14, 9 * 13 + 11];
    grid.cells[start] = OPEN;
    grid.cells[end] = OPEN;
    return { grid, start, end };
  }),
];

/** The cheapest cost to every square, by trying to improve all of them again and again. */
const cheapest = (grid: Grid, start: number, costOf = (square: number) => grid.cells[square]) => {
  const cost = grid.cells.map((_, square) => (square === start ? 0 : Infinity));
  for (let moved = true; moved;) {
    moved = false;
    cost.forEach((soFar, square) => {
      if (soFar === Infinity) return;
      for (const next of neighborsOf(grid, square))
        if (soFar + costOf(next) < cost[next]) {
          cost[next] = soFar + costOf(next);
          moved = true;
        }
    });
  }
  return cost;
};

it.each(searchMethods)('%s finds a real path when there is one', (method) => {
  for (const { grid, start, end } of boards) {
    const search = searchGrid(grid, start, end, method);
    const { path, pathCost, order, checkedAt, addedAt } = search;
    expect(path.length > 0).toBe(cheapest(grid, start)[end] < Infinity);
    if (path.length) {
      expect(path[0]).toBe(start);
      expect(path[path.length - 1]).toBe(end);
      expect(order[order.length - 1]).toBe(end);
      path.slice(1).forEach((square, at) => {
        expect(neighborsOf(grid, path[at])).toContain(square);
      });
      expect(pathCost).toBe(path.slice(1).reduce((sum, square) => sum + grid.cells[square], 0));
    }
    expect(new Set(order).size).toBe(order.length);
    for (const square of order) expect(addedAt[square]).toBeLessThan(checkedAt[square]);
  }
});

it('finds the fewest steps with BFS, and the lowest cost with Dijkstra and A*', () => {
  for (const { grid, start, end } of boards) {
    const run = (method: (typeof searchMethods)[number]) => searchGrid(grid, start, end, method);
    const cost = cheapest(grid, start)[end];
    if (cost === Infinity) continue;
    expect(run('bfs').path).toHaveLength(cheapest(grid, start, () => 1)[end] + 1);
    expect(run('dijkstra').pathCost).toBe(cost);
    expect(run('a-star').pathCost).toBe(cost);
    expect(run('a-star').order.length).toBeLessThanOrEqual(run('dijkstra').order.length);
  }
});

it('checks the same squares with BFS and Dijkstra when no square is heavy', () => {
  for (const { grid, start, end } of boards)
    if (!grid.cells.includes(HEAVY))
      expect(searchGrid(grid, start, end, 'dijkstra').order).toEqual(
        searchGrid(grid, start, end, 'bfs').order,
      );
});

it('goes around heavy squares only when the search counts cost', () => {
  const { grid, start, end } = boards[4];
  expect(searchGrid(grid, start, end, 'bfs')).toMatchObject({
    path: [0, 1, 2, 3, 4],
    pathCost: 16,
  });
  expect(searchGrid(grid, start, end, 'a-star').pathCost).toBe(8);
});

it('makes mazes where every open square can be reached', () => {
  for (let seed = 1; seed < 20; seed++) {
    const maze = makeMaze(17, 21, randomFrom(seed));
    const cost = cheapest(maze, 22);
    maze.cells.forEach((cell, square) => {
      if (cell !== WALL) expect(cost[square]).toBeLessThan(Infinity);
    });
  }
});

it('fills the gaps in a fast stroke', () => {
  expect(lineBetween(10, 0, 3)).toEqual([0, 1, 2, 3]);
  expect(lineBetween(10, 33, 0)).toEqual([33, 22, 11, 0]);
  expect(lineBetween(10, 5, 5)).toEqual([5]);
});

describe.each(searchMethods)('%s code', (method) => {
  const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
  const rowsOf = ({ rows, cols, cells }: Grid) =>
    Array.from({ length: rows }, (_, row) => cells.slice(row * cols, (row + 1) * cols));

  it('has the lines the drawing highlights', () => {
    for (const code of Object.values(pathCode[method]))
      for (const line of ['start', 'take', 'found', 'end'])
        expect(code).toMatch(new RegExp(`#@${line}$`, 'm'));
  });

  it('finds the path the drawing shows', () => {
    const { python, javascript } = pathCode[method];
    const answers = boards.map(({ grid, start, end }) => searchGrid(grid, start, end, method).path);
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    expect(boards.map(({ grid, start, end }) => run(rowsOf(grid), start, end))).toEqual(answers);

    const py = plain(python);
    const output = execFileSync('python3', [
      '-c',
      `${py}\nimport json, sys\nprint(json.dumps([${
        /def (\w+)/.exec(py)![1]
      }(g, tuple(s), tuple(e)) for g, s, e in json.loads(sys.argv[1])]))`,
      JSON.stringify(
        boards.map(({ grid, start, end }) => [
          rowsOf(grid),
          ...[start, end].map((square) => [Math.floor(square / grid.cols), square % grid.cols]),
        ]),
      ),
    ]);
    const paths = JSON.parse(String(output)).map((path: [number, number][], at: number) =>
      path.map(([row, col]) => row * boards[at].grid.cols + col),
    );
    expect(paths).toEqual(answers);
  });
});
