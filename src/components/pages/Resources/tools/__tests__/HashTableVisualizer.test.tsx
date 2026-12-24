import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import HashTableVisualizer, { parseKeys } from '../HashTableVisualizer';

const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const table = () => screen.getByRole('img', { name: /^Hash table/ }).getAttribute('aria-label');
/** Goes through every step, so that each one is drawn, and stops at the last. */
const finish = () => {
  const slider = screen.getByRole('slider', { name: 'Step' });
  for (let step = 0; step <= Number(slider.getAttribute('max')); step++)
    fireEvent.change(slider, { target: { value: String(step) } });
};
const load = () =>
  render(
    <ThemeProvider>
      <HashTableVisualizer />
    </ThemeProvider>,
  );

beforeEach(() => window.history.replaceState(null, '', '/tools/hash-table-visualizer'));
afterEach(() => jest.useRealTimers());

it('opens on a collision that waits to be played', () => {
  load();
  expect(table()).toContain('bucket 0 holds skilled, bucket 1 is empty');
  finish();
  expect(table()).toContain('bucket 0 holds skilled, covered, bucket 1 is empty');
  expect(screen.getByText(/5 keys \/ 8 buckets/, { selector: 'div' })).toBeInTheDocument();
});

it('plays an operation at once, and works on what the last one left', () => {
  jest.useFakeTimers();
  load();
  type('Key, or a few keys', '1, 9');
  press('Insert');
  for (let i = 0; i < 12; i++) act(() => void jest.advanceTimersByTime(800));
  expect(table()).toContain('bucket 1 holds 1, 9');
  type('Key, or a few keys', '1');
  press('Delete');
  press('Search');
  finish();
  expect(table()).toContain('bucket 1 holds 9');
  expect(screen.getByText(/so 1 isn't in the table/)).toBeInTheDocument();
});

it('turns down a bad key and a table that is too big to draw, and keeps the drawing', () => {
  load();
  const before = table();
  type('Key, or a few keys', 'cat, no!');
  press('Insert');
  expect(screen.getByRole('alert')).toHaveTextContent('"no!" can\'t be a key here');
  expect(table()).toBe(before);
  for (const letter of 'abcd') {
    const keys = Array.from('efghijkl', (other) => letter + other);
    type('Key, or a few keys', keys.join(' '));
    press('Insert');
  }
  expect(screen.getByRole('alert')).toHaveTextContent('The table would need 64 buckets');
  type('Key, or a few keys', '5');
  press('Search');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('puts the same keys in another kind of table', () => {
  load();
  press('Linear probing');
  finish();
  expect(table()).toContain('bucket 0 holds skilled, bucket 1 holds covered, bucket 2 holds dog');
  press('Delete, then search');
  finish();
  expect(table()).toContain('bucket 3 holds 3, bucket 4 had its key deleted, bucket 5 holds 19');
  expect(screen.getByText('Found 19 in bucket 5, after 3 looks.')).toBeInTheDocument();
});

it('shows the old table and the new one while it grows', () => {
  load();
  press('Make it grow');
  const slider = screen.getByRole('slider', { name: 'Step' });
  const last = Number(slider.getAttribute('max'));
  fireEvent.change(slider, { target: { value: String(last - 1) } });
  expect(screen.getByRole('img', { name: /^Old table/ })).toBeInTheDocument();
  finish();
  expect(screen.queryByRole('img', { name: /^Old table/ })).not.toBeInTheDocument();
  expect(table()).toContain('bucket 15');
});

it('opens with the keys and the method in its address', () => {
  window.history.replaceState(null, '', '?keys=8,16#quadratic-probing');
  load();
  finish();
  expect(table()).toContain('bucket 0 holds 8, bucket 1 holds 16');
});

it('reads words and numbers', () => {
  expect(parseKeys('cat, 007  Dog')).toEqual(['cat', '7', 'Dog']);
  expect(() => parseKeys(' , ')).toThrow('Enter a key first');
  expect(() => parseKeys('a b c d e f g h i j k l m')).toThrow('up to 12 keys');
});
