import { publicPaths } from 'utils/server/discovery';
import lessonNames from 'content/resources/lesson-names.json';
import { mockAreas, mockQuestions, mockStages, scoreAfterHints } from '../mockInterviews';

const sorted = (list: any[]) => [...list].sort((a, b) => (a < b ? -1 : 1));
const pairs = (nums: number[]) =>
  nums.flatMap((a, i) => nums.slice(i + 1).map((b, j) => ({ a, b, at: [i, i + 1 + j] })));

interface Tree {
  value: number;
  left?: Tree;
  right?: Tree;
}
const readTree = (values: (number | null)[]) => {
  if (!values.length) return undefined;
  const root: Tree = { value: values[0]! };
  const parents = [root];
  for (let at = 1; at < values.length; at += 2) {
    const parent = parents.shift()!;
    for (const side of ['left', 'right'] as const) {
      const value = values[at + (side === 'left' ? 0 : 1)];
      if (value == null) continue;
      parent[side] = { value };
      parents.push(parent[side]!);
    }
  }
  return root;
};
const paths = (tree?: Tree, above: number[] = []): number[][] =>
  tree
    ? [[...above, tree.value]].concat(
        paths(tree.left, [...above, tree.value]),
        paths(tree.right, [...above, tree.value]),
      )
    : [];
const inOrder = (tree?: Tree): number[] =>
  tree ? [...inOrder(tree.left), tree.value, ...inOrder(tree.right)] : [];
const arrange = (word: string): string[] =>
  word.length < 2
    ? [word]
    : [...word].flatMap((letter, i) =>
        arrange(word.slice(0, i) + word.slice(i + 1)).map((rest) => letter + rest),
      );

