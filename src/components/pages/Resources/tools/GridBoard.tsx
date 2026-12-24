import * as React from 'react';
import styled from 'styled-components';
import { Grid, HEAVY, lineBetween, Search, WALL } from 'utils/shared/gridSearch';
import { svgPoint, useStillPage } from './svgPoint';
import { tones } from './Visualizer';

const Svg = styled.svg`
  && {
    height: 100%;
    border-radius: 6px;
  }
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  cursor: crosshair;
  outline: none;
  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.color.brand};
    outline-offset: 3px;
  }
  [data-end] {
    cursor: grab;
  }
  text {
    font-size: 0.74px;
    font-weight: 700;
    text-anchor: middle;
    pointer-events: none;
  }
`;

/**
 * One path over all the squares that match, so a whole search is a handful of
 * elements. Neighbors in a row become one rectangle.
 */
const cover = ({ cols, cells }: Grid, matches: (square: number) => boolean) => {
  let path = '';
  for (let square = 0; square < cells.length; square++) {
    if (!matches(square)) continue;
    const from = square;
    while ((square + 1) % cols && matches(square + 1)) square++;
    const width = square - from + 1;
    path += `M${from % cols} ${Math.floor(from / cols)}h${width}v1h-${width}z`;
  }
  return path;
};

/** The parts that only change when someone draws. */
const Ground = React.memo(({ grid }: { grid: Grid }) => {
  const { rows, cols, cells } = grid;
  const lines = [
    ...Array.from({ length: cols - 1 }, (_, at) => `M${at + 1} 0v${rows}`),
    ...Array.from({ length: rows - 1 }, (_, at) => `M0 ${at + 1}h${cols}`),
  ].join('');
  const waves = cells
    .map((cell, square) => {
      if (cell !== HEAVY) return '';
      const [x, y] = [square % cols, Math.floor(square / cols)];
      return `M${x + 0.15} ${y + 0.38}q.175 -.2 .35 0t.35 0M${x + 0.15} ${y + 0.7}q.175 -.2 .35 0t.35 0`;
    })
    .join('');
  return (
    <>
      <path d={lines} stroke="#17191b" strokeWidth={0.05} />
      <path d={cover(grid, (square) => cells[square] === HEAVY)} fill="#b9814a" opacity={0.45} />
      <path d={waves} stroke="#e5b98c" strokeWidth={0.1} strokeLinecap="round" />
      <path d={cover(grid, (square) => cells[square] === WALL)} fill="#cdd3de" />
    </>
  );
});

interface Props {
  grid: Grid;
  start: number;
  end: number;
  search: Search;
  /** 0 before the search, then one step for each square it checks and each square of the path. */
  at: number;
  label: string;
  /** The id of the text that explains the keys. */
  helpId?: string;
  /** Small boards leave out the letters. */
  isSmall?: boolean;
  /** What a finger draws, or null when a finger should scroll the page. */
  tool: number | null;
  onDraw: (squares: number[], value: number) => void;
  onMoveEnd: (which: 'start' | 'end', square: number) => void;
}

