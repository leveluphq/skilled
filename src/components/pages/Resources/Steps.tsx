import * as React from 'react';
import styled, { css } from 'styled-components';
import { Buttons } from './styles';

type Cell = string | number | null;
type Spot = [number, number];

interface Row {
  cells: Cell[];
  label?: string;
  /** Show each cell's position under it. */
  indexes?: boolean;
  /** Names that point at a cell, such as { left: 0, right: 4 }. */
  pointers?: Record<string, number>;
  on?: number[];
  done?: number[];
  off?: number[];
}
interface Grid {
  /** One string per row splits into characters; use arrays for longer values. */
  cells: (string | Cell[])[];
  on?: Spot[];
  done?: Spot[];
  off?: Spot[];
}
interface List {
  /** The nodes in the order they are drawn, joined by arrows. */
  nodes: Cell[];
  /** The direction of the link after each node: 'next', 'prev' or 'none'. All 'next' by default. */
  links?: ('next' | 'prev' | 'none')[];
  pointers?: Record<string, number>;
  on?: number[];
  done?: number[];
  off?: number[];
}
interface Tree {
  /** Level order, with null where a child is missing: [4, 2, 6, null, 3]. */
  nodes: Cell[];
  /** Positions in `nodes`. */
  on?: number[];
  done?: number[];
  off?: number[];
  /** A short note under a node, such as { 0: 'low 1, high 9' }. */
  notes?: Record<number, string>;
}
interface Graph {
  /** Each node's place on a 100 by 60 board. */
  nodes: Record<string, Spot>;
  edges: [string, string][];
  directed?: boolean;
  on?: string[];
  done?: string[];
  off?: string[];
}
export interface Frame {
  text: string;
  rows?: Row[];
  grid?: Grid;
  list?: List;
  tree?: Tree;
  graph?: Graph;
  /** Variables worth watching, such as { count: 2, stack: '( [' }. */
  values?: Record<string, string | number>;
}

type State = 'on' | 'done' | 'off' | undefined;
const stateOf = (
  key: number | string,
  { on, done, off }: { on?: unknown[]; done?: unknown[]; off?: unknown[] },
): State =>
  on?.includes(key) ? 'on' : done?.includes(key) ? 'done' : off?.includes(key) ? 'off' : undefined;
const spots = (list?: Spot[]) => list?.map((spot) => spot.join());

