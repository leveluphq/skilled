import catalog from 'content/resources/catalog.json';
import walkthroughs from 'content/lesson-walkthroughs/catalog.json';
import { complexityQuestions } from '../complexityQuiz';
import { flashcards } from '../flashcards';
import { patternQuestions } from '../patternQuiz';

it('has four choices, and says why the other three are worse', () => {
  expect(new Set(patternQuestions.map(({ id }) => id)).size).toBe(patternQuestions.length);
  for (const { choices, answer, whyNot, explanation } of patternQuestions) {
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain(answer);
    expect(Object.keys(whyNot)).toHaveLength(3);
    expect(Object.keys(whyNot)).not.toContain(answer);
    expect(explanation.join(' ').length).toBeGreaterThan(100);
  }
});

it('uses every pattern name as an answer, so a name alone rules nothing out', () => {
  const answers = new Set(patternQuestions.map(({ answer }) => answer));
  for (const { choices } of patternQuestions)
    for (const choice of choices) expect(answers).toContain(choice);
});

it('links the questions and cards to published pages', () => {
  const published = new Set([
    ...catalog.map(({ section, slug }) => `/${section}/${slug}`),
    ...walkthroughs.map(({ lesson, kind }) =>
      kind === 'concept' ? `/course/${lesson}` : `/course/${lesson}/walkthrough`,
    ),
    ...['python', 'java', 'cpp', 'javascript'].map((language) => `/interview-prep/${language}`),
  ]);
  for (const { id, link } of [...patternQuestions, ...complexityQuestions, ...flashcards])
    expect([id, published.has(link!.href.split('#')[0])]).toEqual([id, true]);
});
