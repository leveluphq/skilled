import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import PathfindingVisualizer from '../PathfindingVisualizer';

const size = 17;
const mount = () =>
  render(
    <ThemeProvider>
      <PathfindingVisualizer />
    </ThemeProvider>,
  );
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const board = () => screen.getAllByRole('application')[0];
const toTheEnd = () => {
  const step = screen.getByRole('slider', { name: 'Step' });
  fireEvent.change(step, { target: { value: step.getAttribute('max') } });
};
/** Moves a pointer over the middle of each of these squares, as [row, column]. */
const stroke = (squares: [number, number][], pointerType = 'mouse') => {
  const send = (type: string, [row, col]: [number, number]) => {
    const event = new MouseEvent(type, {
      bubbles: true,
      clientX: (col + 0.5) * 10,
      clientY: (row + 0.5) * 10,
    });
    Object.assign(event, { pointerType });
    fireEvent(board(), event);
  };
  send('pointerdown', squares[0]);
  squares.slice(1).forEach((square) => send('pointermove', square));
  send('pointerup', squares[squares.length - 1]);
};

beforeEach(() => {
  jest
    .spyOn(SVGElement.prototype, 'getBoundingClientRect')
    .mockReturnValue({ left: 0, top: 0, width: size * 10, height: size * 10 } as DOMRect);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

it('plays a search until it has a path', () => {
  jest.useFakeTimers();
  mount();
  click('Play');
  act(() => {
    jest.advanceTimersByTime(500);
  });
  expect(screen.getByText(/^Check row/)).toBeInTheDocument();
  act(() => {
    jest.advanceTimersByTime(6000);
  });
  expect(
    screen.getByText(/^BFS checked \d+ squares and found a path of 22 steps/),
  ).toHaveTextContent('The cheapest path costs 24.');
  click('A*');
  toTheEnd();
  expect(screen.getByText(/^A\* checked/)).toHaveTextContent('costs 24. No path costs less.');
});

it('stays finished while someone draws, and finds the new path', () => {
  mount();
  click('Clear');
  toTheEnd();
  expect(screen.getByText(/a path of 12 steps/)).toBeInTheDocument();
  // A fast stroke from the top of the grid almost to the bottom.
  stroke([
    [0, 8],
    [15, 8],
  ]);
  expect(screen.getByText(/a path of 28 steps/)).toBeInTheDocument();
  stroke([
    [15, 8],
    [16, 8],
  ]);
  expect(screen.getByText(/a path of 26 steps/)).toBeInTheDocument();
  stroke([
    [8, 14],
    [8, 7],
  ]);
  expect(screen.getByText(/a path of 5 steps/)).toBeInTheDocument();
});

it('draws with a finger only when a drawing tool is on', () => {
  mount();
  click('Clear');
  toTheEnd();
  const wall: [number, number][] = [
    [0, 8],
    [16, 8],
  ];
  stroke(wall, 'touch');
  expect(screen.getByText(/a path of 12 steps/)).toBeInTheDocument();
  click('Walls');
  stroke(wall, 'touch');
  expect(screen.getByText(/There is no way through\./)).toBeInTheDocument();
});

it('works with the keyboard', () => {
  mount();
  click('Clear');
  toTheEnd();
  fireEvent.keyDown(board(), { key: 'ArrowRight' });
  expect(screen.getByText('Row 9, column 4: open')).toBeInTheDocument();
  fireEvent.keyDown(board(), { key: ' ' });
  expect(screen.getByText('Row 9, column 4: a wall')).toBeInTheDocument();
  expect(screen.getByText(/a path of 14 steps/)).toBeInTheDocument();
  fireEvent.keyDown(board(), { key: 'ArrowRight' });
  fireEvent.keyDown(board(), { key: 'a' });
  expect(screen.getByText(/a path of 10 steps/)).toBeInTheDocument();
});

it('compares all five searches on one maze', () => {
  mount();
  click('Maze');
  click('Compare all');
  toTheEnd();
  expect(screen.getAllByRole('application')).toHaveLength(5);
  const rows = screen.getAllByRole('row').slice(1);
  expect(rows).toHaveLength(5);
  const cheapest = (name: string) =>
    rows.find((row) => row.textContent!.startsWith(name))!.lastElementChild!.textContent;
  // A maze has no mud, so the path with the fewest steps is the cheapest.
  for (const name of ['BFS', 'Dijkstra', 'A*']) expect(cheapest(name)).toBe('Yes');
});