const Figure = styled.figure`
  && {
    margin: 28px 0 32px;
  }
  padding: 22px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.backgroundSecondary};
  line-height: 1.4;
  && figcaption {
    margin: 0 0 6px;
    font-size: 17px;
    font-weight: 700;
    color: ${({ theme }) => theme.color.textPrimary};
  }
  && ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  && li {
    margin: 0;
  }
  li + li {
    margin-top: 28px;
  }
  li > p {
    margin: 14px 0 0;
    font-size: 16px;
    line-height: 1.7;
  }
  [data-count] {
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  button {
    min-height: 44px;
    padding: 8px 18px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 6px;
    background: ${({ theme }) => theme.color.backgroundPrimary};
    color: ${({ theme }) => theme.color.textPrimary};
    font: inherit;
    font-size: 15px;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.color.brand};
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  @media (max-width: 480px) {
    padding: 16px;
  }
`;
const Drawing = styled.div`
  padding: 14px 0 2px;
  overflow-x: auto;
  svg {
    display: block;
    width: 100%;
    max-width: 560px;
    height: auto;
  }
`;
const Line = styled.div`
  display: flex;
  align-items: flex-start;
  margin: 4px 0 10px;
  > strong {
    flex: 0 0 auto;
    min-width: 64px;
    padding: 11px 12px 0 0;
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media (max-width: 480px) {
    display: block;
    > strong {
      display: block;
      padding: 0 0 4px;
    }
  }
`;
/** Side by side, and smaller on a phone when there are many. */
const Cells = styled.div<{ $many: boolean }>`
  display: flex;
  align-items: flex-start;
  ${({ $many }) =>
    $many &&
    css`
      @media (max-width: 480px) {
        > span {
          margin-right: 2px;
        }
        > span > span {
          min-width: 28px;
          height: 34px;
          padding: 0 4px;
          font-size: 13px;
        }
        small[data-pointer] {
          font-size: 11px;
        }
      }
    `}
`;
const Column = styled.span`
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 3px 0 0;
  small {
    margin-top: 3px;
    font-size: 11px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  small[data-pointer] {
    font-size: 12px;
    line-height: 1.25;
    text-align: center;
    white-space: pre;
    font-weight: 700;
    color: ${({ theme }) => theme.color.brand};
  }
`;
const Box = styled.span<{ $state: State; $round?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 40px;
  padding: 0 7px;
  border: 1px solid
    ${({ theme, $state }) => ($state === 'on' ? theme.color.brand : theme.color.border)};
  border-radius: ${({ $round }) => ($round ? '20px' : '5px')};
  font-family: Menlo, Consolas, monospace;
  font-size: 15px;
  background: ${({ theme, $state }) =>
    $state === 'on'
      ? theme.color.brand
      : $state === 'done'
        ? '#1f5a3a'
        : theme.color.backgroundPrimary};
  color: ${({ theme, $state }) =>
    $state === 'on' ? '#17191b' : $state === 'done' ? '#ffffff' : theme.color.textPrimary};
  opacity: ${({ $state }) => ($state === 'off' ? 0.4 : 1)};
`;
const Arrow = styled.span`
  flex: 0 0 auto;
  padding: 9px 5px 0 2px;
  color: ${({ theme }) => theme.color.textSecondary};
  @media (max-width: 480px) {
    padding: 9px 0 0;
  }
`;
const Values = styled.p`
  && {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 22px;
    margin: 12px 0 0;
    font-size: 15px;
  }
  code {
    background: none !important;
    padding: 0 !important;
  }
`;
const Node = styled.g<{ $state: State }>`
  opacity: ${({ $state }) => ($state === 'off' ? 0.4 : 1)};
  circle {
    fill: ${({ theme, $state }) =>
      $state === 'on'
        ? theme.color.brand
        : $state === 'done'
          ? '#1f5a3a'
          : theme.color.backgroundPrimary};
    stroke: ${({ theme, $state }) => ($state === 'on' ? theme.color.brand : theme.color.textLight)};
    stroke-width: 1.5;
  }
  text {
    fill: ${({ theme, $state }) =>
      $state === 'on' ? '#17191b' : $state === 'done' ? '#ffffff' : theme.color.textPrimary};
    font-family: Menlo, Consolas, monospace;
    font-size: 15px;
    text-anchor: middle;
    dominant-baseline: central;
  }
  text[data-note] {
    fill: ${({ theme }) => theme.color.textSecondary};
    font-size: 11px;
  }
`;
const Edges = styled.g`
  stroke: ${({ theme }) => theme.color.textLight};
  stroke-width: 1.5;
  fill: none;
`;

const show = (cell: Cell) => (cell === null ? '' : String(cell) === '' ? '\u00a0' : String(cell));

/** The names pointing at each position, one on each line, so two pointers can share a cell. */
const pointerNames = (pointers: Record<string, number> = {}, index: number) =>
  Object.keys(pointers)
    .filter((name) => pointers[name] === index)
    .join('\n');

/** Long text, such as the entries of a map, goes onto another line when it has to. */
const isWide = ({ cells, indexes, pointers }: Row) =>
  !indexes && !pointers && cells.some((cell) => String(cell).length > 4);

/** `labelWidth` is the longest label's length, so the cells of every row start at the same place. */
const RowDrawing = ({ row, labelWidth }: { row: Row; labelWidth: number }) => (
  <Line>
    {labelWidth > 0 && <strong style={{ width: `${labelWidth + 2}ch` }}>{row.label}</strong>}
    <Cells $many={row.cells.length > 6} style={isWide(row) ? { flexWrap: 'wrap', rowGap: 3 } : {}}>
      {row.cells.map((cell, index) => (
        <Column key={index}>
          <Box $state={stateOf(index, row)}>{show(cell)}</Box>
          {row.indexes && <small>{index}</small>}
          {row.pointers && (
            <small data-pointer>{pointerNames(row.pointers, index) || '\u00a0'}</small>
          )}
        </Column>
      ))}
    </Cells>
  </Line>
);

const GridDrawing = ({ grid }: { grid: Grid }) => (
  <>
    {grid.cells.map((row, r) => (
      <Cells key={r} $many={row.length > 6} style={{ marginBottom: 3 }}>
        {(typeof row === 'string' ? row.split('') : row).map((cell, c) => (
          <Column key={c}>
            <Box
              $state={stateOf([r, c].join(), {
                on: spots(grid.on),
                done: spots(grid.done),
                off: spots(grid.off),
              })}
            >
              {show(cell)}
            </Box>
          </Column>
        ))}
      </Cells>
    ))}
  </>
);

const arrows = { next: '→', prev: '←', none: '\u00a0' };
const ListDrawing = ({ list }: { list: List }) => (
  <Line>
    <Cells $many={list.nodes.length > 5}>
      {list.nodes.map((node, index) => (
        <React.Fragment key={index}>
          <Column>
            <Box $round $state={stateOf(index, list)}>
              {show(node)}
            </Box>
            {list.pointers && (
              <small data-pointer>{pointerNames(list.pointers, index) || '\u00a0'}</small>
            )}
          </Column>
          {index + 1 < list.nodes.length && <Arrow>{arrows[list.links?.[index] || 'next']}</Arrow>}
        </React.Fragment>
      ))}
    </Cells>
  </Line>
);

const TreeDrawing = ({ tree }: { tree: Tree }) => {
  const depth = Math.floor(Math.log2(tree.nodes.length)) + 1;
  const width = Math.max(260, 2 ** (depth - 1) * 66);
  const place = (index: number): Spot => {
    const level = Math.floor(Math.log2(index + 1));
    const across = index + 1 - 2 ** level;
    return [((across + 0.5) * width) / 2 ** level, 26 + level * 72];
  };
  return (
    <svg viewBox={`0 0 ${width} ${depth * 72 - 6}`} style={{ maxWidth: Math.max(width, 320) }}>
      <Edges>
        {tree.nodes.map((node, index) => {
          if (node === null || !index) return null;
          const [x1, y1] = place(Math.floor((index - 1) / 2));
          const [x2, y2] = place(index);
          return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </Edges>
      {tree.nodes.map((node, index) => {
        if (node === null) return null;
        const [x, y] = place(index);
        return (
          <Node key={index} $state={stateOf(index, tree)}>
            <circle cx={x} cy={y} r={20} />
            <text x={x} y={y}>
              {show(node)}
            </text>
            {tree.notes?.[index] && (
              <text data-note x={x} y={y + 31}>
                {tree.notes[index]}
              </text>
            )}
          </Node>
        );
      })}
    </svg>
  );
};

const GraphDrawing = ({ graph }: { graph: Graph }) => {
  const at = ([x, y]: Spot): Spot => [x * 5.2 + 20, y * 5.2 + 24];
  return (
    <svg viewBox="0 0 560 360">
      <Edges>
        {graph.edges.map(([from, to]) => {
          const [x1, y1] = at(graph.nodes[from]);
          const [x2, y2] = at(graph.nodes[to]);
          const length = Math.hypot(x2 - x1, y2 - y1) || 1;
          const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
          const [tipX, tipY] = [x2 - dx * 24, y2 - dy * 24];
          return (
            <g key={`${from}-${to}`}>
              <line
                x1={x1}
                y1={y1}
                x2={graph.directed ? tipX : x2}
                y2={graph.directed ? tipY : y2}
              />
              {graph.directed && (
                <path
                  d={`M${tipX - dx * 9 - dy * 5} ${tipY - dy * 9 + dx * 5} L${tipX} ${tipY} L${
                    tipX - dx * 9 + dy * 5
                  } ${tipY - dy * 9 - dx * 5}`}
                />
              )}
            </g>
          );
        })}
      </Edges>
      {Object.entries(graph.nodes).map(([name, spot]) => {
        const [x, y] = at(spot);
        return (
          <Node key={name} $state={stateOf(name, graph)}>
            <circle cx={x} cy={y} r={22} />
            <text x={x} y={y}>
              {name}
            </text>
          </Node>
        );
      })}
    </svg>
  );
};

/**
 * One example worked through step by step. The text says everything the drawing
 * shows, so the drawing is hidden from screen readers, and every step is in the
 * page: without JavaScript they are all visible.
 */
const Steps: React.FC<{ title: string; frames: Frame[] }> = ({ title, frames }) => {
  const [index, setIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const last = frames.length - 1;
  const labelWidth = Math.max(
    0,
    ...frames.flatMap(({ rows = [] }) => rows.map(({ label = '' }) => label.length)),
  );
  React.useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), 1800);
    return () => clearTimeout(timer);
  }, [playing, index, last]);
  const go = (to: number) => {
    setPlaying(false);
    setIndex(to);
  };
  return (
    <Figure data-steps>
      <noscript>
        <style>
          {
            '[data-steps] li[hidden]{display:block!important}[data-steps] [data-controls]{display:none}'
          }
        </style>
      </noscript>
      <figcaption>{title}</figcaption>
      <ol aria-live={playing ? 'off' : 'polite'}>
        {frames.map((frame, position) => (
          <li key={position} hidden={position !== index}>
            <span data-count>
              Step {position + 1} of {frames.length}
            </span>
            <Drawing aria-hidden="true">
              {frame.grid && <GridDrawing grid={frame.grid} />}
              {frame.tree && <TreeDrawing tree={frame.tree} />}
              {frame.graph && <GraphDrawing graph={frame.graph} />}
              {frame.list && <ListDrawing list={frame.list} />}
              {frame.rows?.map((row, key) => (
                <RowDrawing row={row} labelWidth={labelWidth} key={key} />
              ))}
              {frame.values && (
                <Values as="div">
                  {Object.entries(frame.values).map(([name, value]) => (
                    <span key={name}>
                      {name}: <code>{value}</code>
                    </span>
                  ))}
                </Values>
              )}
            </Drawing>
            <p>{frame.text}</p>
          </li>
        ))}
      </ol>
      <Buttons data-controls style={{ marginBottom: 0 }}>
        <button type="button" disabled={index === 0} onClick={() => go(index - 1)}>
          Back
        </button>
        <button type="button" disabled={index === last} onClick={() => go(index + 1)}>
          Next
        </button>
        <button
          type="button"
          onClick={() => {
            if (playing) return setPlaying(false);
            if (index === last) setIndex(0);
            setPlaying(true);
          }}
        >
          {playing ? 'Pause' : index === last ? 'Replay' : 'Play'}
        </button>
      </Buttons>
    </Figure>
  );
};
export default Steps;
