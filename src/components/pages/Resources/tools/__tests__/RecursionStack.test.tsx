import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import RecursionStack from '../RecursionStack';

// jsdom has no workers, so run the code right here.
jest.mock('utils/client/runInWorker', () => ({
  // eslint-disable-next-line no-new-func
  runInWorker: async (body: string) => new Function(body)(),
}));

const mount = (hash = '') => {
  window.location.hash = hash;
  return render(
    <ThemeProvider>
      <RecursionStack />
    </ThemeProvider>,
  );
};
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const seek = (value: number) =>
  fireEvent.change(screen.getByRole('slider', { name: 'Step' }), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('steps through the tree and the call stack', () => {
  mount();
  expect(screen.getByRole('heading', { name: 'Fibonacci' })).toBeInTheDocument();
  expect(screen.getByText(/^Start with fib\(5\)/)).toBeInTheDocument();
  click('Next step');
  expect(screen.getByRole('img', { name: /^2 of 15 calls made/ })).toHaveAccessibleName(
    /fib\(5\), fib\(4\)/,
  );
  seek(30);
  expect(screen.getByText(/fib\(5\) is 5\. It took 15 calls/)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Call stack: empty' })).toBeInTheDocument();
});

it('plays by itself', () => {
  jest.useFakeTimers();
  mount();
  click('Play');
  act(() => {
    jest.advanceTimersByTime(800);
  });
  expect(screen.getByText('fib(5) calls fib(4) and waits for its answer.')).toBeInTheDocument();
  jest.useRealTimers();
});

it('takes another call, and keeps the last drawing when the call is wrong', () => {
  mount();
  type('Call to run', 'fib(3)');
  click('Run');
  expect(screen.getByRole('img', { name: /^1 of 5 calls/ })).toBeInTheDocument();
  type('Call to run', 'fib(three)');
  click('Run');
  expect(screen.getByRole('alert')).toHaveTextContent('Use numbers');
  expect(screen.getByRole('img', { name: /^1 of 5 calls/ })).toBeInTheDocument();
});

it('opens with the memo from a link', () => {
  mount('#memo');
  expect(screen.getByRole('button', { name: 'Memo is on' })).toBeInTheDocument();
  expect(screen.getByText(/Without the memo it takes 15/)).toBeInTheDocument();
});

it('opens an example from a link, and shows the board for N-Queens', () => {
  mount('#n-queens');
  seek(3);
  expect(
    screen.getByRole('img', { name: 'Board with queens in columns 0, 2' }),
  ).toBeInTheDocument();
  expect(screen.getByText(/dead end\. Go back to place\(4, \[0\]\)/)).toBeInTheDocument();
});

it("runs a reader's own function", async () => {
  mount('#custom');
  type(/^Your recursive function/, 'const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);');
  type('Call to run', 'gcd(12, 18);');
  click('Run');
  expect(await screen.findByRole('img', { name: /^1 of 4 calls/ })).toBeInTheDocument();
  type(/^Your recursive function/, 'def gcd(a, b):');
  click('Run');
  expect(await screen.findByRole('alert')).toHaveTextContent('JavaScript');
  expect(screen.getByRole('img', { name: /^1 of 4 calls/ })).toBeInTheDocument();
});
