import * as React from 'react';
import styled from 'styled-components';
import { layoutTree } from 'utils/shared/treeLayout';
import { ink, Tone, tones } from './Visualizer';

export interface DrawnNode {
  id: number | string;
  label: string;
  left: DrawnNode | null;
  right: DrawnNode | null;
  tone?: Tone;
  /** A node of a red-black tree keeps its own color, and its tone becomes a ring around it. */
  color?: 'red' | 'black';
  /** Small text above the node, such as its balance factor. */
  note?: string;
  noteTone?: Tone;
  /** The line up to its parent is part of the way walked. */
  isOnPath?: boolean;
  /** An empty spot that matters, drawn as a dashed circle. */
  isGap?: boolean;
  /** In a heap the lines belong to places, not to the values that move through them. */
  slot?: number;
}

const colors = { red: '#d3303c', black: '#0a0b0d' };
const NODE = 34;
const ROW = 54;
// 14 units is 12px on screen at the smallest size the drawing shrinks to.
const FONT = 14;
const SMALLEST = 0.86;
const LARGEST = 1.35;
const MIN_WIDTH = 330;

const widthOf = ({ label }: DrawnNode) => Math.max(NODE, label.length * 8.6 + 12);
const nodesOf = (root: DrawnNode | null): DrawnNode[] =>
  root ? [root, ...nodesOf(root.left), ...nodesOf(root.right)] : [];

const prefersLessMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = () => (prefersLessMotion() ? 'auto' : 'smooth');

export const Stage = styled.div`
  scroll-margin: 16px;
`;

/**
 * The buttons that draw a new tree are below the drawing, so on a phone it can be off the
 * screen. Put a Stage with the ref around the drawing, and call the function to bring it back into view.
 */
export const useDrawingInView = () => {
  const drawing = React.useRef<HTMLDivElement>(null);
  const show = () =>
    drawing.current?.scrollIntoView?.({ behavior: scrollBehavior(), block: 'nearest' });
  return [drawing, show] as const;
};

type Points = Record<string, number[]>;

