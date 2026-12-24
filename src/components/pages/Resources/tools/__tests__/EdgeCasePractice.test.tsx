import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { bugs, plainCode } from 'utils/shared/findTheBug';
import EdgeCasePractice from '../EdgeCasePractice';

const tool = (
  <ThemeProvider>
    <EdgeCasePractice />
  </ThemeProvider>
);
const run = (typed: string) => {
  fireEvent.change(screen.getByRole('textbox'), { target: { value: typed } });
  fireEvent.click(screen.getByRole('button', { name: 'Run it' }));
};
beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/tools/find-the-bug');
});

it('takes an input, shows both answers, and asks for the line to blame', () => {
  const { unmount } = render(tool);
  run('3, 9, 4');
  expect(screen.getByText('It got that one right. Try another input.')).toBeInTheDocument();
  run('-1, x');
  expect(screen.getByRole('alert')).toHaveTextContent('Type whole numbers');
  run('-4, -9');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  const row = (label: string) => screen.getByText(label).nextSibling;
  expect(row('Right answer')).toHaveTextContent('-4');
  expect(row('This code gives')).toHaveTextContent('0');

  const lines = within(screen.getByRole('group', { name: 'Pick the line with the bug' }));
  fireEvent.click(lines.getByRole('button', { name: 'return best' }));
  expect(screen.getByText(/Not that one/)).toBeInTheDocument();
  fireEvent.click(lines.getByRole('button', { name: 'best = 0' }));
  expect(screen.getByRole('heading', { name: 'What went wrong' })).toBeInTheDocument();
  expect(screen.getByText('Easy. 1 of 18 solved.')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Fixed code' })).toHaveTextContent('best = nums[0]');

  fireEvent.click(screen.getByRole('button', { name: 'Next bug' }));
  expect(screen.getByRole('heading', { name: '2. Average' })).toBeInTheDocument();
  unmount();
  render(tool);
  expect(screen.getByRole('button', { name: '1. Largest number, solved' })).toBeInTheDocument();
});

it('gives a hint, and shows the answer without counting it as solved', () => {
  render(tool);
  fireEvent.click(screen.getByRole('button', { name: 'Hint' }));
  expect(screen.getByRole('status')).toHaveTextContent('Look at the value best starts with.');
  fireEvent.click(screen.getByRole('button', { name: 'Show the answer' }));
  expect(screen.getByRole('textbox')).toHaveValue('-5, -2');
  expect(screen.getByRole('heading', { name: 'What went wrong' })).toBeInTheDocument();
  expect(screen.getByText('Easy. 0 of 18 solved.')).toBeInTheDocument();
});

it('opens the bug in the address, in either language', () => {
  window.history.replaceState(null, '', '#coin-change');
  render(tool);
  expect(screen.getByRole('heading', { name: '18. Coin change' })).toBeInTheDocument();
  const code = screen.getByRole('region', { name: 'The code with a bug' });
  expect(code).toHaveTextContent('def fewest_coins');
  fireEvent.click(screen.getByRole('button', { name: 'JavaScript' }));
  expect(code).toHaveTextContent('function fewestCoins');
});

it('has every bug with its fix in the first HTML', () => {
  const page = document.createElement('div');
  page.innerHTML = renderToString(tool);
  const answers = Array.from(page.querySelectorAll('details'), (item) => item.textContent);
  bugs.forEach((bug, at) => {
    expect(answers[at]).toContain(plainCode(bug.python.broken));
    expect(answers[at]).toContain(plainCode(bug.javascript.fixed));
    expect(answers[at]).toContain(bug.why.replace(/`/g, ''));
  });
});
