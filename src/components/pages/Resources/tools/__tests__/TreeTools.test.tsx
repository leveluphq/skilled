import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import { layoutTree, TreeLike } from 'utils/shared/treeLayout';
import HeapVisualizer from '../HeapVisualizer';
import SearchTreeVisualizer from '../SearchTreeVisualizer';
import TreeTraversal from '../TreeTraversal';

const mount = (component: React.ReactElement) => render(<ThemeProvider>{component}</ThemeProvider>);
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const drawing = () => screen.getByRole('img').getAttribute('aria-label');
/** Lets the player run to the last step, one timer at a time. */
const finish = () => {
  while (screen.queryByRole('button', { name: 'Pause' }))
    act(() => {
      jest.advanceTimersByTime(2000);
    });
};

beforeEach(() => {
  jest.useFakeTimers();
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  jest.useRealTimers();
});

describe('tree traversal', () => {
  it('plays a traversal of the tree someone pastes, and keeps it when the input is wrong', () => {
    mount(<TreeTraversal />);
    type('Your tree (null for no child)', 'root = [3,9,20,null,null,15,7]');
    press('Draw');
    expect(drawing()).toContain('Level 2: 9, 20. Level 3: 15, 7.');
    press('Play');
    finish();
    expect(screen.getByText('Done. The output is 9, 3, 15, 20, 7.')).toBeInTheDocument();
    expect(screen.getByText('3 levels')).toBeInTheDocument();
    expect(screen.getByText('No. There is an empty spot before 15')).toBeInTheDocument();

    type('Your tree (null for no child)', '[1,null,null,2]');
    press('Draw');
    expect(screen.getByRole('alert')).toHaveTextContent('2 has no parent');
    expect(drawing()).toContain('Level 3: 15 (3), 7 (5).');
  });

  it('switches the order and the method', () => {
    mount(<TreeTraversal />);
    press('Postorder');
    press('Iterative');
    press('Play');
    finish();
    expect(screen.getByText('Done. The output is 1, 6, 3, 14, 10, 8.')).toBeInTheDocument();
    press('Level order');
    expect(window.location.hash).toBe('#level-order');
    expect(screen.queryByRole('button', { name: 'Iterative' })).toBeNull();
    press('Play');
    finish();
    expect(screen.getByText('[3, 10]')).toBeInTheDocument();
  });

  it('opens the tree in a shared link', () => {
    window.history.replaceState(null, '', '/tools/binary-tree-visualizer?tree=[1,2]#preorder');
    mount(<TreeTraversal />);
    expect(drawing()).toContain('Level 1: 1. Level 2: 2.');
  });
});

describe('search trees', () => {
  it('inserts, deletes and searches', () => {
    mount(<SearchTreeVisualizer />);
    type('Value', '65');
    press('Insert');
    finish();
    expect(drawing()).toContain('65');
    press('Search');
    finish();
    expect(screen.getByText('Found 65 after looking at 4 nodes.')).toBeInTheDocument();
    press('Delete');
    finish();
    expect(drawing()).not.toContain('65');
  });

  it('rejects a bad value and a bad list, and keeps the tree', () => {
    mount(<SearchTreeVisualizer />);
    const before = drawing();
    type('Value', '4.5');
    press('Insert');
    expect(screen.getByRole('alert')).toHaveTextContent('whole number');
    type('Numbers to insert, in order', '1, two');
    press('Build the tree');
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(drawing()).toBe(before);
  });

  it('shows an AVL tree with balance factors, and a rule that breaks until the rotation', () => {
    mount(<SearchTreeVisualizer />);
    press('AVL');
    expect(drawing()).toContain('50 (+1)');
    press('Play');
    let wasBroken = false;
    while (screen.queryByRole('button', { name: 'Pause' })) {
      act(() => {
        jest.advanceTimersByTime(800);
      });
      wasBroken = wasBroken || !!screen.queryByText('Broken');
    }
    expect(wasBroken).toBe(true);
    expect(screen.queryByText('Broken')).toBeNull();
    expect(screen.getByText(/Rotations in this run: 1/)).toBeInTheDocument();
  });

  it('keeps the values when the kind of tree changes', () => {
    mount(<SearchTreeVisualizer />);
    type('Numbers to insert, in order', '1, 2, 3');
    press('Build the tree');
    finish();
    expect(drawing()).toContain('Level 3: 3');
    press('Red-black');
    press('Play');
    finish();
    expect(drawing()).toContain('Level 1: 2 black. Level 2: 1 red, 3 red.');
  });

  it('compares 1 to 10 in all three', () => {
    mount(<SearchTreeVisualizer />);
    press('Compare');
    press('Play');
    finish();
    expect(
      screen.getByText(
        'Inserted 10. The plain search tree has 10 levels, the AVL tree 4 levels and the red-black tree 5 levels.',
      ),
    ).toBeInTheDocument();
  });

  it('clears the tree and starts again', () => {
    mount(<SearchTreeVisualizer />);
    press('Clear');
    expect(drawing()).toContain('Empty');
    press('Min');
    expect(screen.getByText('The tree is empty. Insert a value first.')).toBeInTheDocument();
    press('Insert');
    finish();
    expect(drawing()).toContain('Level 1: 65.');
  });
});

