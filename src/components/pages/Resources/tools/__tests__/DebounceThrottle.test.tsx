import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import DebounceThrottle from '../DebounceThrottle';

beforeEach(() => {
  jest.useFakeTimers();
  window.history.replaceState(null, '', '/');
  render(
    <ThemeProvider>
      <DebounceThrottle />
    </ThemeProvider>,
  );
});
afterEach(() => jest.useRealTimers());

const pass = (ms: number) => act(() => void jest.advanceTimersByTime(ms));

it('opens on an example and follows the wait', () => {
  expect(
    screen.getByText(
      'In this example, 13 key presses led to 2 debounced calls and 6 throttled calls.',
    ),
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/^Wait/), { target: { value: '1500' } });
  expect(screen.getByText(/led to 1 debounced call and/)).toBeInTheDocument();
  fireEvent.click(screen.getAllByLabelText('trailing')[0]);
  expect(screen.getByRole('img', { name: /Debounce: never runs/ })).toBeInTheDocument();
});

it('shows what typing does, as it happens', () => {
  const box = screen.getByLabelText(/Type a few words/);
  for (const value of ['c', 'ca', 'cat']) {
    fireEvent.change(box, { target: { value } });
    pass(100);
  }
  expect(screen.getByRole('img', { name: 'Every event: 3 key presses' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Debounce: 0 runs' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Throttle: 1 run, last: "c"' })).toBeInTheDocument();
  pass(1500);
  expect(screen.getByRole('img', { name: 'Debounce: 1 run, last: "cat"' })).toBeInTheDocument();
  expect(screen.getByText('3 key presses led to 1 debounced call and 2 throttled calls.'));
});

it('counts presses, replays them and clears them', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Press' }));
  const button = screen.getByRole('button', { name: 'Press me fast' });
  fireEvent.click(button);
  pass(50);
  fireEvent.click(button);
  pass(2000);
  expect(screen.getByText(/^2 presses led to 1 debounced call/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Replay' }));
  expect(screen.getByRole('img', { name: 'Debounce: 0 runs' })).toBeInTheDocument();
  pass(2000);
  expect(screen.getByRole('img', { name: /Debounce: 1 run/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(screen.getByText('Nothing has happened yet.')).toBeInTheDocument();
});
