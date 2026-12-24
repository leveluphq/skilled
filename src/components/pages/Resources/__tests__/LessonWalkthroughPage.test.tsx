import * as React from 'react';
import { act, fireEvent, render, screen, cleanup, within } from '@testing-library/react';
import LessonWalkthroughPage from '../LessonWalkthroughPage';
import LessonSolutionLink from 'components/blocks/LessonSolutionLink/LessonSolutionLink';
import ThemeProvider from 'components/context/ThemeProvider';
import {
  LessonWalkthrough,
  getLessonWalkthrough,
  lessonWalkthroughs,
} from 'content/lesson-walkthroughs';
import { LANGUAGE_KEY } from 'utils/client/programmingLanguagePreference';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';

jest.mock('components/blocks/Head', () => () => null);
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children }: any) => React.cloneElement(children, { href }),
}));

const originalRunner = process.env.CODE_RUNNER;
beforeEach(() => {
  process.env.CODE_RUNNER = 'docker';
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
  if (originalRunner === undefined) delete process.env.CODE_RUNNER;
  else process.env.CODE_RUNNER = originalRunner;
});

/** Stands in for the compiled MDX, which receives its components as a prop. */
const Content = ({ languages, components: C }: { languages: string[]; components?: any }) => (
  <>
    <C.NextSteps />
    <C.LanguageTabs>
      {languages.map((language) => (
        <C.LanguagePanel language={language} key={language}>
          Code in {language}
        </C.LanguagePanel>
      ))}
    </C.LanguageTabs>
  </>
);
const show = (page: LessonWalkthrough) =>
  render(
    <LessonWalkthroughPage walkthrough={page} headings={[]} minutes={4}>
      <Content languages={page.languages} />
    </LessonWalkthroughPage>,
  );
const entity = (container: HTMLElement) =>
  JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!)[0];
const savedLanguage = () => window.localStorage.getItem(LANGUAGE_KEY);

const solutions = lessonWalkthroughs.filter((page) => !page.kind);

it('gives every solution one title, its own languages as subjects, and the original lesson', () => {
  for (const page of solutions) {
    const { container, unmount } = show(page);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(page.title);
    const data = entity(container);
    const names = page.languages.map(programmingLanguageLabel);
    expect([data.about].flat().map((item: { name: string }) => item.name)).toEqual(names);
    expect(data.inLanguage).toBe('en');
    expect(data.isAccessibleForFree).toBe(true);
    expect(data.isPartOf['@id']).toContain(`/course/${page.lesson}#lesson`);
    expect(screen.getAllByRole('link', { name: `Practice in ${names[0]}` })[0]).toHaveAttribute(
      'href',
      `/course/${page.lesson}`,
    );
    unmount();
  }
});

it('names the LeetCode problem a solution answers, and says when it only resembles it', () => {
  const { unmount } = show(getLessonWalkthrough('count-islands')!);
  expect(screen.getByText('LeetCode 200')).toBeInTheDocument();
  unmount();
  show(getLessonWalkthrough('three-moves')!);
  expect(screen.getByText('Similar to LeetCode 70, Climbing Stairs')).toBeInTheDocument();
});

it('keeps every language in the page and shows the one the reader picks', () => {
  show(getLessonWalkthrough('count-islands')!);
  const tabs = within(screen.getByRole('tablist', { name: 'Programming language' }));
  expect(tabs.getAllByRole('tab')).toHaveLength(10);
  expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(10);
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in python');
  expect(savedLanguage()).toBeNull();

  fireEvent.click(tabs.getByRole('tab', { name: 'Java' }));
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in java');
  expect(tabs.getByRole('tab', { selected: true })).toHaveTextContent('Java');
  expect(window.location.hash).toBe('#java');
  expect(savedLanguage()).toBe(JSON.stringify('JAVA'));
  expect(screen.getAllByRole('link', { name: 'Practice in Java' })).toHaveLength(2);

  fireEvent.keyDown(tabs.getByRole('tab', { name: 'Java' }), { key: 'ArrowRight' });
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in cpp');
  expect(tabs.getByRole('tab', { name: 'C++' })).toHaveFocus();
});

it('opens the language in the link before the saved one, and follows later links', () => {
  window.localStorage.setItem(LANGUAGE_KEY, JSON.stringify('RUST'));
  const page = getLessonWalkthrough('count-islands')!;
  const { unmount } = show(page);
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in rust');
  unmount();

  window.history.replaceState(null, '', '#go');
  show(page);
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in go');
  expect(savedLanguage()).toBe(JSON.stringify('RUST'));
  window.history.replaceState(null, '', '#short-answer');
  act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in go');
  window.history.replaceState(null, '', '#swift');
  act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Code in swift');
});

it('does not force an unavailable Java runtime when opening the normal exercise', () => {
  process.env.CODE_RUNNER = 'system';
  window.history.replaceState(null, '', '#java');
  show(getLessonWalkthrough('count-islands')!);
  expect(screen.queryByRole('link', { name: 'Practice in Java' })).not.toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('link', { name: 'Open the exercise' })[0]);
  expect(savedLanguage()).toBeNull();
  expect(
    screen.getByText(/The online editor runs JavaScript, TypeScript, Python/),
  ).toBeInTheDocument();
});

it.each([
  ['count-islands', ['/course/count-islands/walkthrough']],
  ['target-two-sum', ['/course/target-two-sum/walkthrough']],
  ['arrays', []],
  ['unknown', []],
])('links the solution page from the %s lesson when it has one', (slug, paths) => {
  const { container } = render(
    <ThemeProvider>
      <LessonSolutionLink slug={slug} />
    </ThemeProvider>,
  );
  expect(
    Array.from(container.querySelectorAll('a')).map((link) => link.getAttribute('href')),
  ).toEqual(paths);
});