/** Slow, simple answers, written from the replies the interviewer gives. */
const answers: Record<string, (...input: any[]) => unknown> = {
  'target-two-sum': (nums, target) =>
    pairs(nums)
      .filter(({ a, b }) => a + b === target)
      .map(({ at }) => at),
  'valid-brackets': (text: string) => {
    let left = text.replace(/[^()[\]{}]/g, '');
    for (let i = 0; i < text.length; i += 1) left = left.replace(/\(\)|\[\]|\{\}/g, '');
    return left === '';
  },
  'best-time-to-buy-and-sell-stock': (prices) =>
    Math.max(0, ...pairs(prices).map(({ a, b }) => b - a)),
  'catch-the-hacker': (emails: string[]) => {
    const count = (one: string) => emails.filter((email) => email === one).length;
    return [...emails].sort((a, b) => count(b) - count(a))[0];
  },
  'reverse-a-linked-list': (list) => [...list].reverse(),
  'combine-blockchains': (a, b) => [...a, ...b].sort((x, y) => x - y),
  'first-bad-version': (n, bad) =>
    Array.from({ length: n }, (_, at) => at + 1).find((version) => version >= bad),
  'binary-tree-max-depth': (tree) =>
    Math.max(0, ...paths(readTree(tree)).map((path) => path.length)) - 1,
  'three-moves': (n) => {
    const ways = (left: number): number =>
      left < 0 ? 0 : left === 0 ? 1 : ways(left - 1) + ways(left - 2) + ways(left - 3);
    return ways(n);
  },
  'product-array': (nums: number[]) =>
    nums.map((_, i) => nums.reduce((all, num, j) => (i === j ? all : all * num), 1)),
  'group-permutations-of-palindromes': (words: string[]) => {
    const key = (word: string) => sorted([...word]).join('');
    const isPalindrome = (word: string) => word === [...word].reverse().join('');
    const good = words.filter((word) => arrange(word.slice(0, 7)).some(isPalindrome));
    return Array.from(new Set(good.map(key))).map((one) =>
      good.filter((word) => key(word) === one),
    );
  },
  'interview-scheduler': (meetings: number[][]) => {
    const isBusy = (time: number) => meetings.some(([from, to]) => from <= time && time <= to);
    const blocks: number[][] = [];
    for (let time = 0; time <= 24; time += 0.25) {
      if (isBusy(time) && !isBusy(time - 0.25)) blocks.push([time]);
      if (isBusy(time) && !isBusy(time + 0.25)) blocks[blocks.length - 1].push(time);
    }
    return blocks;
  },
  'walk-a-matrix': (grid: number[][]) => {
    // Take the top row, turn what is left a quarter turn, and repeat.
    const out: number[] = [];
    let rows = grid;
    while (rows.length) {
      out.push(...rows[0]);
      const rest = rows.slice(1);
      rows = rest.length ? rest[0].map((_, at) => rest.map((row) => row[row.length - 1 - at])) : [];
    }
    return out;
  },
  'max-min-stack': (calls: string[]) => {
    const stack: number[] = [];
    return calls.flatMap((call) => {
      if (call.startsWith('push')) stack.push(Number(call.slice(5)));
      if (call === 'pop') stack.pop();
      return call === 'min' ? [Math.min(...stack)] : call === 'max' ? [Math.max(...stack)] : [];
    });
  },
  'shifted-search': (nums, target) => nums.indexOf(target),
  'sorted-matrix-search': (grid: number[][], target) => {
    const row = grid.findIndex((line) => line.includes(target));
    return row < 0 ? [-1, -1] : [row, grid[row].indexOf(target)];
  },
  'mirror-delete': (list: number[], k) => list.filter((_, at) => at !== list.length - 1 - k),
  'binary-search-tree-validate': (tree) => {
    const values = inOrder(readTree(tree));
    return values.every((value, at) => !at || value > values[at - 1]);
  },
  'closest-common-ancestor-in-binary-tree': (tree, first, second) => {
    const all = paths(readTree(tree));
    const to = (value: number) => all.find((path) => path[path.length - 1] === value)!;
    return to(first)
      .filter((value) => to(second).includes(value))
      .pop();
  },
  'count-islands': (grid: string[]) => {
    let land = grid.flatMap((row, r) =>
      [...row].flatMap((cell, c) => (cell === '#' ? [[r, c]] : [])),
    );
    let islands = 0;
    while (land.length) {
      islands += 1;
      const island = [land.shift()!];
      for (const [r, c] of island) {
        const touches = ([y, x]: number[]) => Math.abs(y - r) + Math.abs(x - c) === 1;
        island.push(...land.filter(touches));
        land = land.filter((cell) => !touches(cell));
      }
    }
    return islands;
  },
  'pilot-a-rocket': (links: Record<string, string[]>) => {
    let routes = [['base']];
    for (let i = 0; i < Object.keys(links).length; i += 1) {
      const found = routes.find((route) => route[route.length - 1] === 'ship');
      if (found) return found;
      routes = routes.flatMap((route) =>
        links[route[route.length - 1]].map((next) => [...route, next]),
      );
    }
    return null;
  },
  'generate-all-permutations': (word) => arrange(word),
  'steal-packages': (values: number[]) =>
    Math.max(
      ...Array.from({ length: 2 ** values.length }, (_, mask) => mask)
        .filter((mask) => !(mask & (mask << 1)))
        .map((mask) => values.reduce((sum, value, at) => sum + ((mask >> at) & 1) * value, 0)),
    ),
  'vending-machine': (coins: number[], amount) => {
    let sums = [0];
    for (let used = 0; used <= amount; used += 1) {
      if (sums.includes(amount)) return used;
      sums = sums.flatMap((sum) => coins.map((coin) => sum + coin)).filter((sum) => sum <= amount);
    }
    return -1;
  },
};
/** These may be returned in any order. */
const anyOrder = [
  'target-two-sum',
  'generate-all-permutations',
  'group-permutations-of-palindromes',
];

it.each(mockQuestions.map((question) => [question.name, question] as const))(
  '%s: every test case has the right answer',
  (_, { id, inputs, cases }) => {
    for (const { input, output } of cases) {
      expect(input).toHaveLength(inputs.length);
      const answer = answers[id](...JSON.parse(JSON.stringify(input)));
      if (anyOrder.includes(id)) expect(sorted(answer as any[])).toEqual(sorted(output as any[]));
      else expect(answer).toEqual(output);
    }
  },
);

it('names the problems as the rest of the site does, and links to real pages', () => {
  const pages = publicPaths().map((item: { path: string }) => item.path);
  const names = lessonNames as Record<string, { name: string; leetcode?: number }>;
  for (const { id, name, leetcode } of mockQuestions) {
    expect(names[id]).toMatchObject(leetcode ? { name, leetcode } : { name });
    expect(names[id].leetcode).toBe(leetcode);
    expect(pages).toEqual(expect.arrayContaining([`/course/${id}`, `/course/${id}/walkthrough`]));
  }
  for (const { links } of mockAreas) for (const { path } of links) expect(pages).toContain(path);
});

it('follows the rubric page', () => {
  expect(mockStages.reduce((sum, { minutes }) => sum + minutes, 0)).toBe(45);
  expect(mockAreas.every(({ scores }) => scores.length === 4)).toBe(true);
  // Nothing, a nudge, a direction, the idea, the whole solution.
  expect([0, 1, 2, 3, 4].map(scoreAfterHints)).toEqual([4, 4, 3, 2, 1]);
});
