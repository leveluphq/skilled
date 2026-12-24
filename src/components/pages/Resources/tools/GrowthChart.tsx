import * as React from 'react';
import styled from 'styled-components';
import { Point } from 'utils/shared/growth';
import { plainNumber } from 'utils/shared/plainNumbers';

export interface Line {
  id: string;
  steps: (n: number) => number;
  color: string;
  width?: number;
  isFaint?: boolean;
  /** Written where the line leaves the chart. */
  label?: string;
}

const Frame = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 6px 8px;
  margin: 28px 0 8px;
  font-size: 12px;
  line-height: 1.2;
  color: ${({ theme }) => theme.color.textSecondary};
  > div:first-child {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    max-width: 64px;
    text-align: right;
  }
  > div:last-child {
    display: flex;
    grid-column: 2;
    justify-content: space-between;
  }
`;

const Plot = styled.div`
  position: relative;
  height: 270px;
  border: solid ${({ theme }) => theme.color.border};
  border-width: 0 0 1px 1px;
  && svg {
    position: absolute;
    width: 100%;
    height: 100%;
    min-width: 0;
  }
  path {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  i {
    position: absolute;
    width: 10px;
    height: 10px;
    margin: -5px;
    border: 1px solid #17191b;
    border-radius: 50%;
    background: #54b4ff;
  }
  b {
    position: absolute;
    padding: 3px 6px;
    border-radius: 4px;
    background: #17191b;
    color: ${({ theme }) => theme.color.textPrimary};
    font-size: 13px;
    white-space: nowrap;
  }
`;

const SAMPLES = 160;

/** Where a line leaves the chart: at the top when it is steep, or else at the right. */
const exitOf = (steps: Line['steps'], n: number, top: number) => {
  if (steps(n) <= top) return { x: 1, y: steps(n) / top };
  let low = 0;
  let high = n;
  for (let i = 0; i < 40; i += 1) {
    const middle = (low + high) / 2;
    if (steps(middle) > top) high = middle;
    else low = middle;
  }
  return { x: high / n, y: 1 };
};

/** Growth rates as lines and measured sizes as dots, from 0 to n. Lines stop at the top. */
export const GrowthChart = ({
  label,
  n,
  top,
  lines,
  points = [],
}: {
  label: string;
  n: number;
  top: number;
  lines: Line[];
  points?: Point[];
}) => (
  <Frame role="img" aria-label={label}>
    <div>
      <span>{plainNumber(Math.log10(top))} steps</span>
      <span>0</span>
    </div>
    <Plot>
      <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden>
        {lines.map(({ id, steps, color, width = 2, isFaint }) => {
          const { x: end } = exitOf(steps, n, top);
          const path = Array.from({ length: SAMPLES + 1 }, (_, at) => {
            const x = (end * at) / SAMPLES;
            const y = Math.min(1, Math.max(0, steps(x * n) / top));
            return `${x.toFixed(5)} ${(1 - y).toFixed(5)}`;
          });
          return (
            <path
              key={id}
              d={`M${path.join('L')}`}
              stroke={color}
              strokeWidth={width}
              opacity={isFaint ? 0.45 : 1}
            />
          );
        })}
      </svg>
      {points.map((point) => (
        <i
          key={point.n}
          title={`n = ${point.n.toLocaleString('en-US')}: ${point.steps.toLocaleString('en-US')} steps`}
          style={{ left: `${(100 * point.n) / n}%`, bottom: `${(100 * point.steps) / top}%` }}
        />
      ))}
      {lines
        .filter((line) => line.label)
        .map((line) => {
          const { x, y } = exitOf(line.steps, n, top);
          const isOnTop = y > 0.85;
          return (
            <b
              key={line.id}
              style={{
                ...(x > 0.5 ? { right: `${100 - 100 * x}%` } : { left: `${100 * x}%` }),
                ...(isOnTop ? { bottom: '100%' } : { bottom: `calc(${100 * y}% + 5px)` }),
              }}
            >
              {line.label}
            </b>
          );
        })}
    </Plot>
    <div>
      <span>0</span>
      <span>n = {n.toLocaleString('en-US')}</span>
    </div>
  </Frame>
);
