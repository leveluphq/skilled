import * as React from 'react';
import styled, { keyframes } from 'styled-components';
import { DrawnNode, ListStep } from 'utils/shared/linkedListSteps';
import { ink, Tone, tones } from './Visualizer';

const BOX = 42;
const HEIGHT = 40;
const LEFT = 22; // Room for the links that wrap to the next row.
const PILL = 20;

interface Drawn extends Pick<ListStep, 'pointers' | 'active' | 'changed' | 'done' | 'links'> {
  rows: {
    label?: string;
    nodes: (Omit<DrawnNode, 'value'> & { value: number | string })[];
  }[];
}
interface Place {
  x: number;
  y: number;
  row: number;
  column: number;
  isLast: boolean;
}

const appear = keyframes`
  from { opacity: 0; }
`;
const Drawing = styled.svg`
  && {
    display: block;
    width: 100%;
    height: auto;
    margin: 8px 0;
    overflow: visible;
  }
  text {
    font-size: 12px;
    fill: ${({ theme }) => theme.color.textPrimary};
  }
  g[data-moves] {
    transition: transform 350ms ease;
  }
  g[data-node] rect {
    transition: fill 200ms ease;
  }
  g[data-node],
  g[data-link] {
    animation: ${appear} 350ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    g[data-moves],
    g[data-node] rect {
      transition: none;
    }
    g[data-node],
    g[data-link] {
      animation: none;
    }
  }
`;

