import { execFileSync } from 'child_process';
import { dynamicProgrammingCode } from 'components/pages/Resources/tools/dynamicProgrammingCode';
import { dpProblems, DpRun } from '../dynamicProgrammingSteps';

const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

const numbers = (text: string) => text.split(', ').map(Number);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
/** Every way to keep some of the values, in order. */
const choices = <T>(values: T[]): T[][] =>
  values.reduce<T[][]>((all, value) => [...all, ...all.map((one) => [...one, value])], [[]]);
const isInside = (part: string, whole: string) => {
  let at = 0;
  for (const letter of whole) if (letter === part[at]) at++;
  return at === part.length;
};
const edits = (a: string, b: string): number => {
  if (!a || !b) return a.length + b.length;
  if (a[0] === b[0]) return edits(a.slice(1), b.slice(1));
  return 1 + Math.min(edits(a.slice(1), b), edits(a, b.slice(1)), edits(a.slice(1), b.slice(1)));
};

/**
 * For each problem: inputs beyond its examples, the answer worked out in
 * another, slower way, and what the code in the panel should return.
 */
const checks: Record<
  string,
  {
    more: string[][];
    slow: (...values: string[]) => number;
    args: (...values: string[]) => unknown[];
    returned: (answer: number | null, solution: string[]) => unknown;
  }
> = {
  'climbing-stairs': {
    more: [['1'], ['2'], ['15']],
    slow: (n) => {
      const climb = (left: number): number =>
        left < 0 ? 0 : left === 0 ? 1 : climb(left - 1) + climb(left - 2);
      return climb(Number(n));
    },
    args: (n) => [Number(n)],
    returned: (answer) => answer,
  },
  'house-robber': {
    more: [['5'], ['0'], ['0, 0, 0'], ['9, 1'], ['1, 9'], ['4, 4, 4, 4']],
    slow: (money) =>
      Math.max(
        ...choices(numbers(money).map((value, at) => ({ value, at })))
          .filter((kept) => kept.every(({ at }, k) => !k || at > kept[k - 1].at + 1))
          .map((kept) => sum(kept.map(({ value }) => value))),
      ),
    args: (money) => [numbers(money)],
    returned: (answer, solution) => [answer, solution.map((house) => Number(house.split(' ')[1]))],
  },
  'coin-change': {
    more: [
      ['2', '3'],
      ['1', '0'],
      ['7, 5', '24'],
      ['4, 3, 1', '6'],
      ['30', '30'],
    ],
    slow: (coins, amount) => {
      // Every amount that 0, 1, 2... coins can reach.
      let reached = new Set([0]);
      for (let used = 0; used <= 30; used++) {
        if (reached.has(Number(amount))) return used;
        reached = new Set(
          Array.from(reached).flatMap((total) => numbers(coins).map((coin) => total + coin)),
        );
      }
      return Infinity;
    },
    args: (coins, amount) => [numbers(coins), Number(amount)],
    returned: (answer, solution) => (answer === null ? null : solution.map(Number)),
  },
  'unique-paths': {
    more: [
      ['1', '1'],
      ['1', '8'],
      ['8', '1'],
      ['8', '8'],
    ],
    slow: (rows, columns) => {
      const walk = (down: number, right: number): number =>
        down < 0 || right < 0
          ? 0
          : down + right === 0
            ? 1
            : walk(down - 1, right) + walk(down, right - 1);
      return walk(Number(rows) - 1, Number(columns) - 1);
    },
    args: (rows, columns) => [Number(rows), Number(columns)],
    returned: (answer) => answer,
  },
  knapsack: {
    more: [
      ['5', '10', '4'],
      ['1', '0', '1'],
      ['2, 2, 2', '3, 3, 3', '4'],
      ['5, 4, 6, 3, 9, 12, 20, 2', '10, 40, 30, 50, 99, 98, 97, 1', '20'],
    ],
    slow: (weights, values, capacity) =>
      Math.max(
        ...choices(numbers(weights).map((weight, at) => [weight, numbers(values)[at]]))
          .filter((kept) => sum(kept.map(([weight]) => weight)) <= Number(capacity))
          .map((kept) => sum(kept.map(([, value]) => value))),
      ),
    args: (weights, values, capacity) => [numbers(weights), numbers(values), Number(capacity)],
    returned: (answer, solution) => [answer, solution.map((item) => Number(item.split(' ')[1]))],
  },
  lcs: {
    more: [
      ['', 'abc'],
      ['a', 'b'],
      ['aaaa', 'aa'],
      ['AGGTAB', 'GXTXAYB'],
    ],
    slow: (a, b) =>
      Math.max(
        ...choices(a.split(''))
          .filter((kept) => isInside(kept.join(''), b))
          .map(({ length }) => length),
      ),
    args: (a, b) => [a, b],
    returned: (_, solution) => solution.join(''),
  },
  'edit-distance': {
    more: [
      ['', ''],
      ['', 'abc'],
      ['abc', ''],
      ['same', 'same'],
      ['ab', 'ba'],
      ['sunday', 'saturday'],
    ],
    slow: edits,
    args: (a, b) => [a, b],
    returned: (answer, solution) => [answer, solution],
  },
  lis: {
    more: [['7'], ['2, 2, 2'], ['0, 8, 4, 12, 2, 10, 6, 14, 1, 9'], ['-5, 3, -2, 7']],
    slow: (nums) =>
      Math.max(
        ...choices(numbers(nums))
          .filter((kept) => kept.every((num, at) => !at || num > kept[at - 1]))
          .map(({ length }) => length),
      ),
    args: (nums) => [numbers(nums)],
    returned: (_, solution) => solution.map(Number),
  },
};

