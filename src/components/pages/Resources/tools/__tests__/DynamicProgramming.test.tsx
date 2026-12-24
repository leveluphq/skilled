import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import DynamicProgramming from '../DynamicProgramming';

const mount = (hash = '') => {
  window.location.hash = hash;
  return render(
    <ThemeProvider>
      <DynamicProgramming />
    </ThemeProvider>,
  );
};
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const seek = (value: number) =>
  fireEvent.change(screen.getByRole('slider', { name: 'Step' }), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('plays the knapsack table and ends with the items', () => {
  jest.useFakeTimers();
  mount();
  expect(screen.getByRole('heading', { name: '0/1 knapsack' })).toBeInTheDocument();
  click('Play');
  act(() => {
    jest.advanceTimersByTime(800);
  });
  expect(screen.getByRole('region', { name: /^Table with 13 of 40/ })).toBeInTheDocument();
  jest.useRealTimers();
  seek(99);
  expect(screen.getByText('The best value that fits is 9.')).toBeInTheDocument();
  expect(screen.getByText('Item 3 (weight 4, value 5)')).toBeInTheDocument();
  expect(screen.getByText('Item 2 (weight 3, value 4)')).toBeInTheDocument();
});

it('goes to the step that filled in the cell you pick', () => {
  mount('#climbing-stairs');
  seek(99);
  fireEvent.click(screen.getByText('5', { selector: 'td > div' }));
  expect(
    screen.getByText(/^The last move onto stair 4 came from stair 3 or stair 2/),
  ).toBeInTheDocument();
});

it('takes new input, and keeps the last table when the input is wrong', () => {
  mount('#edit-distance');
  type('From', 'cat');
  type('To', 'cut');
  click('Use my input');
  seek(99);
  expect(screen.getByText('It takes 1 edit to turn cat into cut.')).toBeInTheDocument();
  type('To', 'a word with spaces');
  click('Use my input');
  expect(screen.getByRole('alert')).toHaveTextContent('no spaces');
  expect(screen.getByText('It takes 1 edit to turn cat into cut.')).toBeInTheDocument();
});

it('changes the problem and its address together', () => {
  mount();
  click('LCS');
  expect(screen.getByRole('heading', { name: /^Longest common subsequence/ })).toBeInTheDocument();
  expect(window.location.hash).toBe('#lcs');
});
