import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import ThemeProvider from 'components/context/ThemeProvider';
import { mockQuestions, mockStorageKey } from 'utils/shared/mockInterviews';
import InterviewRehearsal from '../InterviewRehearsal';

const page = (
  <ThemeProvider>
    <InterviewRehearsal />
  </ThemeProvider>
);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const wait = (seconds: number) => act(() => void jest.advanceTimersByTime(seconds * 1000));
const timeLeft = () => screen.getByLabelText('Time left').textContent;

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2026-12-24T12:00:00Z') });
  window.localStorage.clear();
  window.location.hash = '';
});
afterEach(() => jest.useRealTimers());

it('has every question and its answers in the first HTML', () => {
  const html = renderToString(page)
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"');
  for (const { prompt, fast, followUps } of mockQuestions)
    for (const text of [prompt, fast.how, ...followUps.map(({ answer }) => answer)])
      expect(html).toContain(text);
});

it('runs a whole interview, from the first question to the score', () => {
  window.location.hash = '#valid-brackets';
  render(page);
  click('Start the interview');
  expect(timeLeft()).toBe('45:00');
  click("Hear the interviewer's replies");
  fireEvent.click(screen.getByRole('checkbox', { name: /Is empty text valid/ }));
  wait(65);
  expect(timeLeft()).toBe('43:55');
  expect(screen.getByText('3:55 for this stage')).toBeInTheDocument();

  click("I've asked my questions");
  expect(screen.getByRole('heading', { name: '2. Plan' })).toHaveFocus();
  click(/a nudge/);
  click(/a direction/);
  wait(11 * 60);
  expect(screen.getByText('1:00 over for this stage')).toBeInTheDocument();
  expect(screen.getByText(/You're over the time for this stage/)).toBeInTheDocument();

  click('My plan is ready');
  click('Pause');
  wait(600);
  expect(timeLeft()).toBe('32:55');
  click('Go on');
  wait(5);
  expect(timeLeft()).toBe('32:50');
  click('My code is done');
  click("Show the interviewer's test cases");
  click("I've tested it");
  click('Check the cost');
  click('Finish and score myself');

  expect(screen.getByText('You asked 1 of the 4 questions.')).toBeInTheDocument();
  expect(screen.getByRole('row', { name: 'Plan 10:00 11:00' })).toBeInTheDocument();
  // Two hints, so problem solving can't be a 4.
  const radios = screen.getAllByRole('radio');
  expect(radios[7]).toBeDisabled();
  expect(screen.getByRole('button', { name: 'See my result' })).toBeDisabled();
  for (const at of [2, 6, 10, 12, 18]) fireEvent.click(radios[at]);
  click('See my result');
  expect(screen.getByRole('heading', { name: 'You scored 13 out of 20' })).toHaveFocus();
  expect(screen.getByText(/Write three edge cases/)).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem(mockStorageKey)!)).toMatchObject([
    { id: 'valid-brackets', scores: [3, 3, 3, 1, 3] },
  ]);

  click('Do another one');
  expect(
    screen.getByRole('row', { name: 'Valid Parentheses 13 of 20 Testing' }),
  ).toBeInTheDocument();
});

it('picks a question you have not had, and ignores broken saved results', () => {
  const easyTrees = { id: 'binary-tree-max-depth', at: 1, scores: [1, 2, 3, 4, 4] };
  window.localStorage.setItem(
    mockStorageKey,
    JSON.stringify([easyTrees, { id: 'gone' }, null, { ...easyTrees, scores: [9] }]),
  );
  render(page);
  expect(screen.getAllByRole('row')).toHaveLength(2);
  fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'Trees' } });
  jest.spyOn(Math, 'random').mockReturnValue(0);
  click('Start the interview');
  expect(screen.getAllByText('Is this binary tree a binary search tree?').length).toBe(2);
  click('Leave this interview');

  fireEvent.change(screen.getByLabelText('Level'), { target: { value: 'Easy' } });
  fireEvent.change(screen.getByLabelText('Topic'), {
    target: { value: 'Graphs and backtracking' },
  });
  expect(screen.getByRole('button', { name: 'Start the interview' })).toBeDisabled();
});
