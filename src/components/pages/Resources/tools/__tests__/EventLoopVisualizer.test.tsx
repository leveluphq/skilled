import * as React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import EventLoopVisualizer from '../EventLoopVisualizer';

const open = (hash = '') => {
  window.history.replaceState(null, '', `/${hash}`);
  render(
    <ThemeProvider>
      <EventLoopVisualizer />
    </ThemeProvider>,
  );
};
const run = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Run this code' }));
  const slider = await screen.findByLabelText('Step');
  fireEvent.change(slider, { target: { value: slider.getAttribute('max') } });
};
const printed = () => {
  const box = screen.getByRole('heading', { name: 'Console' }).parentElement as HTMLElement;
  return within(box)
    .queryAllByRole('listitem')
    .map(({ textContent }) => textContent);
};

it('waits for a guess, then runs the example', async () => {
  open();
  expect(printed()).toEqual([]);
  await run();
  expect(printed()).toEqual(['start', 'end', 'promise', 'timer']);
});

it('runs code that people type, and goes back to waiting when they change it', async () => {
  open();
  const code = screen.getByLabelText('JavaScript code');
  fireEvent.change(code, {
    target: { value: 'setTimeout(() => console.log(2));\nqueueMicrotask(() => console.log(1));' },
  });
  await run();
  expect(printed()).toEqual(['1', '2']);
  fireEvent.change(code, { target: { value: 'console.log(3);' } });
  expect(screen.getByRole('button', { name: 'Run this code' })).toBeVisible();
  expect(printed()).toEqual([]);
});

it.each([
  ['class A {}', "Line 1: this tool can't run classes"],
  ['const a = ;', 'Line 1: unexpected token'],
])('explains why it cannot run %s', async (code, message) => {
  open();
  fireEvent.change(screen.getByLabelText('JavaScript code'), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Run this code' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
});

it('opens a link to an example', () => {
  open('#promise-all');
  expect(screen.getByLabelText('JavaScript code')).toHaveDisplayValue(/Promise\.all/);
});

it('opens a link with your own code', () => {
  open(`#code=${encodeURIComponent('console.log("mine");')}`);
  expect(screen.getByLabelText('JavaScript code')).toHaveValue('console.log("mine");');
});

it('shows an example when a link was cut off', () => {
  open('#code=console.log(%2');
  expect(screen.getByRole('alert')).toHaveTextContent('cut off');
  expect(screen.getByLabelText('JavaScript code')).toHaveDisplayValue(/setTimeout/);
});
