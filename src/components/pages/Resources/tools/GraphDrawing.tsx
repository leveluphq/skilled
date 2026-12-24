import * as React from 'react';
import styled from 'styled-components';
import { Edge, Graph } from 'utils/shared/graphInput';
import { board, nodeHalfWidth, nodeRadius, Point, Positions } from 'utils/shared/graphLayout';
import { GraphStep } from 'utils/shared/graphSteps';
import { svgPoint, useStillPage } from './svgPoint';
import { ink, tones } from './Visualizer';

const Svg = styled.svg`
  && {
    max-width: 520px;
    margin: 0 auto;
    overflow: visible;
  }
  user-select: none;
  -webkit-user-select: none;
  text {
    font-size: 15px;
    font-weight: 700;
    text-anchor: middle;
    fill: ${({ theme }) => theme.color.textPrimary};
    /* An outline in the color behind it keeps a number readable on top of a line. */
    stroke: ${({ theme }) => theme.color.backgroundSecondary};
    stroke-width: 5px;
    stroke-linejoin: round;
    paint-order: stroke;
    pointer-events: none;
  }
  [data-node] {
    cursor: grab;
    outline: none;
  }
  [data-node] text {
    font-size: 16px;
    stroke: none;
  }
  [data-node] text + text {
    font-size: 15px;
    fill: ${({ theme }) => theme.color.textPrimary};
    stroke: ${({ theme }) => theme.color.backgroundSecondary};
  }
  [data-node]:focus-visible rect,
  [data-selected] rect {
    stroke: ${({ theme }) => theme.color.textPrimary};
    stroke-width: 4px;
  }
  [data-edge] {
    cursor: pointer;
  }
`;

/** The point where a line from the middle of a node, toward another point, leaves the node. */
const leave = (name: string, radius: number, center: Point, toward: Point, gap = 0): Point => {
  const length = Math.hypot(toward.x - center.x, toward.y - center.y) || 1;
  const x = (toward.x - center.x) / length;
  const y = (toward.y - center.y) / length;
  // A node is a circle, stretched sideways when its name is long.
  const flat = nodeHalfWidth(name, radius) - radius;
  const straight = radius / Math.abs(y);
  const reach =
    Math.abs(x) * straight <= flat
      ? straight
      : Math.abs(x) * flat + Math.sqrt(radius ** 2 - (y * flat) ** 2);
  return { x: center.x + x * (reach + gap), y: center.y + y * (reach + gap) };
};

/** The line of an edge, the place for its weight, and its arrowhead. */
const drawEdge = (
  { from, to }: Edge,
  positions: Positions,
  radius: number,
  directed: boolean,
  bend: boolean,
) => {
  const a = positions[from];
  const b = positions[to];
  if (from === to) {
    const top = a.y - radius;
    return {
      line: `M${a.x - 9} ${top + 2}C${a.x - 30} ${top - 32} ${a.x + 30} ${top - 32} ${a.x + 9} ${top}`,
      label: { x: a.x + 24, y: top - 14 },
      tip: { x: a.x + 9, y: top },
      angle: 115,
    };
  }
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const push = bend ? 36 : 0;
  const middle = {
    x: (a.x + b.x) / 2 - ((b.y - a.y) / length) * push,
    y: (a.y + b.y) / 2 + ((b.x - a.x) / length) * push,
  };
  const start = leave(from, radius, a, middle);
  const tip = leave(to, radius, b, middle, directed ? 2 : 0);
  // Not halfway, so the weights of two crossing lines don't land on the same spot.
  const t = 0.42;
  const along = (p: number, q: number, r: number) =>
    (1 - t) ** 2 * p + 2 * t * (1 - t) * q + t ** 2 * r;
  return {
    line: `M${start.x} ${start.y}Q${middle.x} ${middle.y} ${tip.x} ${tip.y}`,
    label: { x: along(start.x, middle.x, tip.x), y: along(start.y, middle.y, tip.y) },
    tip,
    angle: (Math.atan2(b.y - middle.y, b.x - middle.x) * 180) / Math.PI,
  };
};

export type Selection = { node: string } | { edge: number } | null;

interface Props {
  graph: Graph;
  positions: Positions;
  step: GraphStep;
  /** The nodes of the path to point out, in order. */
  route: string[];
  showWeights: boolean;
  selected: Selection;
  label: string;
  onMove: (node: string, to: Point) => void;
  onPickNode: (node: string) => void;
  onPickEdge: (edge: number) => void;
}

