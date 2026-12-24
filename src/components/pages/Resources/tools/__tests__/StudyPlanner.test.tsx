import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import ThemeProvider from 'components/context/ThemeProvider';
import { addDays, defaultPlanOptions } from 'utils/shared/studyPlan';
import { planStorageKey } from 'utils/shared/studyPlanFiles';
import StudyPlanner from '../StudyPlanner';

const page = (
  <ThemeProvider>
    <StudyPlanner />
  </ThemeProvider>
);
const stored = () => JSON.parse(window.localStorage.getItem(planStorageKey)!);
const twoSum = () => screen.getByRole('checkbox', { name: 'Solve: Two Sum, done' });

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers({ now: new Date(2026, 2, 2, 9) });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('has a full plan in the first HTML, with day numbers instead of dates', () => {
  const html = renderToString(page).replace(/<!-- -->/g, '');
  expect(html).toContain('Two Sum');
  expect(html).toContain('/course/target-two-sum/walkthrough#python');
  expect(html).toContain('Day 1, 95 minutes');
  expect(html).not.toContain('Jan 5');
});

it('changes the plan as you go, keeps ticks, and saves both', () => {
  render(page);
  expect(screen.getByText(/18 study days, 30 problems, 3 mock interviews/)).toBeInTheDocument();
  expect(screen.getByText(/Your interview is on Mon, Mar 23/)).toBeInTheDocument();
  fireEvent.click(twoSum());
  fireEvent.click(screen.getByRole('button', { name: '1 week' }));
  expect(screen.getByText(/Your interview is on Mon, Mar 9/)).toBeInTheDocument();
  expect(twoSum()).toBeChecked();
  expect(stored()).toMatchObject({ options: { start: '2026-03-02', days: 7 }, done: ['solve:1'] });

  fireEvent.change(screen.getByLabelText('Or pick the date'), { target: { value: '2026-03-30' } });
  expect(stored().options.days).toBe(28);
  fireEvent.click(screen.getByRole('button', { name: 'Trees' }));
  expect(stored().options.skip).toEqual(['javascript', 'trees']);
  expect(screen.queryByText('Solve: Validate Binary Search Tree')).not.toBeInTheDocument();
});

it('keeps the last good plan when an answer makes no sense', () => {
  render(page);
  fireEvent.change(screen.getByLabelText('Hours a week'), { target: { value: '' } });
  expect(screen.getByRole('alert')).toHaveTextContent('Choose from 1 to 40 hours a week.');
  expect(screen.getByText(/30 problems/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Hours a week'), { target: { value: '5' } });
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(stored().options.hoursPerWeek).toBe(5);
});

it('opens at this week and plans again from today', () => {
  window.localStorage.setItem(
    planStorageKey,
    JSON.stringify({
      options: { ...defaultPlanOptions, start: addDays('2026-03-02', -8), days: 28 },
      done: ['solve:1'],
    }),
  );
  render(page);
  expect(screen.getByRole('button', { name: 'Week 2' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Week 1' }));
  expect(twoSum()).toBeChecked();
  fireEvent.click(screen.getByRole('button', { name: 'Plan again from today' }));
  expect(screen.queryByRole('checkbox', { name: 'Solve: Two Sum, done' })).not.toBeInTheDocument();
  expect(screen.getByText(/You solved 1 problem before this plan/)).toBeInTheDocument();
  expect(stored().options).toMatchObject({ start: '2026-03-02', days: 20 });
});

it('works when the browser blocks storage, and says so', () => {
  for (const method of ['getItem', 'setItem'] as const)
    jest.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('blocked');
    });
  render(page);
  fireEvent.click(twoSum());
  expect(twoSum()).toBeChecked();
  expect(screen.getByRole('alert')).toHaveTextContent("can't save your ticks");
});
