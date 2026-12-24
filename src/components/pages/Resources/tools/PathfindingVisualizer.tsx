import * as React from 'react';
import styled from 'styled-components';
import {
  exampleGrid,
  Grid,
  HEAVY,
  makeMaze,
  OPEN,
  scatterMud,
  scatterWalls,
  Search,
  searchGrid,
  SearchMethod,
  searchMethods,
  stepsBetween,
  toOdd,
  WALL,
} from 'utils/shared/gridSearch';
import { Buttons, TableScroll, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { GridBoard } from './GridBoard';
import { pathCode } from './pathCode';
import {
  CodePanel,
  Legend,
  Player,
  PlayerControls,
  Split,
  StepText,
  useLinkedChoice,
} from './Visualizer';

const names: Record<SearchMethod, string> = {
  bfs: 'BFS',
  dfs: 'DFS',
  dijkstra: 'Dijkstra',
  'a-star': 'A*',
  greedy: 'Greedy',
};
const titles: Record<SearchMethod | 'compare', string> = {
  bfs: 'Watch breadth-first search',
  dfs: 'Watch depth-first search',
  dijkstra: 'Watch Dijkstra’s algorithm',
  'a-star': 'Watch A* search',
  greedy: 'Greedy best-first search',
  compare: 'Compare all five',
};

const phone = { rows: 17, cols: 17 };
const desktop = { rows: 19, cols: 45 };
const isWide = '(min-width: 800px)';

const endsFor = ({ rows, cols }: { rows: number; cols: number }) => {
  const row = 2 * Math.floor(rows / 4) + (rows === phone.rows ? 0 : 1);
  const side = rows === phone.rows ? 2 : 6;
  return { start: row * cols + side, end: row * cols + cols - 1 - side };
};

/** Squares a second, for each speed that PlayerControls offers. */
const rates = [5, 25, 90, 400];

/**
 * Like usePlayer, for searches with hundreds of steps: it moves several steps at
 * a time to keep up, and once a search is finished, it stays finished while
 * someone changes the grid.
 */
const useSearchPlayer = (count: number): Player & { play: () => void; reset: () => void } => {
  const last = count - 1;
  const [at, setAt] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(2);
  // The next frame reads these before React has drawn the last change.
  const clock = React.useRef({ position: 0, isRunning: false });
  const index = Math.min(at, last);

  const go = (position: number, isRunning: boolean) => {
    const next = position >= last ? Infinity : Math.max(0, position);
    clock.current = { position: next, isRunning };
    setAt(Math.floor(next));
    setIsPlaying(isRunning);
  };

  React.useEffect(() => {
    if (!isPlaying) return undefined;
    let before = 0;
    let frame = 0;
    const tick = (now: number) => {
      const { position, isRunning } = clock.current;
      if (!isRunning) return;
      // A hidden tab stops the clock, so don't jump ahead when it comes back.
      const elapsed = before ? Math.min(100, now - before) : 0;
      before = now;
      const next = position + (elapsed / 1000) * rates[speed];
      go(next, next < last);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, speed, last]);

  return {
    index,
    count,
    isPlaying,
    speed,
    setSpeed,
    seek: (next) => go(next, false),
    toggle: () => go(!isPlaying && index >= last ? 0 : index, !isPlaying),
    play: () => {
      const isStill = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      go(isStill ? Infinity : 0, !isStill);
    },
    reset: () => go(0, false),
  };
};

// The start, every checked square, then the path, or one step to say there is none.
const stepCount = ({ order, path }: Search) => 1 + order.length + (path.length || 1);

const number = (value: number) => value.toLocaleString('en-US');
const steps = (count: number) => `${number(count)} ${count === 1 ? 'step' : 'steps'}`;

/** What the search is doing at one step, in words. */
const explain = (
  method: SearchMethod,
  { cols }: Grid,
  { order, costs, path, pathCost }: Search,
  end: number,
  at: number,
  best: number,
) => {
  if (!at)
    return `${names[method]} starts at A and knows nothing about the walls until it reaches them.`;
  const done = at > order.length;
  if (done && !path.length)
    return `There is no way through. ${names[method]} checked all ${number(
      order.length,
    )} squares it could reach.`;
  if (done) {
    const result = `${names[method]} checked ${number(order.length)} squares and found a path of ${steps(
      path.length - 1,
    )} that costs ${number(pathCost)}.`;
    return pathCost === best
      ? `${result} No path costs less.`
      : `${result} The cheapest path costs ${number(best)}.`;
  }
  const square = order[at - 1];
  if (square === end) return 'That’s B. Follow the squares back to A to get the path.';
  const cost = costs[square];
  const left = stepsBetween(cols, square, end);
  const place = `row ${Math.floor(square / cols) + 1}, column ${(square % cols) + 1}`;
  const why: Record<SearchMethod, string> = {
    bfs: 'It has waited in the queue the longest.',
    dfs: 'It was added to the stack last.',
    dijkstra: `It costs ${cost} to get here, the least of all the waiting squares.`,
    'a-star': `It costs ${cost} to get here, and B is at least ${left} more. That total, ${
      cost + left
    }, is the lowest waiting.`,
    greedy: `B is at least ${left} away, the closest of all the waiting squares.`,
  };
  return `Check ${place}. ${why[method]}`;
};

const describe = (method: SearchMethod, grid: Grid, search: Search, at: number) => {
  const checked = Math.min(at, search.order.length);
  const isDone = at > search.order.length;
  const result = isDone
    ? search.path.length
      ? ` It found a path of ${steps(search.path.length - 1)}.`
      : ' There is no way from A to B.'
    : '';
  return `${names[method]} on a grid with ${grid.rows} rows and ${grid.cols} columns. ${checked} squares checked.${result}`;
};

const Bar = styled(Buttons)`
  align-items: center;
  margin: 0 0 12px;
  > span {
    min-width: 36px;
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media (max-width: 600px) {
    gap: 8px;
    margin-bottom: 8px;
    && button {
      padding: 8px 10px;
      font-size: 15px;
    }
  }
`;

const Bars = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 32px;
`;

/** Holds the space for the grid, which gets wider once the page knows its size. */
const Frame = styled.div`
  position: relative;
  aspect-ratio: ${phone.cols} / ${phone.rows};
  @media ${isWide} {
    aspect-ratio: ${desktop.cols} / ${desktop.rows};
  }
  .heard {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;

const Hint = styled.p`
  && {
    margin: 10px 0 0;
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media (hover: hover) {
    .finger {
      display: none;
    }
  }
  @media not all and (hover: hover) {
    .mouse {
      display: none;
    }
  }
`;

const Boards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(46%, 300px), 1fr));
  gap: 16px;
  margin-top: 16px;
  h3 {
    margin: 0 0 6px;
    font-size: 15px;
  }
`;

const LongCode = styled.div`
  pre {
    max-height: 590px;
  }
`;

const colors = {
  special: 'Being checked, then the path',
  active: 'Waiting to be checked',
  done: 'Checked',
};

export default function PathfindingVisualizer() {
  const [method, setMethod] = useLinkedChoice([...searchMethods, 'compare'] as const, 'bfs');
  // The server doesn't know how wide the screen is, so it draws the small grid.
  const [grid, setGrid] = React.useState(() => exampleGrid(phone.rows, phone.cols));
  const [{ start, end }, setEnds] = React.useState(() => endsFor(phone));
  const [tool, setTool] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!window.matchMedia?.(isWide).matches) return;
    setGrid(exampleGrid(desktop.rows, desktop.cols));
    setEnds(endsFor(desktop));
  }, []);

  // A and B can stand on a wall while they are dragged past it.
  const open = React.useMemo(() => {
    const cells = [...grid.cells];
    cells[start] = OPEN;
    cells[end] = OPEN;
    return { ...grid, cells };
  }, [grid, start, end]);
  const isComparing = method === 'compare';
  const searches = React.useMemo(
    () =>
      searchMethods
        // Dijkstra always runs, because it knows the lowest cost.
        .filter((item) => isComparing || item === method || item === 'dijkstra')
        .map((item) => ({ method: item, search: searchGrid(open, start, end, item) })),
    [open, start, end, method],
  );
  const best = searches.find((item) => item.method === 'dijkstra')!.search.pathCost;
  const shown = searches.filter((item) => isComparing || item.method === method);
  const player = useSearchPlayer(Math.max(...shown.map(({ search }) => stepCount(search))));
  const { index } = player;

  const choose = (next: SearchMethod | 'compare') => {
    setMethod(next);
    player.play();
  };
  const fill = (make: (rows: number, cols: number) => Grid, needsOdd = false) => {
    const { rows, cols } = grid;
    setGrid(make(rows, cols));
    if (needsOdd) {
      const odd = (square: number) =>
        toOdd(Math.floor(square / cols), rows) * cols + toOdd(square % cols, cols);
      setEnds(
        odd(start) === odd(end)
          ? { start: cols + 1, end: (rows - 1) * cols - 2 }
          : { start: odd(start), end: odd(end) },
      );
    }
    player.reset();
  };
  const board = {
    grid: open,
    start,
    end,
    tool,
    onDraw: (squares: number[], value: number) =>
      setGrid((old) => {
        const cells = [...old.cells];
        for (const square of squares) cells[square] = value;
        return { ...old, cells };
      }),
    onMoveEnd: (which: 'start' | 'end', square: number) =>
      setEnds((old) =>
        square === old.start || square === old.end ? old : { ...old, [which]: square },
      ),
  };

  return (
    <ToolPanel aria-labelledby="pathfinding-title">
      <ChoiceAnchors ids={[...searchMethods, 'compare']} />
      <h2 id="pathfinding-title">{titles[method]}</h2>
      <Bar role="group" aria-label="Search algorithm">
        {searchMethods.map((item) => (
          <button key={item} aria-pressed={item === method} onClick={() => choose(item)}>
            {names[item]}
          </button>
        ))}
        <button aria-pressed={isComparing} onClick={() => choose('compare')}>
          Compare all
        </button>
      </Bar>
      <Bars>
        <Bar role="group" aria-label="Draw on the grid">
          <span>Draw</span>
          {[
            { label: 'Walls', value: WALL },
            { label: 'Mud', value: HEAVY },
            { label: 'Erase', value: OPEN },
          ].map(({ label, value }) => (
            <button
              key={label}
              aria-pressed={tool === value}
              onClick={() => setTool(tool === value ? null : value)}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() =>
              fill((rows, cols) => ({ rows, cols, cells: Array(rows * cols).fill(OPEN) }))
            }
          >
            Clear
          </button>
        </Bar>
        <Bar role="group" aria-label="Fill the grid">
          <span>Fill</span>
          <button onClick={() => fill(makeMaze, true)}>Maze</button>
          <button onClick={() => fill(scatterWalls)}>Rocks</button>
          <button onClick={() => fill(scatterMud)}>Swamp</button>
        </Bar>
      </Bars>
      {isComparing ? (
        <>
          <Boards>
            {shown.map(({ method: item, search }) => {
              const at = Math.min(index, stepCount(search) - 1);
              return (
                <div key={item}>
                  <h3>{names[item]}</h3>
                  <Frame>
                    <GridBoard
                      {...board}
                      isSmall
                      search={search}
                      at={at}
                      label={describe(item, grid, search, at)}
                    />
                  </Frame>
                </div>
              );
            })}
          </Boards>
          <PlayerControls player={player} />
          <TableScroll>
            <table>
              <thead>
                <tr>
                  <th>Search</th>
                  <th>Checked</th>
                  <th>Steps</th>
                  <th>Cost</th>
                  <th>Cheapest?</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ method: item, search }) => {
                  const isDone = index > search.order.length;
                  const hasPath = isDone && search.path.length > 0;
                  return (
                    <tr key={item}>
                      <td>{names[item]}</td>
                      <td>{number(Math.min(index, search.order.length))}</td>
                      <td>{hasPath ? number(search.path.length - 1) : isDone ? 'No way' : '…'}</td>
                      <td>{hasPath ? number(search.pathCost) : '–'}</td>
                      <td>{hasPath ? (search.pathCost === best ? 'Yes' : 'No') : '–'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableScroll>
          <Legend items={colors} />
        </>
      ) : (
        <>
          <Frame>
            <GridBoard
              {...board}
              search={shown[0].search}
              at={index}
              label={describe(method, grid, shown[0].search, index)}
              helpId="grid-help"
            />
          </Frame>
          <Hint id="grid-help">
            <span className="finger">
              {tool === null
                ? 'Drag A and B to move them. Pick Walls or Mud to draw with your finger.'
                : 'Your finger draws on the grid now. Tap the tool again to scroll past it.'}
            </span>
            <span className="mouse">
              Drag A and B to move them, and draw walls anywhere else. With a keyboard, use the
              arrow keys to move, Space to draw, and A or B to place an end.
            </span>
          </Hint>
          <PlayerControls player={player} />
          <Split>
            <div>
              <StepText player={player}>
                {explain(method, grid, shown[0].search, end, index, best)}
              </StepText>
              <p>
                Squares checked: {number(Math.min(index, shown[0].search.order.length))}. Mud costs{' '}
                {HEAVY} to step on, and every other square costs 1.
              </p>
              <Legend items={colors} />
            </div>
            <LongCode>
              <CodePanel
                code={pathCode[method]}
                line={
                  !index
                    ? 'start'
                    : index > shown[0].search.order.length
                      ? 'end'
                      : shown[0].search.order[index - 1] === end
                        ? 'found'
                        : 'take'
                }
              />
            </LongCode>
          </Split>
        </>
      )}
    </ToolPanel>
  );
}
