import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import StackQueueVisualizer from '../StackQueueVisualizer';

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
      <StackQueueVisualizer />
    </ThemeProvider>,
  );
});
afterEach(() => jest.useRealTimers());

it('opens on a push that waits to be played, then offers the next letter', () => {
  expect(drawing()).toBe('Stack from bottom to top: A, B, C. D is outside it.');
  finish();
  expect(drawing()).toBe('Stack from bottom to top: A, B, C, D.');
  expect(screen.getByLabelText('Value')).toHaveValue('E');
});

it('plays each button at once, and takes items from the top', () => {
  jest.useFakeTimers();
  type('Value', 'x1');
  press('Push');
  for (let i = 0; i < 5; i++) act(() => void jest.advanceTimersByTime(800));
  expect(drawing()).toBe('Stack from bottom to top: A, B, C, x1.');
  press('Pop');
  press('Pop');
  finish();
  expect(drawing()).toBe('Stack from bottom to top: A, B. C is outside it.');
  for (let i = 0; i < 3; i++) press('Pop');
  expect(screen.getByText(/stack underflow/)).toBeInTheDocument();
});

it('turns down a bad value and a ninth item, and keeps the drawing', () => {
  const before = drawing();
  type('Value', 'too long');
  press('Push');
  expect(screen.getByRole('alert')).toHaveTextContent('1 to 4 letters or digits');
  expect(drawing()).toBe(before);
  type('Value', '1');
  for (let i = 0; i < 6; i++) press('Push');
  expect(screen.getByRole('alert')).toHaveTextContent('holds 8 items');
});

it('takes from the front of a queue', () => {
  press('Queue');
  press('Dequeue');
  finish();
  expect(drawing()).toBe('B points to C, C points to null. front is at B, rear is at C.');
});

it('wraps a circular queue around the end of its array, and fills it', () => {
  press('Circular queue');
  finish();
  expect(drawing()).toContain('slot 0 holds G, slot 1 is free');
  expect(drawing()).toContain('front is 3 and rear is 0');
  for (let i = 0; i < 3; i++) press('Enqueue');
  expect(screen.getByText(/All 6 slots are taken/)).toBeInTheDocument();
  type('Slots', '4');
  expect(drawing()).toContain('A ring of 4 slots');
  press('Empty it');
  press('Dequeue');
  expect(screen.getByText(/underflow/)).toBeInTheDocument();
});

it('works at both ends of a deque', () => {
  press('Deque');
  press('Add front');
  finish();
  press('Remove rear');
  finish();
  expect(drawing()).toContain('slot 0 holds A, slot 1 holds B, slot 2 is free');
  expect(drawing()).toContain('slot 5 holds D');
});

it('checks brackets of your own', () => {
  press('Bracket checker');
  type('Text with brackets', '[(])');
  press('Check it');
  finish();
  expect(screen.getByText(/so the brackets are not balanced/)).toBeInTheDocument();
  type('Text with brackets', '('.repeat(41));
  press('Check it');
  expect(screen.getByRole('alert')).toHaveTextContent('up to 40');
  press('Code');
  finish();
  expect(screen.getByText(/It is balanced/)).toBeInTheDocument();
});
