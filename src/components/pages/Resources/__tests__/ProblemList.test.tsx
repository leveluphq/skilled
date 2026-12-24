import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import problems from 'content/resources/problems.json';
import ProblemList, { leetcodeUrl } from '../ProblemList';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href }: { children: React.ReactElement; href: string }) =>
    React.cloneElement(children, { href }),
}));

const list = (
  <ThemeProvider>
    <ProblemList />
  </ThemeProvider>
);

describe('ProblemList', () => {
  beforeEach(() => window.localStorage.clear());

  it('has every problem on the page before anyone picks a topic', () => {
    const { container } = render(list);
    expect(container.querySelectorAll('li')).toHaveLength(problems.length);
    expect(container.querySelectorAll('li:not([hidden])')).toHaveLength(20);
    fireEvent.click(screen.getByRole('button', { name: `Show all ${problems.length} problems` }));
    expect(container.querySelectorAll('li[hidden]')).toHaveLength(0);
  });

  it('filters by topic and level', () => {
    const { container } = render(list);
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'trees' } });
    fireEvent.change(screen.getByLabelText('Level'), { target: { value: 'Hard' } });
    const hard = problems.filter(
      ({ topics, level }) => topics.includes('trees') && level === 'Hard',
    );
    expect(container.querySelectorAll('li:not([hidden])')).toHaveLength(hard.length);
  });

  it('remembers what was done', () => {
    const { unmount } = render(list);
    fireEvent.click(screen.getByLabelText('Done: Two Sum'));
    unmount();
    render(list);
    expect(screen.getByLabelText('Done: Two Sum')).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent(`You have done 1 of ${problems.length}`);
  });

  it('links to our solution, or to the problem on LeetCode', () => {
    render(list);
    expect(screen.getByRole('link', { name: 'Two Sum' })).toHaveAttribute(
      'href',
      '/course/target-two-sum/walkthrough',
    );
    expect(leetcodeUrl('Pow(x, n)')).toBe('https://leetcode.com/problems/powx-n/');
    expect(leetcodeUrl('Two Sum II - Input Array Is Sorted')).toBe(
      'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
    );
  });
});
