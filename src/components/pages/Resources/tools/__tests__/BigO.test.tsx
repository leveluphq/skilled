import * as React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { codeShapes } from 'utils/shared/codeShapes';
import BigO from '../BigO';

/** Stands in for the browser's worker, which jsdom doesn't have. */
class FakeWorker {
  static steps: (n: number) => number;
  static error = '';
  onmessage: (event: { data: object }) => void = () => {};
  terminate = jest.fn();
  postMessage({ inputs }: { inputs: { kind: string; sizes: number[] }[] }) {
    setTimeout(() => {
      const send = (data: object) => this.onmessage({ data });
      if (FakeWorker.error) return send({ error: FakeWorker.error });
      inputs.forEach(({ kind, sizes }) => {
        // As with insertion sort, numbers in order take less work.
        const steps = kind === 'sorted' ? (n: number) => n : FakeWorker.steps;
        sizes.slice(0, 25).forEach((n) => send({ kind, n, steps: steps(n), threw: '' }));
        send({ kind, stopped: '', extraArguments: 0 });
      });
      send({ done: true });
    });
  }
}

const page = (
  <ThemeProvider>
    <BigO />
  </ThemeProvider>
);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const answer = () => document.querySelector('[data-answer]')?.textContent;

beforeEach(() => {
  FakeWorker.steps = (n) => n * n;
  FakeWorker.error = '';
  (window as any).Worker = FakeWorker;
});

it('measures the example, then the function people paste', async () => {
  render(page);
  await waitFor(() => expect(answer()).toBe('O(n²)'));
  press('Sorted: O(n)');
  expect(answer()).toBe('O(n)');

  FakeWorker.steps = (n) => 5 * n;
  fireEvent.change(screen.getByLabelText('Your function'), {
    target: { value: 'const f = (s) => s.length' },
  });
  fireEvent.change(screen.getByLabelText('Its first argument'), { target: { value: 'string' } });
  press('Find its Big O');
  await waitFor(() => expect(answer()).toBe('O(n)'));
  expect(screen.getByRole('button', { name: 'Random letters: O(n)' })).toBeInTheDocument();
});

it('explains an error and keeps the last result', async () => {
  render(page);
  await waitFor(() => expect(answer()).toBe('O(n²)'));
  const type = (value: string) =>
    fireEvent.change(screen.getByLabelText('Your function'), { target: { value } });

  FakeWorker.error = 'SyntaxError: Unexpected identifier';
  type('def f(nums):\n    return nums');
  press('Find its Big O');
  expect(await screen.findByRole('alert')).toHaveTextContent('looks like Python');
  type('const f = (n: number) => n');
  press('Find its Big O');
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('looks like TypeScript'));
  type('function f(nums) { return nums');
  press('Find its Big O');
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('never closed'));
  expect(answer()).toBe('O(n²)');
});

it('shows the steps for a size that people choose', async () => {
  render(page);
  const graph = within(screen.getByRole('region', { name: 'Big O graph and chart' }));
  const row = (label: string) => graph.getByRole('button', { name: label }).closest('tr');
  expect(row('O(n²)')).toHaveTextContent('400');
  fireEvent.click(graph.getByRole('button', { name: '1,000,000' }));
  expect(row('O(n²)')).toHaveTextContent('1 trillion2.8 hours');
  expect(row('O(2ⁿ)')).toHaveTextContent('a number with 301,030 digits');
  fireEvent.click(graph.getByRole('button', { name: 'O(n log n)' }));
  expect(graph.getByText(/19.9 million steps for n = 1,000,000/)).toBeInTheDocument();
  fireEvent.change(graph.getByLabelText('Your own n'), { target: { value: '1.5' } });
  expect(graph.getByRole('alert')).toHaveTextContent('Enter a whole number');
  expect(row('O(n²)')).toHaveTextContent('1 trillion');
  await waitFor(() => expect(answer()).toBe('O(n²)'));
});

it('lists common code in every language', async () => {
  render(page);
  for (const { name, growth } of codeShapes)
    expect(screen.getByRole('heading', { name: `${name} ${growth}` })).toBeInTheDocument();
  press('C++');
  expect(document.querySelector('#shapes ~ ul pre:not([hidden])')).toHaveTextContent(
    'for (int num',
  );
  await waitFor(() => expect(answer()).toBe('O(n²)'));
});
