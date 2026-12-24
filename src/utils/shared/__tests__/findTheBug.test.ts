import { publicPaths } from 'utils/server/discovery';
import {
  bugs,
  codeLines,
  plainCode,
  readInput,
  runVersion,
  showValue,
  tryInput,
} from '../findTheBug';
import { runPythonOn } from './runCode';

const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);
const range = (length: number) => Array.from({ length }, (_, at) => at);
/** Slow, simple versions, written without looking at the ones on the page. */
const oracles: Record<string, (...input: any[]) => unknown> = {
  'largest-number': (nums) => Math.max(...nums),
  average: (nums) => (nums.length ? sum(nums) / nums.length : 0),
  'leap-year': (year) => new Date(Date.UTC(year + 400, 1, 29)).getUTCMonth() === 1,
  anagram: (a, b) => showValue([...a].sort()) === showValue([...b].sort()),
  'buy-and-sell': (prices: number[]) =>
    Math.max(0, ...prices.flatMap((buy, i) => prices.slice(i).map((sell) => sell - buy))),
  'two-sum': (nums: number[], target) =>
    nums.flatMap((a, i) => nums.flatMap((b, j) => (i < j && a + b === target ? [i, j] : []))),
  'valid-parentheses': (text: string) => {
    let last;
    do {
      last = text;
      text = text.replace(/\(\)|\[\]|\{\}/g, '');
    } while (text !== last);
    return text === '';
  },
  'remove-zeros': (nums) => nums.filter(Boolean),
  'binary-search': (nums, target) => nums.indexOf(target),
  'longest-run': (nums: number[]) =>
    Math.max(
      0,
      ...nums.flatMap((_, i) =>
        nums.slice(i).map((__, j) => (new Set(nums.slice(i, i + j + 1)).size === 1 ? j + 1 : 0)),
      ),
    ),
  'merge-intervals': (intervals: number[][]) => {
    // Paint half steps on a line, then read the painted stretches back.
    const painted = new Set(
      intervals.flatMap(([a, b]) => range((b - a) * 2 + 1).map((step) => a * 2 + step)),
    );
    const points = [...painted].sort((a, b) => a - b);
    const starts = points.filter((point) => !painted.has(point - 1));
    const ends = points.filter((point) => !painted.has(point + 1));
    return starts.map((start, at) => [start / 2, ends[at] / 2]);
  },
  'product-except-self': (nums: number[]) =>
    nums.map((_, i) => nums.reduce((product, num, j) => (i === j ? product : product * num), 1)),
  'last-at-most': (nums: number[], target) => nums.filter((num) => num <= target).length - 1,
  'rotated-minimum': (nums) => Math.min(...nums),
  'longest-substring': (text: string) =>
    Math.max(
      0,
      ...range(text.length).flatMap((i) =>
        range(text.length - i + 1).map((size) =>
          new Set(text.slice(i, i + size)).size === size ? size : 0,
        ),
      ),
    ),
  'validate-bst': (values: (number | null)[]) => {
    const waiting: any[] = [];
    const node = (value: any) => (value === null || value === undefined ? null : { value });
    const root: any = node(values[0]);
    if (root) waiting.push(root);
    for (let at = 1; at < values.length && waiting.length; at += 2) {
      const parent = waiting.shift();
      parent.left = node(values[at]);
      parent.right = node(values[at + 1]);
      waiting.push(...[parent.left, parent.right].filter(Boolean));
    }
    const inOrder = (at: any): number[] =>
      at ? [...inOrder(at.left), at.value, ...inOrder(at.right)] : [];
    return inOrder(root).every((value, at, all) => at === 0 || all[at - 1] < value);
  },
  'count-islands': (grid: number[][]) => {
    // Give every land cell its own number, then let neighbors agree on the smallest.
    const label = grid.map((row, r) => row.map((cell, c) => (cell ? r * 100 + c + 1 : 0)));
    for (let turn = 0; turn < 200; turn++)
      label.forEach((row, r) =>
        row.forEach((cell, c) => {
          const near = [label[r - 1]?.[c], label[r + 1]?.[c], row[c - 1], row[c + 1]];
          if (cell) row[c] = Math.min(cell, ...near.filter((other) => other > 0));
        }),
      );
    return new Set(label.flat().filter(Boolean)).size;
  },
  'coin-change': (coins: number[], amount) => {
    let reach = new Set([0]);
    for (let count = 0; count <= amount; count++) {
      if (reach.has(amount)) return count;
      reach = new Set([...reach].flatMap((total) => coins.map((coin) => total + coin)));
    }
    return -1;
  },
};

let seed = 7;
const roll = (size: number) => {
  seed = (seed * 48271) % 2147483647;
  return seed % size;
};
const text = (letters: string) =>
  range(roll(7))
    .map(() => letters[roll(letters.length)])
    .join('');
const randomInput = {
  number: () => String(roll(14)),
  numbers: () =>
    range(roll(7))
      .map(() => roll(9) - 2)
      .join(', '),
  text: () => text(roll(2) ? 'abc' : '()[]'),
  pairs: () =>
    range(roll(5))
      .map(() => [roll(9), roll(6)])
      .map(([start, length]) => `[${start}, ${start + length}]`)
      .join(', '),
  tree: () => [8, ...range(roll(7)).map(() => (roll(4) ? roll(16) : null))].map(String).join(', '),
  grid: () => {
    const width = 1 + roll(4);
    return range(1 + roll(4))
      .map(() =>
        range(width)
          .map(() => roll(2))
          .join(''),
      )
      .join('\n');
  },
};
const sorted = (typed: string) =>
  [...new Set(typed.split(', ').filter(Boolean).map(Number))].sort((a, b) => a - b);

