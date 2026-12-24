import { execFileSync } from 'child_process';
import { binarySearchCode } from 'components/pages/Resources/tools/binarySearchCode';
import {
  binarySearchSteps,
  looksOneByOne,
  mostLooks,
  SearchKind,
  searchKinds,
} from '../binarySearchSteps';

interface Case {
  values: number[];
  target: number;
}
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
/** Every target from below the first value to above the last one. */
const targets = (values: number[]) => range(Math.max(0, ...values) + 3).map((i) => i - 1);
const eachTarget = (lists: number[][]): Case[] =>
  lists.flatMap((values) => targets(values).map((target) => ({ values, target })));

const sorted = [
  [],
  [4],
  [2, 4],
  [1, 3, 5, 7, 9, 11],
  [2, 2, 2, 2],
  [0, 1, 1, 1, 3, 4, 4, 8, 9, 9, 9, 9, 12],
];
const cases: Record<SearchKind, Case[]> = {
  exact: eachTarget(sorted),
  first: eachTarget(sorted),
  last: eachTarget(sorted),
  rotated: eachTarget([
    [],
    [3],
    ...range(9).map((cut) => {
      const values = [1, 2, 4, 5, 7, 8, 10, 11, 13];
      return [...values.slice(cut), ...values.slice(0, cut)];
    }),
  ]),
  'bad-version': [1, 2, 3, 8, 13].flatMap((n) =>
    range(n).map((first) => ({ values: range(n).map((i) => (i < first ? 0 : 1)), target: 1 })),
  ),
};

/** The answer that a plain scan finds. */
const answerOf = ({ values, target }: Case, kind: SearchKind) =>
  kind === 'last' ? values.lastIndexOf(target) : values.indexOf(target);
const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

describe.each(searchKinds)('%s', (kind) => {
  it('finds the answer and never rules it out', () => {
    for (const input of cases[kind]) {
      const steps = binarySearchSteps(input.values, input.target, kind);
      const last = steps[steps.length - 1];
      const answer = answerOf(input, kind);
      if (kind === 'exact' && answer >= 0) expect(input.values[last.found!]).toBe(input.target);
      else expect(last.found ?? -1).toBe(answer);
      if (kind === 'rotated' && answer >= 0)
        steps.slice(0, -1).forEach(({ from, to }) => {
          expect(from).toBeLessThanOrEqual(answer);
          expect(to).toBeGreaterThanOrEqual(answer);
        });
    }
  });

  it('keeps its promise about how many looks are left', () => {
    for (const { values, target } of cases[kind]) {
      const steps = binarySearchSteps(values, target, kind);
      const total = steps[steps.length - 1].looks;
      steps.forEach(({ looks, looksLeft }) =>
        expect(looks + looksLeft).toBeGreaterThanOrEqual(total),
      );
      expect(total).toBeLessThanOrEqual(mostLooks(values.length));
    }
  });

  it('highlights a line that the code panel has', () => {
    const used = new Set(
      cases[kind].flatMap(({ values, target }) =>
        binarySearchSteps(values, target, kind).map(({ line }) => line),
      ),
    );
    for (const code of Object.values(binarySearchCode[kind]))
      expect(lineNames(code)).toEqual(expect.arrayContaining([...used]));
  });

  it('shows code that works', () => {
    const isVersion = kind === 'bad-version';
    const { python, javascript } = binarySearchCode[kind];
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    const check = ({ values, target }: Case, answer: number) => {
      if (kind === 'exact' && answer >= 0) return expect(values[answer]).toBe(target);
      return expect(answer).toBe(answerOf({ values, target }, kind));
    };
    for (const input of cases[kind])
      check(
        input,
        isVersion
          ? run(input.values.length, (v: number) => input.values[v - 1] === 1) - 1
          : run(input.values, input.target),
      );

    const py = plain(python);
    const call = isVersion
      ? '(len(c["values"]), lambda v: c["values"][v - 1] == 1) - 1'
      : '(c["values"], c["target"])';
    const output = execFileSync('python3', [
      '-c',
      `${py}\nimport json, sys\nprint(json.dumps([${/def (\w+)/.exec(py)![1]}${call} for c in json.loads(sys.argv[1])]))`,
      JSON.stringify(cases[kind]),
    ]);
    const answers: number[] = JSON.parse(String(output));
    cases[kind].forEach((input, i) => check(input, answers[i]));
  });
});

it('counts looks the way the page says', () => {
  expect([1, 7, 8, 15, 16, 1000, 1000000].map(mostLooks)).toEqual([1, 3, 4, 4, 5, 10, 20]);
  expect(looksOneByOne([3, 8, 12], 12, 'exact')).toBe(3);
  expect(looksOneByOne([3, 8, 12], 9, 'exact')).toBe(3);
  expect(looksOneByOne([3, 8, 8, 12, 15], 8, 'last')).toBe(4);
});
