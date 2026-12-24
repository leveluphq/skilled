import * as React from 'react';
import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { headingId } from 'utils/shared/headings';
import { reactQuestions } from 'utils/shared/reactQuestions';
import AccessibleComponents from '../AccessibleComponents';
import Accordion from '../reactQuestions/Accordion';
import Autocomplete from '../reactQuestions/Autocomplete';
import FileExplorer from '../reactQuestions/FileExplorer';
import Modal from '../reactQuestions/Modal';
import StarRating from '../reactQuestions/StarRating';
import Stopwatch from '../reactQuestions/Stopwatch';
import Tabs from '../reactQuestions/Tabs';
import TicTacToe from '../reactQuestions/TicTacToe';
import TodoList from '../reactQuestions/TodoList';
import UserTable from '../reactQuestions/UserTable';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const type = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
const texts = (role: string) => screen.queryAllByRole(role).map((item) => item.textContent);

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const article = fs.readFileSync(
  path.resolve('src/content/resources/tools/react-coding-interview-questions.mdx'),
  'utf8',
);
const solutions = new Map(
  article
    .split(/^## /m)
    .filter((section) => section.includes('```jsx'))
    .map((section) => [section.split('\n')[0], section.match(/```jsx\n([\s\S]*?)```/)![1]]),
);

describe('the article', () => {
  /** The code without its types, comments and line breaks. */
  const plain = (code: string) =>
    ts
      .transpileModule(code.replace('import React, {', 'import {'), {
        compilerOptions: {
          jsx: ts.JsxEmit.Preserve,
          target: ts.ScriptTarget.ESNext,
          removeComments: true,
        },
        fileName: 'code.tsx',
      })
      .outputText.replace(/\s+/g, '')
      .replace(/,(?=[)\]}])/g, '');

  it('shows the code that runs in the tool', () => {
    const folder = path.resolve('src/components/pages/Resources/tools/reactQuestions');
    const live = fs
      .readdirSync(folder)
      .map((file) => fs.readFileSync(path.join(folder, file), 'utf8'));
    expect(solutions.size).toBe(reactQuestions.length);
    expect([...solutions.values()].map(plain).sort()).toEqual(live.map(plain).sort());
  });

  it('has a solution for every question, where the tool links to', () => {
    expect([...solutions.keys()]).toEqual(reactQuestions.map(({ name }) => `${name} in React`));
    for (const [, id] of article.matchAll(/\]\(#([^)]+)\)/g))
      expect([...solutions.keys()].map(headingId)).toContain(id);
  });
});

it('Stopwatch carries on after a stop and goes back to 0', () => {
  jest.useFakeTimers({ now: 0 });
  render(<Stopwatch />);
  const wait = (ms: number) => act(() => void jest.advanceTimersByTime(ms));
  const time = () => screen.getByRole('timer').textContent;
  click('Start');
  wait(1500);
  click('Stop');
  wait(5000);
  expect(time()).toBe('1.5 seconds');
  click('Start');
  wait(1000);
  expect(time()).toBe('2.5 seconds');
  click('Reset');
  wait(1000);
  expect(time()).toBe('0.0 seconds');
  expect(jest.getTimerCount()).toBe(0);
});

it('TodoList adds, ticks and deletes', () => {
  render(<TodoList />);
  for (const task of ['Milk', '   ', 'Bread']) {
    type('New task', task);
    click('Add');
  }
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  fireEvent.click(screen.getByLabelText('Bread'));
  expect(screen.getByText('1 left to do')).toBeInTheDocument();
  click('Delete Milk');
  expect(screen.getByLabelText('Bread')).toBeChecked();
  expect(screen.getByText('0 left to do')).toBeInTheDocument();
});

it('Accordion has one answer open at a time', () => {
  render(<Accordion />);
  const open = () =>
    screen.getAllByRole('button').map((item) => item.getAttribute('aria-expanded') === 'true');
  click('When will it arrive?');
  expect(screen.getByText('In two to four working days.')).toBeVisible();
  click('How can I pay?');
  expect(open()).toEqual([false, false, true]);
  expect(screen.getByText('In two to four working days.')).not.toBeVisible();
  click('How can I pay?');
  expect(open()).toEqual([false, false, false]);
});

it('StarRating shows the hover, then the saved rating', () => {
  render(<StarRating />);
  const stars = () => texts('button').join('');
  click('3 stars');
  fireEvent.mouseEnter(button('5 stars'));
  expect(stars()).toBe('★★★★★');
  fireEvent.mouseLeave(screen.getByRole('group'));
  expect(stars()).toBe('★★★☆☆');
  click('3 stars');
  expect(stars()).toBe('☆☆☆☆☆');
});