const finalAnswer = ({ steps }: DpRun, id: string) => {
  const cells = steps[steps.length - 1].table.flat() as number[];
  return id === 'lis' ? Math.max(...cells) : cells[cells.length - 1];
};

it('has code and a check for every problem', () => {
  expect(Object.keys(checks).sort()).toEqual(Object.keys(dpProblems).sort());
  expect(Object.keys(dynamicProgrammingCode).sort()).toEqual(Object.keys(dpProblems).sort());
});

describe.each(Object.entries(dpProblems))('%s', (id, problem) => {
  const { more, slow, args, returned } = checks[id];
  const inputs = [...problem.examples, ...more];

  it('fills the table with the right answer, one cell at a time', () => {
    for (const input of inputs) {
      const run = problem.run(input);
      expect(finalAnswer(run, id)).toBe(slow(...input));
      expect(run.steps[run.steps.length - 1].table.flat()).not.toContain(null);
      run.steps.forEach((step, at) => {
        expect(step.table).toHaveLength(run.rows.length);
        for (const row of step.table)
          for (const { labels } of run.heads) expect(labels).toHaveLength(row.length);
        if (!step.formula) return;
        const before = run.steps[at - 1].table;
        const [r, c] = step.at!;
        expect(before[r][c]).toBeNull();
        // A cell may only look at cells that are already filled in.
        for (const [y, x] of step.reads) expect(before[y][x]).not.toBeNull();
        const answer = step.formula[step.formula.length - 1];
        expect(answer).toBe(String(step.table[r][c]).replace('Infinity', '∞'));
        // The rule with numbers in it must really give that answer.
        const sums = step.formula[2].replace(/∞/g, 'Infinity').replace(/\b(min|max)\b/g, 'Math.$1');
        // eslint-disable-next-line no-new-func
        if (sums) expect(new Function(`return ${sums}`)()).toBe(step.table[r][c]);
      });
    }
  });

  it('shows code that gives the same answer and solution', () => {
    const { python, javascript } = dynamicProgrammingCode[id];
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const code = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    const expected = inputs.map((input) => {
      const run = problem.run(input);
      const answer = finalAnswer(run, id);
      return returned(
        answer === Infinity ? null : answer,
        run.steps[run.steps.length - 1].solution,
      );
    });
    expect(inputs.map((input) => code(...args(...input)))).toEqual(expected);

    const py = plain(python);
    const output = execFileSync('python3', [
      '-c',
      `${py}\nimport json, sys\nprint(json.dumps([${/def (\w+)/.exec(py)![1]}(*x) for x in json.loads(sys.argv[1])]))`,
      JSON.stringify(inputs.map((input) => args(...input))),
    ]);
    expect(JSON.parse(String(output))).toEqual(expected);
  });

  it('highlights a line that both languages have', () => {
    const used = new Set(
      inputs.flatMap((input) => problem.run(input).steps.map(({ line }) => line)),
    );
    for (const code of Object.values(dynamicProgrammingCode[id]))
      expect(lineNames(code)).toEqual(expect.arrayContaining([...used]));
  });

  it('makes random input that works', () => {
    for (let i = 0; i < 50; i++) {
      const input = problem.random();
      expect(input).toHaveLength(problem.fields.length);
      expect(problem.run(input).steps.length).toBeGreaterThan(1);
    }
  });
});

it('adds up to the answer it gives', () => {
  const coins = dpProblems['coin-change'].run(['1, 3, 4', '6']);
  expect(coins.steps[coins.steps.length - 1].solution).toEqual(['3', '3']);
  const stairs = dpProblems['climbing-stairs'].run(['4']);
  expect(stairs.steps[stairs.steps.length - 1].solution).toEqual([
    '1 + 1 + 1 + 1',
    '1 + 1 + 2',
    '1 + 2 + 1',
    '2 + 1 + 1',
    '2 + 2',
  ]);
  const paths = dpProblems['unique-paths'].run(['3', '3']);
  expect(new Set(paths.steps[paths.steps.length - 1].solution).size).toBe(6);
});

it.each([
  ['climbing-stairs', ['0']],
  ['climbing-stairs', ['16']],
  ['climbing-stairs', ['two']],
  ['house-robber', ['']],
  ['house-robber', ['1, x']],
  ['house-robber', ['-1, 2']],
  ['coin-change', ['0, 1', '5']],
  ['coin-change', ['1', '31']],
  ['unique-paths', ['9', '2']],
  ['knapsack', ['1, 2', '3', '5']],
  ['knapsack', ['1', '3', '21']],
  ['lcs', ['two words', 'a']],
  ['edit-distance', ['abcdefghijklmno', 'a']],
  ['lis', ['1.5']],
])('explains bad input for %s: %j', (id, input) => {
  expect(() => dpProblems[id].run(input)).toThrow(/^(Enter|Give|Use) /);
});