export const GraphDrawing = ({
  graph,
  positions,
  step,
  route,
  showWeights,
  selected,
  label,
  onMove,
  onPickNode,
  onPickEdge,
}: Props) => {
  const svg = React.useRef<SVGSVGElement>(null);
  const drag = React.useRef<{ offset: Point; from: Point } | null>(null);
  const wasMoved = React.useRef(false);
  useStillPage(svg, () => !!drag.current);

  const radius = nodeRadius(graph.nodes.length);
  const move = (node: string, { x, y }: Point) => {
    const side = nodeHalfWidth(node, radius) + 2;
    onMove(node, {
      x: Math.round(Math.max(side, Math.min(board.width - side, x))),
      y: Math.round(Math.max(radius + 2, Math.min(board.height - radius - 18, y))),
    });
  };
  const isOnRoute = ({ from, to }: Edge) =>
    route.some(
      (node, at) =>
        at > 0 &&
        ((route[at - 1] === from && node === to) ||
          (!graph.directed && route[at - 1] === to && node === from)),
    );

  const lines = graph.edges.map((edge, at) => {
    const bend =
      graph.directed && graph.edges.some(({ from, to }) => from === edge.to && to === edge.from);
    const tone = isOnRoute(edge) ? 'special' : step.edges[at];
    return { ...drawEdge(edge, positions, radius, graph.directed, bend), edge, tone };
  });

  return (
    <Svg ref={svg} viewBox={`0 0 ${board.width} ${board.height}`} role="group" aria-label={label}>
      {lines.map(({ line, tip, angle, tone }, at) => {
        const color = tone ? tones[tone] : '#7d8697';
        const isSelected = selected && 'edge' in selected && selected.edge === at;
        return (
          <g key={at} data-edge onClick={() => onPickEdge(at)}>
            <path d={line} stroke="transparent" strokeWidth={28} />
            {isSelected && <path d={line} stroke="#fff" strokeWidth={9} opacity={0.5} />}
            <path d={line} stroke={color} strokeWidth={tone ? 4.5 : 2} />
            {graph.directed && (
              <path
                d="M1 0L-12 -7L-12 7Z"
                fill={color}
                transform={`translate(${tip.x} ${tip.y}) rotate(${angle})`}
              />
            )}
          </g>
        );
      })}
      {showWeights &&
        lines.map(({ label: place, edge }, at) => (
          <text key={at} x={place.x} y={place.y + 5}>
            {edge.weight}
          </text>
        ))}
      {graph.nodes.map((node) => {
        const { x, y } = positions[node];
        const half = nodeHalfWidth(node, radius);
        const tone = step.nodes[node] || 'idle';
        const isSelected = selected && 'node' in selected && selected.node === node;
        const note = step.labels[node];
        return (
          <g
            key={node}
            data-node={node}
            data-selected={isSelected || undefined}
            role="button"
            tabIndex={0}
            aria-pressed={!!isSelected}
            aria-label={`Node ${node}${note === undefined ? '' : `, ${note}`}`}
            transform={`translate(${x} ${y})`}
            onPointerDown={(event) => {
              const from = svgPoint(svg.current!, event, board);
              event.currentTarget.setPointerCapture?.(event.pointerId);
              drag.current = { from, offset: { x: x - from.x, y: y - from.y } };
              wasMoved.current = false;
            }}
            onPointerMove={(event) => {
              if (!drag.current) return;
              const { from, offset } = drag.current;
              const at = svgPoint(svg.current!, event, board);
              // A click can shake a little without meaning a move.
              if (!wasMoved.current && Math.hypot(at.x - from.x, at.y - from.y) < 5) return;
              wasMoved.current = true;
              move(node, { x: at.x + offset.x, y: at.y + offset.y });
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onClick={() => {
              if (!wasMoved.current) onPickNode(node);
              wasMoved.current = false;
            }}
            onKeyDown={(event) => {
              const arrow = {
                ArrowLeft: [-10, 0],
                ArrowRight: [10, 0],
                ArrowUp: [0, -10],
                ArrowDown: [0, 10],
              }[event.key];
              if (arrow) move(node, { x: x + arrow[0], y: y + arrow[1] });
              else if (event.key === 'Enter' || event.key === ' ') onPickNode(node);
              else return;
              event.preventDefault();
            }}
          >
            <rect
              x={-half}
              y={-radius}
              width={2 * half}
              height={2 * radius}
              rx={radius}
              fill={tones[tone]}
            />
            <text y={5.5} style={{ fill: ink(tone) }}>
              {node}
            </text>
            {note !== undefined && <text y={radius + 15}>{note}</text>}
          </g>
        );
      })}
    </Svg>
  );
};
