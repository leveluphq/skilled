import * as React from 'react';
import styled from 'styled-components';
import { RecursionRun, treeLayout } from 'utils/shared/recursionSteps';
import { ink, Tone, tones } from './Visualizer';

const LETTER = 7.9;
const BOX_HEIGHT = 42;
const LEVEL = 68;
const EDGE = 14;
/** Below this scale the labels would be under 12px. */
const READABLE = 0.93;

const Frame = styled.div`
  > div {
    max-height: 470px;
    overflow: auto;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 8px;
    background: #15171b;
  }
  && svg {
    display: block;
    margin: 0 auto;
    max-width: none;
  }
  && button {
    display: block;
    margin: 8px 0 -6px auto;
    font-size: 13px;
  }
  text {
    font:
      13px Consolas,
      Monaco,
      'Andale Mono',
      'Ubuntu Mono',
      monospace;
    text-anchor: middle;
  }
  text + text {
    font-weight: 700;
  }
  rect {
    transition: fill 120ms ease;
  }
  @media (max-width: 600px) {
    > div {
      max-height: 350px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    rect {
      transition: none;
    }
  }
`;

interface BoxProps {
  x: number;
  y: number;
  width: number;
  /** Missing until the call is made. */
  tone?: Tone;
  label: string;
  result: string;
  isDashed: boolean;
}
const Box = React.memo(({ x, y, width, tone, label, result, isDashed }: BoxProps) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      x={-width / 2}
      width={width}
      height={BOX_HEIGHT}
      rx={6}
      fill={tone ? tones[tone] : 'none'}
      stroke={tone ? (isDashed ? '#fff' : tones[tone]) : '#565d6b'}
      strokeWidth={isDashed ? 1.5 : 1}
      vectorEffect="non-scaling-stroke"
      strokeDasharray={!tone || isDashed ? '4 3' : undefined}
    />
    {tone && label && (
      <>
        <text y={17} fill={ink(tone)}>
          {label}
        </text>
        <text y={34} fill={ink(tone)}>
          {result}
        </text>
      </>
    )}
  </g>
));
Box.displayName = 'Box';

/** The whole call tree. Calls that haven't happened yet are empty outlines. */
export const CallTree = ({
  run,
  index,
  isMemo,
}: {
  run: RecursionRun;
  index: number;
  isMemo: boolean;
}) => {
  const { calls, steps } = run;
  const layout = React.useMemo(() => {
    const widths = calls.map(
      ({ box, result }) => Math.max(box.length, result.length, 3) * LETTER + 14,
    );
    return { ...treeLayout(calls, widths), widths };
  }, [calls]);
  const width = layout.width + 2 * EDGE;
  const height = layout.levels * LEVEL - (LEVEL - BOX_HEIGHT) + 2 * EDGE;
  const current = steps[index].call;

  const frame = React.useRef<HTMLDivElement>(null);
  const [isTooBig, setIsTooBig] = React.useState(false);
  /** How much the drawing is shrunk, across and down, to show all of it. */
  const [[scale, scaleDown], setScale] = React.useState([1, 1]);
  React.useEffect(() => {
    const { clientWidth, clientHeight } = frame.current!;
    setScale([1, 1]);
    setIsTooBig(width > clientWidth + 1 || height > clientHeight + 1);
  }, [width, height]);

  const isAll = scale < 1 || scaleDown < 1;

  // Follow the current call, but only move when it is near an edge.
  React.useEffect(() => {
    const view = frame.current!;
    if (isAll || current < 0) return;
    const spare = Math.max(0, view.clientWidth - width) / 2;
    const x = layout.x[current] + EDGE + spare;
    const y = layout.depth[current] * LEVEL + EDGE;
    const halfBox = layout.widths[current] / 2 + 20;
    const isInView =
      x - halfBox >= view.scrollLeft &&
      x + halfBox <= view.scrollLeft + view.clientWidth &&
      y - 10 >= view.scrollTop &&
      y + LEVEL <= view.scrollTop + view.clientHeight;
    if (isInView) return;
    view.scrollTo?.({
      left: x - view.clientWidth / 2,
      top: y - view.clientHeight / 2,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [current, layout, isAll, width]);

  /** A small squeeze keeps the labels. A big tree is stretched to fill the frame, without them. */
  const showAll = () => {
    const across = Math.min(1, frame.current!.clientWidth / width);
    const down = Math.min(1, frame.current!.clientHeight / height);
    const both = Math.min(across, down);
    if (isAll) setScale([1, 1]);
    else setScale(both >= READABLE ? [both, both] : [across, down]);
  };

  const made = calls.filter(({ from }) => from <= index).length;
  const waiting: string[] = [];
  for (let at = current; at >= 0; at = calls[at].parent) waiting.unshift(calls[at].label);
  const toneOf = (at: number): Tone | undefined => {
    const { from, to, repeats, fromMemo, isBarren } = calls[at];
    if (index < from) return undefined;
    if (at === current) return 'active';
    if (index < to) return 'special';
    return isBarren || (isMemo ? fromMemo : repeats) ? 'changed' : 'done';
  };
  return (
    <Frame>
      {/* A scrolling box needs focus, so that arrow keys can move it. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div ref={frame} tabIndex={0} role="region" aria-label="Call tree">
        <svg
          role="img"
          aria-label={`${made} of ${calls.length} calls made. On the call stack: ${
            waiting.join(', ') || 'nothing'
          }.`}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          style={{ width: width * scale, height: height * scaleDown }}
        >
          <g transform={`translate(${EDGE} ${EDGE})`}>
            {calls.map(
              ({ parent, from }, at) =>
                parent >= 0 && (
                  <line
                    key={at}
                    x1={layout.x[parent]}
                    y1={layout.depth[parent] * LEVEL + BOX_HEIGHT}
                    x2={layout.x[at]}
                    y2={layout.depth[at] * LEVEL}
                    stroke={from <= index ? '#8b93a3' : '#3b404a'}
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                ),
            )}
            {calls.map((call, at) => (
              <Box
                key={at}
                x={layout.x[at]}
                y={layout.depth[at] * LEVEL}
                width={layout.widths[at]}
                tone={toneOf(at)}
                // Shrunk text would be too small to read, so show only the shape.
                label={Math.min(scale, scaleDown) >= READABLE ? call.box : ''}
                result={index >= call.to ? call.result : '…'}
                isDashed={toneOf(at) === 'changed'}
              />
            ))}
          </g>
        </svg>
      </div>
      {isTooBig && (
        <button type="button" onClick={showAll}>
          {isAll ? 'Zoom in' : 'Show the whole tree'}
        </button>
      )}
    </Frame>
  );
};
