import * as React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import LinkedListPointers, { parseList } from '../LinkedListPointers';

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const drawing = () => screen.getByRole('img').getAttribute('aria-label');
/** Goes through every step, so that each one is drawn, and stops at the last. */
const finish = () => {
  const slider = screen.getByRole('slider', { name: 'Step' });
  for (let step = 0; step <= Number(slider.getAttribute('max')); step++)
    fireEvent.change(slider, { target: { value: String(step) } });
};

beforeEach(() => {
  window.location.hash = '';
  render(
    <ThemeProvider>
      <LinkedListPointers />
    </ThemeProvider>,
  );
});
afterEach(() => jest.useRealTimers());

it('opens on an insertion that waits to be played', () => {
  expect(screen.getByRole('heading', { name: 'Insert into a linked list' })).toBeInTheDocument();
  expect(drawing()).toBe(
    '3 points to 8, 8 points to 5, 5 points to 1, 1 points to 9, 9 points to null. head is at 3.',
  );
  finish();
  expect(drawing()).toContain('8 points to 7, 7 points to 5');
});

it('plays an operation as soon as its button is pressed, and runs the next one on the result', () => {
  jest.useFakeTimers();
  type('Value', '4');
  press('At head');
  expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  for (let i = 0; i < 20; i++) act(() => void jest.advanceTimersByTime(800));
  expect(drawing()).toMatch(/^4 points to 3, 3 points to 8/);
  press('At tail');
  press('At tail');
  finish();
  expect(drawing()).toContain('9 points to 4, 4 points to 4, 4 points to null');
});

it('leaves the list alone until a waiting operation is played', () => {
  press('Reverse');
  press('Delete');
  type('Value', '3');
  press('This value');
  finish();
  expect(drawing()).toMatch(/^8 points to 5, 5 points to 1, 1 points to 9/);
});

it('takes a list of your own and keeps the last good one after bad input', () => {
  type('Your list', '10 20, 30');
  press('Use my list');
  expect(drawing()).toMatch(/^10 points to 20, 20 points to 30, 30 points to null/);
  type('Your list', '1, two');
  press('Use my list');
  expect(screen.getByRole('alert')).toHaveTextContent('whole numbers from -99 to 999');
  type('Index', '9');
  press('At index');
  expect(screen.getByRole('alert')).toHaveTextContent('from 0 to 3 as the index');
  expect(drawing()).toMatch(/^10 points to 20/);
});

it('works on an empty list in every tab', () => {
  press('Empty list');
  for (const tab of ['Delete', 'Search', 'Reverse', 'Middle', 'Cycle', 'Nth from end', 'Merge']) {
    press(tab);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  }
  press('Nth from end');
  press('Remove it');
  finish();
  expect(screen.getByText(/nothing to delete/)).toBeInTheDocument();
});

it('opens the operation in the address, and draws the cycle that was picked', () => {
  act(() => {
    window.location.hash = '#cycle';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  fireEvent.change(screen.getByLabelText('The last node points at'), { target: { value: '0' } });
  expect(drawing()).toContain('9 points to 3');
  finish();
  expect(screen.getByText(/They meet at 3/)).toBeInTheDocument();
});

it('reads lists', () => {
  expect(parseList(' 3, -8  12 ')).toEqual([3, -8, 12]);
  expect(parseList('')).toEqual([]);
  expect(() => parseList('1.5')).toThrow();
  expect(() => parseList('1000')).toThrow();
  expect(() => parseList(Array(17).fill(1).join(' '))).toThrow('up to 16');
});

it('opens with the list in its address', () => {
  cleanup();
  window.history.replaceState(null, '', '?list=4,2#reverse');
  render(
    <ThemeProvider>
      <LinkedListPointers />
    </ThemeProvider>,
  );
  expect(screen.getByLabelText('Your list')).toHaveValue('4, 2');
  finish();
  expect(drawing()).toContain('2 points to 4');
});
