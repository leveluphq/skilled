import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import WindowVisualizer, { parseWindowInput } from '../WindowVisualizer';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  render(
    <ThemeProvider>
      <WindowVisualizer />
    </ThemeProvider>,
  );
});

it('steps through the example and plays a new one', () => {
  jest.useFakeTimers();
  expect(screen.getByText(/^Add up the first 3/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(screen.getByText('7 comes in and 4 goes out: 5 + 7 - 4 = 8.')).toBeVisible();
  fireEvent.change(screen.getByLabelText('Numbers'), { target: { value: '5, 1, 9' } });
  fireEvent.change(screen.getByLabelText('Window size k'), { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Run it' }));
  for (let i = 0; i < 6; i++) act(() => void jest.advanceTimersByTime(5000));
  expect(screen.getByText('The best sum of 1 in a row is 9.')).toBeVisible();
  jest.useRealTimers();
});

it('keeps the last run when the input is wrong', () => {
  fireEvent.change(screen.getByLabelText('Window size k'), { target: { value: '9' } });
  fireEvent.click(screen.getByRole('button', { name: 'Run it' }));
  expect(screen.getByRole('alert')).toHaveTextContent('from 1 to 8, the number of values');
  expect(screen.getByRole('img', { name: /^4, -1, 2, 7/ })).toBeInTheDocument();
});

it('opens each problem with its own drawing and link', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Most water' }));
  expect(screen.getByLabelText('Wall heights')).toHaveValue('1, 8, 6, 2, 5, 4, 8, 3, 7');
  expect(screen.getByRole('img')).toHaveAccessibleName(/left is at 0, right is at 8/);
  expect(window.location.hash).toBe('#most-water');
});

it('reads each kind of input', () => {
  expect(parseWindowInput('longest-unique', 'a b a', '').values).toEqual(['a', ' ', 'b', ' ', 'a']);
  expect(parseWindowInput('pair-sum', '3 1 2', '4')).toEqual({ values: [1, 2, 3], goal: 4 });
  expect(() => parseWindowInput('shortest-sum', '1, -2', '4')).toThrow('from 1 to 99');
  expect(() => parseWindowInput('shortest-sum', '1, 2', '0')).toThrow('1 or more');
  expect(() => parseWindowInput('max-sum', '1, two', '1')).toThrow('whole numbers');
  expect(() => parseWindowInput('three-sum', '1 '.repeat(13), '')).toThrow('Enter 1 to 12');
});
