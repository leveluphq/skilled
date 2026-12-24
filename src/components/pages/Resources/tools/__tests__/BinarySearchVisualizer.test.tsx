import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import BinarySearchVisualizer, { parseInput } from '../BinarySearchVisualizer';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  render(
    <ThemeProvider>
      <BinarySearchVisualizer />
    </ThemeProvider>,
  );
});

it('steps through a search and plays a new one', () => {
  jest.useFakeTimers();
  expect(screen.getByText('Look for 58. It can be anywhere in these 15 values.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(screen.getByText('The middle is index 7. Its value 40 is smaller than 58.')).toBeVisible();
  fireEvent.change(screen.getByLabelText('Sorted numbers'), { target: { value: '9, 1, 5' } });
  fireEvent.change(screen.getByLabelText('Look for'), { target: { value: '5' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  act(() => void jest.advanceTimersByTime(5000));
  expect(screen.getByText('The middle is index 1, and it holds 5. Found it.')).toBeVisible();
  jest.useRealTimers();
});

it('keeps the last search when the input is wrong', () => {
  fireEvent.change(screen.getByLabelText('Sorted numbers'), { target: { value: '1, two' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  expect(screen.getByRole('alert')).toHaveTextContent('whole numbers from -999 to 999');
  expect(screen.getByRole('img', { name: /^15 values/ })).toBeInTheDocument();
});

it('switches to versions, which have their own form', () => {
  fireEvent.click(screen.getByRole('button', { name: 'First bad version' }));
  expect(screen.getByLabelText('How many versions')).toHaveValue('16');
  expect(window.location.hash).toBe('#bad-version');
});

it('reads each kind of input', () => {
  expect(parseInput('sorted', '3 1 2', '2').values).toEqual([1, 2, 3]);
  expect(parseInput('rotated', '6, 7, 9, 1, 3', '9').values).toEqual([6, 7, 9, 1, 3]);
  expect(parseInput('rotated', '1, 2, 3', '9').values).toEqual([1, 2, 3]);
  expect(() => parseInput('rotated', '3, 1, 2, 0', '1')).toThrow('start over once');
  expect(() => parseInput('rotated', '3, 3, 1', '1')).toThrow('start over once');
  expect(() => parseInput('versions', '5', '6')).toThrow('one of them');
  expect(() => parseInput('sorted', '1, 2', '')).toThrow('one whole number');
});