/** Slides every point from where it is on screen to where it should be. */
const useSmooth = (target: Points): Points => {
  const [shown, setShown] = React.useState(target);
  const latest = React.useRef(target);
  React.useEffect(() => {
    const from = latest.current;
    const isStill = Object.keys(target).every(
      (key) => !from[key] || from[key].every((value, at) => value === target[key][at]),
    );
    const show = (next: Points) => {
      latest.current = next;
      setShown(next);
    };
    if (isStill || prefersLessMotion()) {
      show(target);
      return undefined;
    }
    const begin = performance.now();
    let frame = 0;
    const move = (now: number) => {
      const part = Math.min(1, Math.max(0, now - begin) / 420);
      const eased = 1 - (1 - part) ** 3;
      const next: Points = {};
      for (const [key, end] of Object.entries(target))
        next[key] = from[key]
          ? end.map((value, at) => from[key][at] + (value - from[key][at]) * eased)
          : end;
      show(part < 1 ? next : target);
      if (part < 1) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  // A node that has just been added is not in `shown` yet.
  return { ...target, ...shown };
};

/** Every tree of a run on one canvas, so the drawing keeps its size while it plays. */
const arrange = (trees: (DrawnNode | null)[]) => {
  const all = trees.map(nodesOf);
  const widest = Math.max(NODE, ...all.flat().map(widthOf));
  const layouts = trees.map(layoutTree);
  const reach = layouts.map((places) => Math.max(0, ...Array.from(places.values(), ({ x }) => x)));
  const mostColumns = Math.max(0, ...reach);
  // Nodes nearly touch in a wide tree. A narrow one spreads out into the free room.
  const tight = widest + 7;
  const room = (MIN_WIDTH - widest - 16) / Math.max(1, mostColumns);
  const column = Math.max(tight, Math.min(room, 1.6 * tight));
  const rows = Math.max(
    0,
    ...layouts.flatMap((places) => Array.from(places.values(), ({ y }) => y)),
  );
  const width = Math.max(MIN_WIDTH, mostColumns * column + widest + 16);
  const points = trees.map((_, at) => {
    const result: Points = {};
    const left = (width - reach[at] * column) / 2;
    const pointOf = ({ id }: DrawnNode) => {
      const { x, y } = layouts[at].get(id)!;
      return [left + x * column, 38 + y * ROW];
    };
    for (const node of all[at]) {
      result[`node ${node.id}`] = pointOf(node);
      for (const child of [node.left, node.right])
        if (child) result[edgeKey(child)] = [...pointOf(child), ...pointOf(node)];
    }
    return result;
  });
  return { width, height: 38 + rows * ROW + NODE / 2 + 10, all, points };
};
const edgeKey = ({ slot, id }: DrawnNode) => `edge ${slot ?? id}`;

const isMarked = ({ tone }: DrawnNode) => tone && tone !== 'idle' && tone !== 'done';

const describe = (root: DrawnNode | null) => {
  const levels: string[] = [];
  for (let row = root ? [root] : []; row.length;) {
    const words = row.map(({ label, color, note, isGap }) =>
      isGap ? 'an empty spot' : [label, color, note && `(${note})`].filter(Boolean).join(' '),
    );
    levels.push(`Level ${levels.length + 1}: ${words.join(', ')}.`);
    row = row
      .flatMap(({ left, right }) => [left, right])
      .filter((node): node is DrawnNode => !!node);
  }
  const marked = nodesOf(root).filter((node) => isMarked(node) && !node.isGap);
  if (marked.length) levels.push(`Marked: ${marked.map(({ label }) => label).join(', ')}.`);
  return levels.join(' ') || 'Empty.';
};

const Scroller = styled.div`
  overflow-x: auto;
  margin: 8px 0;
  && svg {
    width: 100%;
    margin: 0 auto;
  }
  text {
    font-size: ${FONT}px;
    font-weight: 700;
    text-anchor: middle;
    user-select: none;
  }
  rect,
  line {
    transition:
      fill 150ms ease,
      stroke 150ms ease;
  }
  g[data-pick] {
    cursor: pointer;
  }
  @media (prefers-reduced-motion: reduce) {
    rect,
    line {
      transition: none;
    }
  }
`;

/**
 * Draws one tree out of a run of trees, and moves the nodes smoothly from the last one.
 * Keep `trees` the same array while the run plays (React.useMemo).
 */
export const TreeDrawing = ({
  trees,
  index,
  label,
  onPick,
}: {
  trees: (DrawnNode | null)[];
  index: number;
  label: string;
  /** Pressing a node is a shortcut. Whatever it does must also be possible without it. */
  onPick?: (node: DrawnNode) => void;
}) => {
  const { width, height, all, points } = React.useMemo(() => arrange(trees), [trees]);
  const nodes = all[index];
  const at = useSmooth(points[index]);
  const leftIds = new Set(nodes.map(({ left }) => left?.id));

  // A tree too wide for a phone scrolls inside its box, and the box follows the current node.
  const box = React.useRef<HTMLDivElement>(null);
  const focus = nodes.find(({ tone }) => tone === 'active') || nodes.find(isMarked) || nodes[0];
  const focusX = focus && points[index][`node ${focus.id}`][0] / width;
  React.useEffect(() => {
    const { current } = box;
    if (!current || focusX === undefined || current.scrollWidth <= current.clientWidth) return;
    const x = focusX * current.scrollWidth;
    const isVisible =
      x > current.scrollLeft + 40 && x < current.scrollLeft + current.clientWidth - 40;
    if (!isVisible)
      current.scrollTo({ left: x - current.clientWidth / 2, behavior: scrollBehavior() });
  }, [focusX, width]);

  return (
    <Scroller ref={box}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ minWidth: width * SMALLEST, maxWidth: width * LARGEST }}
        role="img"
        aria-label={`${label}. ${describe(trees[index])}`}
      >
        {!nodes.length && (
          <text x={width / 2} y={height / 2} fill="#aab1bd">
            Empty
          </text>
        )}
        {nodes.flatMap(({ left, right }) =>
          [left, right].map((child) => {
            if (!child) return null;
            const [x1, y1, x2, y2] = at[edgeKey(child)];
            return (
              <line
                key={edgeKey(child)}
                {...{ x1, y1, x2, y2 }}
                stroke={child.isOnPath ? tones.active : '#7d8595'}
                strokeWidth={child.isOnPath ? 3 : 2}
                strokeDasharray={child.isGap ? '4 4' : undefined}
              />
            );
          }),
        )}
        {nodes.map((node) => {
          const [x, y] = at[`node ${node.id}`];
          const tone = node.tone || 'idle';
          const half = widthOf(node) / 2;
          // Away from the line that goes up to the parent.
          const noteSide = node === nodes[0] ? 'middle' : leftIds.has(node.id) ? 'end' : 'start';
          const box = (more: number) => ({
            x: -half - more,
            y: -NODE / 2 - more,
            width: 2 * (half + more),
            height: NODE + 2 * more,
            rx: NODE / 2 + more,
          });
          return (
            <g
              key={node.id}
              transform={`translate(${x} ${y})`}
              data-pick={(onPick && !node.isGap) || undefined}
              onClick={onPick && !node.isGap ? () => onPick(node) : undefined}
            >
              {node.color && node.tone && (
                <rect {...box(5)} stroke={tones[node.tone]} strokeWidth={3.5} />
              )}
              <rect
                {...box(0)}
                fill={node.isGap ? '#17191b' : node.color ? colors[node.color] : tones[tone]}
                stroke={
                  node.isGap
                    ? tones[tone]
                    : node.color
                      ? '#99a1ae'
                      : tone === 'idle'
                        ? '#8b93a1'
                        : tones[tone]
                }
                strokeWidth={node.isGap ? 3 : 1.5}
                strokeDasharray={node.isGap ? '4 4' : undefined}
              />
              <text y={5} fill={node.color || node.isGap ? '#ffffff' : ink(tone)}>
                {node.label}
              </text>
              {node.note && (
                <text
                  x={{ middle: 0, end: 3, start: -3 }[noteSide]}
                  y={node.color && node.tone ? -27 : -22}
                  style={{ textAnchor: noteSide }}
                  fill={node.noteTone ? tones[node.noteTone] : '#c3c9d4'}
                >
                  {node.note}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </Scroller>
  );
};