/** The width of an element, once it is on the page. */
const useWidth = (initial: number) => {
  const ref = React.useRef<SVGSVGElement>(null);
  const [width, setWidth] = React.useState(initial);
  React.useEffect(() => {
    const measure = () => {
      const measured = ref.current?.getBoundingClientRect().width;
      if (measured) setWidth(Math.round(measured));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return [ref, width] as const;
};

/** A line through the points, with its corners rounded off. */
const line = (points: [number, number][]) =>
  points
    .map(([x, y], at) => {
      if (at === 0) return `M${x},${y}`;
      if (at === points.length - 1) return `L${x},${y}`;
      const toward = ([toX, toY]: [number, number]) => {
        const length = Math.hypot(toX - x, toY - y) || 1;
        const by = Math.min(7, length / 2) / length;
        return `${x + (toX - x) * by},${y + (toY - y) * by}`;
      };
      return `L${toward(points[at - 1])} Q${x},${y} ${toward(points[at + 1])}`;
    })
    .join(' ');

/** Where a link runs, and which way its arrowhead points. */
const route = (from: Place, to: Place, field: string, isPaired: boolean) => {
  const isSameRow = from.row === to.row;
  // A link that wraps leaves the end of one row and enters the start of another, or the reverse.
  const canWrap = !isSameRow && from.isLast && to.column === 0;
  const canWrapBack = !isSameRow && to.isLast && from.column === 0;
  const wraps = canWrap && (field === 'next' || !canWrapBack);
  const isForward = isSameRow ? to.x > from.x : wraps;
  // A doubly linked list has two links in each gap. The one that goes right is on top.
  const offset = isPaired ? (isForward ? -7 : 7) : 0;
  const startY = from.y + HEIGHT / 2 + offset;
  const endY = to.y + HEIGHT / 2 + offset;
  if (isSameRow && Math.abs(from.column - to.column) === 1) {
    return isForward
      ? { d: `M${from.x + BOX - 6},${startY} H${to.x - 6}`, end: [to.x, endY], points: 'right' }
      : {
          d: `M${from.x + 6},${startY} H${to.x + BOX + 6}`,
          end: [to.x + BOX, endY],
          points: 'left',
        };
  }
  if (wraps) {
    const lane = from.y + HEIGHT + 22;
    const right = from.x + BOX + 8;
    const d = line([
      [from.x + BOX - 6, startY],
      [right, startY],
      [right, lane],
      [11, lane],
      [11, endY],
      [to.x - 6, endY],
    ]);
    return { d, end: [to.x, endY], points: 'right' };
  }
  if (canWrapBack) {
    const lane = to.y + HEIGHT + 30;
    const right = to.x + BOX + 15;
    const d = line([
      [from.x + 6, startY],
      [4, startY],
      [4, lane],
      [right, lane],
      [right, endY],
      [to.x + BOX + 6, endY],
    ]);
    return { d, end: [to.x + BOX, endY], points: 'left' };
  }
  // Anything else goes underneath the nodes in between.
  const isInner = isForward || from === to;
  const startX = from.x + BOX / 2 + (isInner ? 9 : 2);
  const endX = to.x + BOX / 2 - (isInner ? 9 : 2);
  const start = from.y + HEIGHT;
  const end = to.y + HEIGHT;
  if (isSameRow) {
    const depth = isInner ? 30 : 44;
    return {
      d: `M${startX},${start - 5} C${startX},${start + depth} ${endX},${end + depth} ${endX},${
        end + 6
      }`,
      end: [endX, end],
      points: 'up',
    };
  }
  const d = line([
    [startX, start - 5],
    [startX, start + 34],
    [2, start + 34],
    [2, end + 34],
    [endX, end + 34],
    [endX, end + 6],
  ]);
  return { d, end: [endX, end], points: 'up' };
};

const heads: Record<string, string> = {
  right: '-8,-5 0,0 -8,5',
  left: '8,-5 0,0 8,5',
  up: '-5,8 0,0 5,8',
};

/** What a drawing shows, for someone who can't see it. */
export const describeList = ({ rows, pointers }: Drawn) => {
  const values = new Map(
    rows.flatMap(({ nodes }) => nodes.map(({ id, value }) => [id, value] as const)),
  );
  const name = (id: number | null) => (id === null ? 'null' : String(values.get(id)));
  const nodes = rows.flatMap((row) => row.nodes);
  const links = nodes.length
    ? nodes.map(({ value, next }) => `${value} points to ${name(next)}`)
    : ['The list is empty'];
  return `${links.join(', ')}. ${Object.entries(pointers)
    .map(([pointer, id]) => `${pointer} is ${id === null ? 'null' : `at ${name(id)}`}`)
    .join(', ')}.`;
};

/** Boxes and arrows, with a label over every node that a variable points at. */
export const ListDrawing = ({
  step,
  steps,
  isDoubly = false,
}: {
  step: Drawn;
  /** Every step of the run, so the drawing keeps one height while it plays. */
  steps: Drawn[];
  isDoubly?: boolean;
}) => {
  const [ref, width] = useWidth(660);
  const columns = Math.max(2, Math.floor((width - LEFT) / (width < 480 ? 59 : 78)));
  const slot = Math.min(90, (width - LEFT) / columns);

  /** Where every row of the drawing goes. It holds for the whole run, so nothing jumps. */
  const layout = React.useMemo(() => {
    // The last step of a merge has one list, which fits in the room the three had.
    const groups = steps[0].rows.map((_, group) =>
      Math.max(
        ...steps
          .filter(({ rows }) => rows.length === steps[0].rows.length)
          .map(({ rows }) => Math.ceil((rows[group].nodes.length || 1) / columns)),
      ),
    );
    const firstRows = groups.map((_, group) =>
      groups.slice(0, group).reduce((sum, count) => sum + count, 0),
    );
    // The most labels over any one node, for each row, and whether a link goes around a node.
    const labels: number[] = [];
    let isFlat = true;
    for (const { rows, pointers } of steps) {
      rows.forEach(({ nodes }, group) => {
        nodes.forEach(({ id, next, prev }, at) => {
          const row = firstRows[group] + Math.floor(at / columns);
          const count = Object.values(pointers).filter((other) => other === id).length;
          labels[row] = Math.max(labels[row] || 0, count);
          for (const other of [next, prev])
            if (other !== null && nodes[at - 1]?.id !== other && nodes[at + 1]?.id !== other)
              isFlat = false;
        });
      });
    }
    const total = groups.reduce((sum, count) => sum + count, 0);
    const tops: number[] = [];
    const titles: number[] = [];
    let height = 0;
    for (let row = 0; row < total; row++) {
      if (firstRows.includes(row)) {
        titles.push(height + 13);
        if (groups.length > 1) height += 18;
      }
      height += Math.max(1, labels[row] || 0) * PILL + 6;
      tops.push(height);
      height += HEIGHT + (isFlat && total === 1 ? 20 : 40);
    }
    return { firstRows, tops, titles, height };
  }, [steps, columns]);

  const places = new Map<number, Place>();
  step.rows.forEach(({ nodes }, group) => {
    nodes.forEach(({ id }, at) => {
      const row = layout.firstRows[group] + Math.floor(at / columns);
      const column = at % columns;
      const isLast = column === columns - 1 || at === nodes.length - 1;
      places.set(id, { x: LEFT + column * slot, y: layout.tops[row], row, column, isLast });
    });
  });

  const nodes = step.rows.flatMap((row) => row.nodes);
  const toneOf = (id: number): Tone =>
    (['changed', 'active', 'done'] as const).find((tone) => step[tone].includes(id)) || 'idle';
  const links = nodes.flatMap(({ id, next, prev }) =>
    [
      { field: 'next', to: next },
      { field: 'prev', to: prev },
    ].flatMap(({ field, to }) =>
      to === null
        ? []
        : [{ name: `${id}.${field}`, field, from: places.get(id)!, to: places.get(to)! }],
    ),
  );
  const labels = Object.entries(step.pointers).flatMap(([name, id], at, all) =>
    id === null
      ? []
      : [
          {
            name,
            place: places.get(id)!,
            above: all.slice(0, at).filter(([, other]) => other === id).length,
          },
        ],
  );

  return (
    <Drawing
      ref={ref}
      viewBox={`0 0 ${width} ${layout.height}`}
      role="img"
      aria-label={describeList(step)}
    >
      {step.rows.map(
        ({ label, nodes: held }, group) =>
          label && (
            <text key={label} x={LEFT} y={layout.titles[group]}>
              {label}
              {held.length ? '' : ': empty'}
            </text>
          ),
      )}
      {links.map(({ name, field, from, to }) => {
        const { d, end, points } = route(from, to, field, isDoubly);
        const color = step.links.includes(name) ? tones.changed : '#aeb5c2';
        return (
          <g key={`${name} ${d}`} data-link>
            <path
              d={d}
              stroke={color}
              strokeWidth={2}
              strokeDasharray={field === 'prev' ? '4 3' : undefined}
            />
            <polygon
              points={heads[points]}
              transform={`translate(${end.join(' ')})`}
              fill={color}
            />
          </g>
        );
      })}
      {nodes.map(({ id, value, next, prev }) => {
        const { x, y } = places.get(id)!;
        const tone = toneOf(id);
        return (
          <g key={id} data-moves style={{ transform: `translate(${x}px, ${y}px)` }}>
            <g data-node>
              <rect width={BOX} height={HEIGHT} rx={7} style={{ fill: tones[tone] }} />
              <text
                x={BOX / 2}
                y={HEIGHT / 2 + 5}
                textAnchor="middle"
                style={{ fill: ink(tone), fontSize: 15, fontWeight: 700 }}
              >
                {value}
              </text>
              {next === null && (
                <text x={BOX + 4} y={HEIGHT + 14} textAnchor="end">
                  null
                </text>
              )}
              {isDoubly && prev === null && (
                <text x={-4} y={HEIGHT + 14}>
                  null
                </text>
              )}
            </g>
          </g>
        );
      })}
      {labels.map(({ name, place, above }) => {
        const isEnd = ['head', 'tail', 'dummy', 'front', 'rear'].includes(name);
        const wide = name.length * 7.5 + 14;
        return (
          <g
            key={name}
            data-moves
            style={{
              transform: `translate(${place.x + BOX / 2}px, ${place.y - 5 - (above + 1) * PILL}px)`,
            }}
          >
            <rect
              x={-wide / 2}
              width={wide}
              height={PILL - 2}
              rx={9}
              fill={isEnd ? '#33373f' : tones.special}
              stroke={isEnd ? '#7d8593' : 'none'}
            />
            <text
              y={13}
              textAnchor="middle"
              style={{ fill: isEnd ? '#ffffff' : ink('special'), fontWeight: 700 }}
            >
              {name}
            </text>
          </g>
        );
      })}
    </Drawing>
  );
};

const Values = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  min-height: 24px;
  margin: 8px 0 0;
  font-size: 14px;
  div {
    display: flex;
    gap: 7px;
  }
  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    margin: 0;
    font-weight: 700;
  }
`;

/** Every variable and what it points at, because a drawing can't show a pointer to nothing. */
export const PointerValues = ({ step }: { step: Drawn }) => {
  const nodes = step.rows.flatMap((row) => row.nodes);
  return (
    <Values>
      {Object.entries(step.pointers).map(([name, id]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{id === null ? 'null' : nodes.find((node) => node.id === id)?.value}</dd>
        </div>
      ))}
    </Values>
  );
};