it('Tabs move with the keyboard', () => {
  render(<Tabs />);
  const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
  const tabs = screen.getAllByRole('tab');
  tabs[0].focus();
  press('ArrowLeft');
  expect(tabs[2]).toHaveFocus();
  expect(texts('tabpanel')).toEqual(['Easy to put up, even in the wind.']);
  press('ArrowRight');
  expect(tabs[0]).toHaveFocus();
  press('End');
  press('Home');
  press('a');
  expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
});

it('Modal opens again after the browser closed it', () => {
  // jsdom has no showModal. The real one was tried in a browser.
  const { prototype } = HTMLDialogElement;
  prototype.showModal = function showModal() {
    this.open = true;
  };
  prototype.close = function close() {
    if (this.open) this.dispatchEvent(new Event('close'));
    this.open = false;
  };
  render(<Modal />);
  const dialog = document.querySelector('dialog')!;
  click('Delete account');
  expect(dialog.open).toBe(true);
  act(() => dialog.close());
  click('Delete account');
  expect(dialog.open).toBe(true);
  click('Yes, delete it');
  expect(dialog.open).toBe(false);
  expect(screen.getByText('Account deleted.')).toBeInTheDocument();
});

it('FileExplorer opens folders inside folders', () => {
  render(<FileExplorer />);
  expect(screen.queryByText('App.js')).not.toBeInTheDocument();
  click(/src/);
  click(/components/);
  expect(screen.getByText('Button.js')).toBeInTheDocument();
  click(/src/);
  click(/src/);
  // The state of the inner folder went away with it, as the page says.
  expect(screen.queryByText('Button.js')).not.toBeInTheDocument();
});

it('TicTacToe finds a winner, also on the ninth move, and a draw', () => {
  render(<TicTacToe />);
  const play = (...moves: number[]) => {
    click('New game');
    for (const at of moves) fireEvent.click(screen.getAllByRole('button')[at]);
    return screen.getByRole('status').textContent;
  };
  expect(play(0, 0)).toBe('Next: O');
  expect(play(0, 3, 1, 4, 2, 5)).toBe('X wins');
  expect(play(0, 1, 2, 4, 3, 5, 7, 6, 8)).toBe('Draw');
  expect(play(0, 1, 2, 3, 4, 5, 7, 6, 8)).toBe('X wins');
});

it('UserTable sorts numbers as numbers, both ways, and searches', () => {
  render(<UserTable />);
  const names = () =>
    screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => row.firstChild!.textContent);
  expect(names()).toEqual(['Ade', 'Li', 'Mia', 'Noor']);
  click('age');
  expect(names()).toEqual(['Ade', 'Noor', 'Mia', 'Li']);
  click(/age/);
  expect(names()).toEqual(['Li', 'Mia', 'Noor', 'Ade']);
  type('Search', 'LI');
  expect(names()).toEqual(['Li', 'Mia']);
  type('Search', 'zz');
  expect(screen.getByText('Nobody matches “zz”.')).toBeInTheDocument();
});

it('Autocomplete ignores an old answer and works with the keyboard', async () => {
  jest.useFakeTimers();
  // The first search takes 800 ms and the second one 200 ms.
  jest.spyOn(Math, 'random').mockReturnValueOnce(1).mockReturnValue(0);
  render(<Autocomplete />);
  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });
  type('City', 'b');
  await wait(300);
  type('City', 'be');
  await wait(300);
  await wait(200);
  expect(texts('option')).toEqual(['Berlin', 'Bern', 'Bergen']);
  await wait(1000);
  expect(texts('option')).toEqual(['Berlin', 'Bern', 'Bergen']);
  const input = screen.getByRole('combobox');
  for (const key of ['ArrowDown', 'ArrowDown', 'Enter']) fireEvent.keyDown(input, { key });
  expect(input).toHaveValue('Bern');
  expect(texts('option')).toEqual([]);
  await wait(2000);
  expect(texts('option')).toEqual([]);
});

it('switches questions and remembers which ones you built', () => {
  const page = (
    <ThemeProvider>
      <AccessibleComponents />
    </ThemeProvider>
  );
  const { unmount } = render(page);
  click('Tabs');
  expect(screen.getByRole('heading', { name: '5. Tabs' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /compare it/ })).toHaveAttribute(
    'href',
    '#tabs-in-react',
  );
  click('I built this one');
  unmount();
  window.location.hash = '';
  render(page);
  expect(screen.getByRole('timer')).toBeInTheDocument();
  expect(button('Tabs ✓')).toBeInTheDocument();
});
