import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { complexityQuestions } from 'utils/shared/complexityQuiz';
import { patternQuestions } from 'utils/shared/patternQuiz';
import { pickQuestions } from 'utils/shared/quiz';
import ComplexityPractice from '../ComplexityPractice';
import PatternQuiz from '../PatternQuiz';

const complexity = (
  <ThemeProvider>
    <ComplexityPractice />
  </ThemeProvider>
);
const pattern = (
  <ThemeProvider>
    <PatternQuiz />
  </ThemeProvider>
);
const choose = (choice: string) =>
  fireEvent.click(
    within(screen.getByRole('group', { name: /fits best|solves it/ })).getByText(choice),
  );
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/tools/leetcode-patterns-quiz');
});

it('explains the answers, scores the round and asks the missed questions again', () => {
  render(pattern);
  const topic = 'Searching and sorting';
  fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'searching-and-sorting' } });
  const round = pickQuestions(patternQuestions, topic, '');
  round.forEach((question, at) => {
    const { answer, choices, title } = question as (typeof patternQuestions)[number];
    expect(screen.getByRole('heading', { name: `Question ${at + 1} of 5` })).toBeInTheDocument();
    const wrong = choices.find((choice) => choice !== answer)!;
    choose(at ? answer : wrong);
    // A second click can't change the answer.
    choose(answer);
    expect(
      screen.getByText(at ? 'Correct.' : `Not this time. The answer is ${answer}.`).parentElement,
    ).toHaveTextContent(title);
    press(at === 4 ? 'See your score' : 'Next question');
  });
  expect(screen.getByText('You got 4 of 5 right.')).toBeInTheDocument();
  press('Retry the 1 you missed');
  expect(screen.getByRole('heading', { name: 'Question 1 of 1' })).toHaveFocus();
});

it('filters by level and skips what this browser has solved', () => {
  const { unmount } = render(complexity);
  fireEvent.change(screen.getByLabelText('Level'), { target: { value: 'Hard' } });
  const hard = pickQuestions(complexityQuestions, '', 'Hard');
  expect(screen.getByRole('heading', { name: `Question 1 of ${hard.length}` })).toBeInTheDocument();
  choose(hard[0].answer);
  unmount();
  render(complexity);
  press("Skip the 1 you've solved");
  expect(
    screen.getByRole('heading', { name: `Question 1 of ${complexityQuestions.length - 1}` }),
  ).toBeInTheDocument();
});

it('shows all code in the language the reader chose', () => {
  window.localStorage.setItem('@@skilled/preferred-language', '"JAVA"');
  render(complexity);
  const shown = () => document.querySelectorAll('pre:not([hidden])');
  expect(shown()).toHaveLength(complexityQuestions.length + 1);
  expect(shown()[0]).toHaveTextContent('int total(int[] nums)');
  fireEvent.click(screen.getAllByRole('button', { name: 'JavaScript' })[0]);
  expect(shown()[0]).toHaveTextContent('function total(nums)');
  expect(shown()[1]).toHaveTextContent('function');
  expect(window.localStorage.getItem('@@skilled/preferred-language')).toBe('"JAVASCRIPT"');
});

it('has every question and answer in the first HTML', () => {
  const text = (page: React.ReactElement) => {
    const holder = document.createElement('div');
    holder.innerHTML = renderToString(page);
    return holder.textContent!;
  };
  const complexityText = text(complexity);
  for (const { title, code, explanation } of complexityQuestions) {
    expect(complexityText).toContain(title);
    expect(complexityText).toContain(code!.java.trim());
    expect(complexityText).toContain(explanation[0].replace(/`/g, ''));
  }
  const patternText = text(pattern);
  for (const { title, whyNot } of patternQuestions)
    for (const part of [title, ...Object.values(whyNot)])
      expect(patternText).toContain(part.replace(/`/g, ''));
});