/** Random inputs that follow the rules, so every version should agree with the oracle. */
const inputsFor = (bug: (typeof bugs)[number]) => {
  const inputs = [bug.example, bug.breaks];
  for (let turn = 0; turn < 4000 && inputs.length < 60; turn++) {
    const typed = bug.inputs.map(({ kind }) => randomInput[kind]());
    if (['binary-search', 'last-at-most'].includes(bug.id)) typed[0] = sorted(typed[0]).join(', ');
    if (bug.id === 'rotated-minimum') {
      const nums = sorted(typed[0]);
      const cut = roll(nums.length || 1);
      typed[0] = [...nums.slice(cut), ...nums.slice(0, cut)].join(', ');
    }
    if (bug.id === 'leap-year') typed[0] = String(100 * (1 + roll(30)) + roll(2) * roll(9));
    try {
      readInput(bug, typed);
      inputs.push(typed);
    } catch {
      // Not allowed for this one.
    }
  }
  expect(inputs.length).toBe(60);
  return inputs;
};

const pythonRunner = `
import json, sys
sys.setrecursionlimit(5000)
class Node:
    def __init__(self, val): self.val, self.left, self.right = val, None, None
def tree(values):
    nodes = [None if value is None else Node(value) for value in values]
    root, waiting, at = (nodes or [None])[0], [], 1
    if root: waiting.append(root)
    while at < len(nodes) and waiting:
        parent = waiting.pop(0)
        parent.left = nodes[at]
        parent.right = nodes[at + 1] if at + 1 < len(nodes) else None
        waiting += [node for node in (parent.left, parent.right) if node]
        at += 2
    return root
class Slow(Exception): pass
def run(code, name, args, kinds):
    space, steps = {}, 0
    exec(code, space)
    def trace(frame, event, arg):
        nonlocal steps
        steps += 1
        if steps > 50000: raise Slow()
        return trace
    args = [tree(arg) if kind == "tree" else arg for arg, kind in zip(args, kinds)]
    sys.settrace(trace)
    try: return space[name](*args)
    except Slow: return "It never finishes"
    except ZeroDivisionError: return "It crashed"
    finally: sys.settrace(None)
print(json.dumps([run(*job) for job in json.load(sys.stdin)]))
`;

describe.each(bugs)('$name', (bug) => {
  const inputs = inputsFor(bug).map((typed) => readInput(bug, typed));
  const python = (['broken', 'fixed'] as const).map((version) => {
    const code = plainCode(bug.python[version]);
    const name = /def (\w+)/.exec(code)![1];
    const kinds = bug.inputs.map(({ kind }) => kind);
    const jobs = inputs.map((input) => [code, name, input, kinds]);
    return JSON.parse(runPythonOn(pythonRunner, jobs));
  });

  it('looks fine on the example and gives itself away on the answer', () => {
    expect(tryInput(bug, bug.example).isBroken).toBe(false);
    expect(tryInput(bug, bug.breaks).isBroken).toBe(true);
  });

  it('has a fix that is right on every input, in both languages', () => {
    inputs.forEach((input, at) => {
      const right = showValue(oracles[bug.id](...JSON.parse(JSON.stringify(input))));
      expect({ input, got: runVersion(bug, 'fixed', input) }).toEqual({ input, got: right });
      expect({ input, got: showValue(python[1][at]) }).toEqual({ input, got: right });
    });
  });

  it('breaks in the same places in Python and JavaScript', () => {
    inputs.forEach((input, at) => {
      const js = runVersion(bug, 'broken', input);
      const py = python[0][at];
      // Dividing by zero is the one difference, and the explanation says so.
      if (js.includes('NaN')) expect(py).toBe('It crashed');
      else if (py === 'It never finishes') expect(js).toBe(py);
      else expect({ input, js }).toEqual({ input, js: showValue(py) });
    });
  });

  it('blames a line and links to a real page', () => {
    for (const { broken, fixed } of [bug.python, bug.javascript]) {
      const blamed = codeLines(broken).filter(({ isBug }) => isBug);
      expect(blamed.length).toBeGreaterThan(0);
      expect(plainCode(broken)).not.toContain('@bug');
      expect(plainCode(broken)).not.toBe(plainCode(fixed));
    }
    const paths = publicPaths().map((item: { path: string }) => item.path);
    expect(paths).toContain(bug.read.path);
    for (const words of [bug.hint, bug.why, bug.task]) expect(words.split('`').length % 2).toBe(1);
  });
});

it('explains what to change when an input is not allowed', () => {
  const find = (id: string) => bugs.find((bug) => bug.id === id)!;
  expect(() => readInput(find('largest-number'), ['3, x'])).toThrow('nums: Type whole numbers');
  expect(() => readInput(find('largest-number'), [''])).toThrow('at least one number');
  expect(() => readInput(find('binary-search'), ['3, 1', '1'])).toThrow('go up');
  expect(() => readInput(find('two-sum'), ['1, 1, 1', '2'])).toThrow('More than one pair');
  expect(() => readInput(find('count-islands'), ['11\n1'])).toThrow('same length');
  expect(() => readInput(find('merge-intervals'), ['1, 2'])).toThrow('pairs in brackets');
  expect(() => readInput(find('average'), [Array(51).fill(1).join()])).toThrow('50 items');
  expect(readInput(find('merge-intervals'), ['[[1, 2], [3, 4]]'])).toEqual([
    [
      [1, 2],
      [3, 4],
    ],
  ]);
  expect(readInput(find('average'), ['[1, 2]'])).toEqual([[1, 2]]);
});
