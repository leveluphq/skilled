import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { outputChoices, outputQuestions, outputTopics } from 'utils/shared/javascriptOutputQuiz';
import JavaScriptOutputQuiz from '../JavaScriptOutputQuiz';

const quiz = (
  <ThemeProvider>
    <JavaScriptOutputQuiz />
  </ThemeProvider>
);
const choices = () =>
  within(screen.getByRole('group', { name: 'What does it print?' })).getAllByRole('button');
const pick = (question: (typeof outputQuestions)[number], output: string) =>
  fireEvent.click(choices()[outputChoices(question).indexOf(output)]);
beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/tools/javascript-output-questions');
});

it('explains an answer, scores a round and offers the missed questions again', () => {
  render(quiz);
  const topic = outputTopics[0];
  fireEvent.change(screen.getByLabelText('Topic'), { target: { value: topic.id } });
  topic.questions.forEach((question, at) => {
    const item = outputQuestions.find(({ id }) => id === question.id)!;
    expect(
      screen.getByRole('heading', { level: 2, name: `Question ${at + 1} of 6` }),
    ).toBeVisible();
    pick(item, at === 0 ? item.wrong[0] : item.output);
    expect(screen.getByText(at === 0 ? 'Not this time.' : 'Correct.')).toBeInTheDocument();
    choices().forEach((choice) => expect(choice).toBeDisabled());
    fireEvent.click(
      screen.getByRole('button', { name: at === 5 ? 'See your score' : 'Next question' }),
    );
  });
  expect(screen.getByRole('status')).toHaveTextContent('You got 5 of 6 right.');
  fireEvent.click(screen.getByRole('button', { name: 'Try the 1 you missed' }));
  expect(screen.getByRole('heading', { name: 'Question 1 of 1' })).toBeVisible();
});

it('filters by level and remembers what was solved', () => {
  const { unmount } = render(quiz);
  fireEvent.change(screen.getByLabelText('Level'), { target: { value: 'Hard' } });
  const hard = outputQuestions.filter(({ level }) => level === 'Hard');
  expect(screen.getByText(`Question 1 of ${hard.length}`)).toBeInTheDocument();
  pick(hard[0], hard[0].output);
  unmount();
  render(quiz);
  expect(screen.getByText('You have solved 1 of 60 so far.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: "Skip the ones I've solved" }));
  expect(screen.getByText('Question 1 of 59')).toBeInTheDocument();
});

it('opens the topic in the address', () => {
  window.history.replaceState(null, '', '#promises');
  render(quiz);
  expect(screen.getByLabelText('Topic')).toHaveValue('promises');
});

it('has every question with its answer in the first HTML', () => {
  const page = document.createElement('div');
  page.innerHTML = renderToString(quiz);
  expect(page.querySelectorAll('h3')).toHaveLength(outputTopics.length);
  const answers = Array.from(page.querySelectorAll('details'), (item) => item.textContent);
  expect(answers).toHaveLength(outputQuestions.length);
  outputQuestions.forEach(({ code, output, why }, at) => {
    expect(answers[at]).toContain(code);
    expect(answers[at]).toContain(output);
    expect(answers[at]).toContain(why.replace(/`/g, ''));
  });
});
