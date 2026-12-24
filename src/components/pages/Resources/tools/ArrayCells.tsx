import * as React from 'react';
import styled from 'styled-components';
import { ink, Tone, tones } from './Visualizer';

export interface Cell {
  value: number | string;
  tone: Tone;
  isFaded?: boolean;
  /** Small text under the value. The index, unless this says something else. */
  note?: string;
  /** Names of the pointers at this cell, two at most. */
  pointers?: string[];
}

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 6px 2px;
  > div {
    max-width: 64px;
    text-align: center;
    font-size: 12px;
    line-height: 16px;
    transition: opacity 200ms ease;
  }
  > div[data-faded] {
    opacity: 0.3;
  }
  > div[data-clickable] {
    cursor: pointer;
  }
  b {
    display: block;
    height: 42px;
    border-radius: 4px;
    font-size: 14px;
    line-height: 42px;
  }
  span {
    display: block;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  strong {
    display: block;
    height: 32px;
    /* "low = high" is wider than its box. */
    margin: 0 -20px;
    line-height: 15px;
    color: ${({ theme }) => theme.color.brand};
    white-space: pre;
  }
  @media (prefers-reduced-motion: reduce) {
    > div {
      transition: none;
    }
  }
`;

/** An array as a row of boxes with pointers under them. It wraps on a narrow screen. */
const ArrayCells = ({
  cells,
  label,
  onPick,
}: {
  cells: Cell[];
  /** What the drawing shows, in words. */
  label: string;
  onPick?: (index: number) => void;
}) => (
  <Grid role="img" aria-label={label}>
    {cells.map(({ value, tone, isFaded, note, pointers = [] }, at) => (
      <div
        key={at}
        data-faded={isFaded || undefined}
        data-clickable={onPick ? true : undefined}
        onClick={onPick && (() => onPick(at))}
      >
        <b style={{ background: tones[tone], color: ink(tone) }}>{value}</b>
        <span>{note === undefined ? at : note}</span>
        <strong>{pointers.join('\n')}</strong>
      </div>
    ))}
  </Grid>
);
export default ArrayCells;
