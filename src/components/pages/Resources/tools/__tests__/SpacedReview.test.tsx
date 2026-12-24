import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { flashcards } from 'utils/shared/flashcards';
import SpacedReview from '../SpacedReview';

const key = 'skilled-pattern-review-v1';
const DAY = 86400000;
const page = (
  <ThemeProvider>
    <SpacedReview />
  </ThemeProvider>
);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const saved = () => JSON.parse(window.localStorage.getItem(key) || '{}');
const save = (records: object) => window.localStorage.setItem(key, JSON.stringify(records));

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/tools/leetcode-flashcards');
});
afterEach(() => jest.restoreAllMocks());

it('brings a card back later when you knew it and soon when you forgot it', () => {
  render(page);
  const [first, second, third] = flashcards;
  const before = Date.now();
  expect(screen.getByRole('heading', { level: 3, name: first.front })).toBeInTheDocument();
  press('Show the answer');
  press('Knew it: again in 1 day');
  expect(saved()[first.id].level).toBe(1);
  expect(saved()[first.id].due - before).toBeGreaterThanOrEqual(DAY);
  expect(screen.getByRole('heading', { level: 3, name: second.front })).toHaveFocus();
  press('Show the answer');
  press('Forgot it: again in 10 minutes');
  expect(saved()[second.id].level).toBe(0);
  expect(screen.getByRole('heading', { level: 3, name: third.front })).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: `All decks (${flashcards.length - 2})` }),
  ).toBeVisible();
});

it('reads the reviews that people saved on the old version of the page', () => {
  save({ 'next-warmer': { level: 3, due: 1 }, 'sorted-pair': { level: 2, due: Date.now() + DAY } });
  render(page);
  // The one that is due comes before the new cards.
  const warmer = flashcards.find(({ id }) => id === 'next-warmer')!;
  expect(screen.getByRole('heading', { level: 3, name: warmer.front })).toBeInTheDocument();
  press('Show the answer');
  expect(screen.getByRole('button', { name: 'Knew it: again in 14 days' })).toBeInTheDocument();
  expect(screen.getByText('Your review dates (2)')).toBeInTheDocument();
});

it('offers extra practice when nothing is due, and keeps the dates of cards you know', () => {
  const due = Date.now() + 3 * DAY;
  save(Object.fromEntries(flashcards.map(({ id }) => [id, { level: 2, due }])));
  render(page);
  press('Big O (0)');
  expect(screen.getByText('The next card comes back in 3 days.')).toBeInTheDocument();
  press('Go through all 21 anyway');
  press('Show the answer');
  press('Knew it');
  expect(saved()['cost-array-read']).toEqual({ level: 2, due });
  press('Show the answer');
  press('Forgot it: again in 10 minutes');
  expect(saved()['cost-array-front'].level).toBe(0);
  expect(screen.getByText('Extra practice · 19 left')).toBeInTheDocument();
});

it('downloads the chosen deck as a file for Anki', async () => {
  let file: Blob | undefined;
  URL.createObjectURL = jest.fn((blob: Blob) => {
    file = blob;
    return 'blob:cards';
  });
  URL.revokeObjectURL = jest.fn();
  const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  render(page);
  press('Edge cases and traps (18)');
  press('Download 18 cards for Anki');
  expect(click).toHaveBeenCalled();
  expect(file!.size).toBeGreaterThan(3000);
});

it('has the first card and every answer in the first HTML', () => {
  const holder = document.createElement('div');
  holder.innerHTML = renderToString(page);
  expect(holder).not.toHaveTextContent('Loading');
  for (const { front, back } of flashcards) {
    expect(holder.textContent).toContain(front);
    expect(holder.textContent).toContain(back[0]);
  }
});
