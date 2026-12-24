import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import GraphTraversal from '../GraphTraversal';

const mount = () =>
  render(
    <ThemeProvider>
      <GraphTraversal />
    </ThemeProvider>,
  );
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (text: string) =>
  fireEvent.change(screen.getByLabelText('Your graph'), { target: { value: text } });
const text = () => (screen.getByLabelText('Your graph') as HTMLTextAreaElement).value;
const drawing = () => screen.getByRole('group', { name: /^A graph with/ });
const node = (name: string) =>
  within(drawing()).getByRole('button', { name: new RegExp(`^Node ${name}\\b`) });
const toTheEnd = () => {
  const step = screen.getByRole('slider', { name: 'Step' });
  fireEvent.change(step, { target: { value: step.getAttribute('max') } });
};

afterEach(() => {
  jest.useRealTimers();
  window.history.replaceState(null, '', '/');
});

it('opens on an example and plays it', () => {
  jest.useFakeTimers();
  mount();
  expect(screen.getByText('Put A in the queue and mark it as seen.')).toBeInTheDocument();
  click('Play');
  act(() => {
    jest.advanceTimersByTime(900);
  });
  expect(screen.getByText(/^Take A from the front of the queue/)).toBeInTheDocument();
  toTheEnd();
  expect(screen.getByText(/It visited A, B, C, D, E, F, G and H\./)).toBeInTheDocument();
});

it('draws a graph as it is typed, and keeps the last good one', () => {
  mount();
  type('X -> Y 4\nY -> Z 2\nX -> Z 9');
  click('Dijkstra');
  toTheEnd();
  expect(node('Z')).toHaveAccessibleName('Node Z, 6');
  fireEvent.change(screen.getByLabelText('Show the path to'), { target: { value: 'Z' } });
  expect(screen.getByText(/X → Y → Z\. Distance: 6\. It’s final\./)).toBeInTheDocument();
  type('X -> Y 4\nY -> Z -2');
  expect(screen.getByRole('alert')).toHaveTextContent('negative');
  expect(node('Z')).toBeInTheDocument();
});

it('connects two nodes that are clicked, and changes and removes an edge', () => {
  mount();
  type('A B\nB C');
  fireEvent.click(node('A'));
  fireEvent.click(node('C'));
  expect(text()).toBe('A B\nB C\nA C');
  fireEvent.change(screen.getByLabelText('Weight'), { target: { value: '7' } });
  expect(text()).toBe('A B 1\nB C 1\nA C 7');
  click('Remove edge');
  expect(text()).toBe('A B 1\nB C 1');
  fireEvent.keyDown(node('B'), { key: 'Enter' });
  click('Remove B');
  expect(text()).toBe('A\nC');
  click('Add a node');
  expect(text()).toBe('A\nC\nB');
});

it('moves a node with the arrow keys and leaves the others alone', () => {
  mount();
  const before = node('E').getAttribute('transform');
  const other = node('F').getAttribute('transform');
  fireEvent.keyDown(node('E'), { key: 'ArrowRight' });
  expect(node('E').getAttribute('transform')).not.toBe(before);
  expect(node('F').getAttribute('transform')).toBe(other);
  click('Tidy up');
  expect(node('E').getAttribute('transform')).toBe(before);
});

it('swaps an example that does not suit the algorithm, but never your own graph', () => {
  mount();
  click('Topological sort');
  expect(text()).toContain('Intro Data');
  type('A B\nB C');
  fireEvent.click(screen.getByLabelText('Directed'));
  expect(screen.getByText(/needs a directed graph/)).toBeInTheDocument();
  click('Add arrows to the edges');
  toTheEnd();
  expect(screen.getByText('Every node is placed. One valid order is A, B, C.')).toBeInTheDocument();
  expect(text()).toBe('A B\nB C');
});

it('opens a graph and an algorithm from a link', () => {
  window.history.replaceState(null, '', '/?graph=P+Q+3%3BQ+R+4&directed=1&start=Q#dijkstra');
  mount();
  expect(text()).toBe('P Q 3\nQ R 4');
  expect(screen.getByRole('heading', { name: 'Watch Dijkstra’s algorithm' })).toBeInTheDocument();
  toTheEnd();
  expect(node('R')).toHaveAccessibleName('Node R, 4');
  expect(node('P')).toHaveAccessibleName('Node P, ∞');
});