describe('heap', () => {
  it('inserts, removes and changes values', () => {
    mount(<HeapVisualizer />);
    type('Value', '1');
    press('Insert');
    finish();
    expect(screen.getByRole('button', { name: 'Index 0, value 1' })).toBeInTheDocument();
    press('Remove top');
    finish();
    expect(screen.getByRole('button', { name: 'Index 0, value 4' })).toBeInTheDocument();
    expect(screen.getByText('Taken out so far')).toBeInTheDocument();

    press('Index 1, value 9');
    expect(screen.getByText('Index 1 holds 9')).toBeInTheDocument();
    expect(screen.getByText('2 × 1 + 2 = 4')).toBeInTheDocument();
    type('Value', '99');
    press('Change index 1');
    finish();
    expect(screen.queryByRole('button', { name: 'Index 1, value 9' })).toBeNull();
    expect(screen.queryByText('Broken')).toBeNull();
  });

  it('builds a max heap from numbers, and rejects bad ones', () => {
    mount(<HeapVisualizer />);
    press('Max heap');
    type('Numbers in any order', '3, 8, x');
    press('Heapify');
    expect(screen.getByRole('alert')).toHaveTextContent('whole numbers');
    type('Numbers in any order', '3, 8, 5');
    press('Heapify');
    finish();
    expect(screen.getByRole('button', { name: 'Index 0, value 8' })).toBeInTheDocument();
    press('Insert one at a time');
    finish();
    expect(screen.getByRole('button', { name: 'Index 0, value 8' })).toBeInTheDocument();
  });
});

describe('the layout', () => {
  it('never puts two nodes of a level closer than one column, whatever the shape', () => {
    let seed = 5;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let round = 0; round < 200; round++) {
      const nodes: TreeLike[] = [{ id: 0, left: null, right: null }];
      while (nodes.length < 1 + round / 5) {
        const parent = nodes[Math.floor(random() * nodes.length)];
        const side = random() < 0.5 ? 'left' : 'right';
        if (!parent[side])
          nodes.push((parent[side] = { id: nodes.length, left: null, right: null }));
      }
      const places = layoutTree(nodes[0]);
      expect(places.size).toBe(nodes.length);
      const rows: number[][] = [];
      places.forEach(({ x, y }) => (rows[y] = [...(rows[y] || []), x]));
      const gaps = rows.flatMap((row) =>
        row
          .sort((a, b) => a - b)
          .slice(1)
          .map((x, at) => x - row[at]),
      );
      expect(Math.min(1, ...gaps)).toBeCloseTo(1);
      expect(Math.min(...rows.flat())).toBeCloseTo(0);
      for (const { id, left, right } of nodes) {
        if (left) expect(places.get(left.id)!.x).toBeLessThan(places.get(id)!.x);
        if (right) expect(places.get(right.id)!.x).toBeGreaterThan(places.get(id)!.x);
      }
    }
  });
});