export const GridBoard = ({
  grid,
  start,
  end,
  search,
  at,
  label,
  helpId,
  isSmall,
  tool,
  onDraw,
  onMoveEnd,
}: Props) => {
  const { rows, cols, cells } = grid;
  const svg = React.useRef<SVGSVGElement>(null);
  const drag = React.useRef<{ what: 'start' | 'end' | number; last: number } | null>(null);
  const isTap = React.useRef(false);
  const [cursor, setCursor] = React.useState<number | null>(null);
  useStillPage(svg, () => !!drag.current);

  const squareAt = (event: { clientX: number; clientY: number }) => {
    const { x, y } = svgPoint(svg.current!, event, { width: cols, height: rows });
    const inside = (value: number, size: number) =>
      Math.max(0, Math.min(size - 1, Math.floor(value)));
    return { x, y, square: inside(y, rows) * cols + inside(x, cols) };
  };
  /** Drawing over the same thing takes it away. */
  const toggled = (square: number) => {
    const value = tool ?? WALL;
    return cells[square] === value ? 1 : value;
  };
  const draw = (squares: number[], value: number) =>
    onDraw(
      squares.filter((square) => square !== start && square !== end),
      value,
    );

  const press = (event: React.PointerEvent) => {
    if (event.button) return;
    const { x, y, square } = squareAt(event);
    const isFinger = event.pointerType === 'touch';
    const distance = (to: number) =>
      Math.max(Math.abs(x - 0.5 - (to % cols)), Math.abs(y - 0.5 - Math.floor(to / cols)));
    const near = distance(start) < distance(end) ? 'start' : 'end';
    // A fingertip is bigger than a square.
    const isOnEnd = distance(near === 'start' ? start : end) < (isFinger ? 1.2 : 0.6);
    isTap.current = !isOnEnd && isFinger && tool === null;
    if (isTap.current) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { what: isOnEnd ? near : toggled(square), last: square };
    if (!isOnEnd) draw([square], drag.current.what as number);
  };
  const move = (event: React.PointerEvent) => {
    if (!drag.current) return;
    const { what, last } = drag.current;
    const { square } = squareAt(event);
    if (square === last) return;
    drag.current.last = square;
    if (typeof what === 'number') draw(lineBetween(cols, last, square), what);
    else onMoveEnd(what, square);
  };
  const release = () => {
    drag.current = null;
  };

  const type = (event: React.KeyboardEvent) => {
    const square = cursor ?? start;
    const row = Math.floor(square / cols);
    const col = square % cols;
    const way = {
      ArrowUp: row > 0 && -cols,
      ArrowDown: row < rows - 1 && cols,
      ArrowLeft: col > 0 && -1,
      ArrowRight: col < cols - 1 && 1,
    }[event.key];
    if (way !== undefined) setCursor(square + (way || 0));
    else if (event.ctrlKey || event.metaKey || event.altKey) return;
    else if (event.key === ' ') draw([square], toggled(square));
    else if (event.key.toLowerCase() === 'a') onMoveEnd('start', square);
    else if (event.key.toLowerCase() === 'b') onMoveEnd('end', square);
    else return;
    event.preventDefault();
  };

  const { order, checkedAt, addedAt, path } = search;
  const isSearching = at > 0 && at <= order.length;
  const shownPath = path.slice(0, Math.max(0, at - order.length));
  const middle = (square: number) => `${(square % cols) + 0.5} ${Math.floor(square / cols) + 0.5}`;
  const under =
    cursor === start
      ? 'the start'
      : cursor === end
        ? 'the end'
        : cursor === null
          ? ''
          : { [WALL]: 'a wall', [HEAVY]: 'mud' }[cells[cursor]] || 'open';

  return (
    <>
      <Svg
        ref={svg}
        viewBox={`0 0 ${cols} ${rows}`}
        role="application"
        aria-label={label}
        aria-describedby={helpId}
        tabIndex={0}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={() => {
          release();
          isTap.current = false;
        }}
        onClick={(event) => {
          if (!isTap.current) return;
          isTap.current = false;
          const { square } = squareAt(event);
          draw([square], toggled(square));
        }}
        onKeyDown={type}
        onBlur={() => setCursor(null)}
      >
        <rect width={cols} height={rows} fill="#30343d" />
        <path d={cover(grid, (square) => checkedAt[square] <= at)} fill={tones.done} />
        <path
          d={cover(grid, (square) => addedAt[square] <= at && checkedAt[square] > at)}
          fill={tones.active}
        />
        <path
          d={cover(grid, (square) =>
            isSearching ? checkedAt[square] === at : shownPath.includes(square),
          )}
          fill={tones.special}
        />
        <Ground grid={grid} />
        {shownPath.length > 1 && (
          <path
            d={`M${shownPath.map(middle).join('L')}`}
            stroke="#fff"
            strokeWidth={0.28}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {[start, end].map((square, i) => (
          <g key={i} data-end transform={`translate(${middle(square)})`}>
            <circle
              r={0.62}
              fill={i ? '#17191b' : '#fff'}
              stroke={i ? '#fff' : '#17191b'}
              strokeWidth={0.14}
            />
            {isSmall ? (
              i > 0 && <circle r={0.22} fill="#fff" />
            ) : (
              <text y={0.27} fill={i ? '#fff' : '#17191b'}>
                {i ? 'B' : 'A'}
              </text>
            )}
          </g>
        ))}
        {cursor !== null && (
          <rect
            x={cursor % cols}
            y={Math.floor(cursor / cols)}
            width={1}
            height={1}
            stroke="#fff"
            strokeWidth={0.18}
          />
        )}
      </Svg>
      <span className="heard" aria-live="polite">
        {cursor !== null &&
          `Row ${Math.floor(cursor / cols) + 1}, column ${(cursor % cols) + 1}: ${under}`}
      </span>
    </>
  );
};
