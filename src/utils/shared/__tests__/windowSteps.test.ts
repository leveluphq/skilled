import { execFileSync } from 'child_process';
import { windowCode } from 'components/pages/Resources/tools/windowCode';
import { WindowInput, WindowKind, windowKinds, windowSteps } from '../windowSteps';

const sorted = (values: number[]) => [...values].sort((a, b) => a - b);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
/** Every run of neighbors, shortest first. */
const runs = <T>(values: T[]) =>
  values
    .flatMap((_, from) => values.slice(from).map((__, size) => values.slice(from, from + size + 1)))
    .sort((a, b) => a.length - b.length);
const pairs = (values: number[]) =>
  values.flatMap((_, i) => values.slice(i + 1).map((__, j) => [i, i + 1 + j]));

const lists = [
  [1],
  [2, 2],
  [3, 1, 2],
  [4, 2, 2, 7, 1, 5, 1, 6],
  [1, 8, 6, 2, 5, 4, 8, 3, 7],
  [5, 5, 5, 5],
  [9, 1, 1, 1, 1, 1, 9],
];
const withSigns = [...lists, [-1, 0, 1, 2, -1, -4], [0, 0, 0, 0], [-2, 0, 1, 1, 2], [3, -2, 1, 0]];
const goals = [1, 3, 6, 9, 16, 100];
const each = (all: number[][], wanted: number[]): WindowInput[] =>
  all.flatMap((values) => wanted.map((goal) => ({ values, goal })));

const inputs: Record<WindowKind, WindowInput[]> = {
  'max-sum': each(withSigns, [1, 2, 3, 4]).filter(({ values, goal }) => goal <= values.length),
  'longest-unique': ['', 'a', 'aaaa', 'abcabcbb', 'pwwkew', 'abba', 'dvdf', 'tmmzuxt'].map(
    (text) => ({ values: Array.from(text), goal: 0 }),
  ),
  'shortest-sum': each([[], ...lists], goals),
  'pair-sum': each([[], ...withSigns.map(sorted)], [-1, 0, ...goals]),
  'most-water': each([[], ...lists], [0]),
  'remove-duplicates': each([[], ...withSigns.map(sorted)], [0]),
  'three-sum': each([[], ...withSigns], [0]),
};

/** The answers, found the slow way. */
const slow: Record<WindowKind, (input: WindowInput) => unknown> = {
  'max-sum': ({ values, goal }) =>
    Math.max(
      ...runs(values as number[])
        .filter((run) => run.length === goal)
        .map(sum),
    ),
  'longest-unique': ({ values }) =>
    Math.max(
      0,
      ...runs(values)
        .filter((r) => new Set(r).size === r.length)
        .map((r) => r.length),
    ),
  'shortest-sum': ({ values, goal }) =>
    runs(values as number[]).find((run) => sum(run) >= goal)?.length || 0,
  'pair-sum': ({ values, goal }) =>
    pairs(values as number[]).some(([i, j]) => +values[i] + +values[j] === goal),
  'most-water': ({ values }) =>
    Math.max(
      0,
      ...pairs(values as number[]).map(([i, j]) => Math.min(+values[i], +values[j]) * (j - i)),
    ),
  'remove-duplicates': ({ values }) => Array.from(new Set(values)),
  'three-sum': ({ values }) =>
    Array.from(
      new Set(
        pairs(values as number[]).flatMap(([i, j]) =>
          values
            .slice(j + 1)
            .filter((last) => +values[i] + +values[j] + +last === 0)
            .map((last) => sorted([+values[i], +values[j], +last]).join()),
        ),
      ),
    ).sort(),
};

/** The same answer, read from the last step or from what the code returned. */
const fromSteps: Record<WindowKind, (input: WindowInput) => unknown> = {
  'max-sum': (input) => {
    const last = windowSteps(input, 'max-sum').pop()!;
    expect(sum(last.answer.map((at) => +input.values[at]))).toBe(last.facts.best);
    return last.facts.best;
  },
  'longest-unique': (input) => windowSteps(input, 'longest-unique').pop()!.answer.length,
  'shortest-sum': (input) => windowSteps(input, 'shortest-sum').pop()!.answer.length,
  'pair-sum': (input) => {
    const { answer, values } = windowSteps(input, 'pair-sum').pop()!;
    if (answer.length) expect(+values[answer[0]] + +values[answer[1]]).toBe(input.goal);
    return answer.length === 2;
  },
  'most-water': (input) => windowSteps(input, 'most-water').pop()!.facts.best || 0,
  'remove-duplicates': (input) => {
    const { values, answer } = windowSteps(input, 'remove-duplicates').pop()!;
    return answer.map((at) => values[at]);
  },
  'three-sum': (input) =>
    windowSteps(input, 'three-sum')
      .filter(({ line }) => line === 'found')
      .map(({ values, answer }) => answer.map((at) => values[at]).join())
      .sort(),
};
const fromCode = (kind: WindowKind, returned: unknown, changed: unknown[]) => {
  if (kind === 'pair-sum') return (returned as number[]).length === 2;
  if (kind === 'remove-duplicates') return changed.slice(0, returned as number);
  if (kind === 'three-sum') return (returned as number[][]).map((group) => group.join()).sort();
  return returned;
};

const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);
const hasGoal = (kind: WindowKind) => ['max-sum', 'shortest-sum', 'pair-sum'].includes(kind);

describe.each(windowKinds)('%s', (kind) => {
  it('gives the same answer as checking everything', () => {
    for (const input of inputs[kind]) expect(fromSteps[kind](input)).toEqual(slow[kind](input));
  });

  it('highlights a line that the code panel has', () => {
    const used = new Set(
      inputs[kind].flatMap((input) => windowSteps(input, kind).map(({ line }) => line)),
    );
    for (const code of Object.values(windowCode[kind]))
      expect(lineNames(code)).toEqual(expect.arrayContaining([...used]));
  });

  it('shows code that works', () => {
    const { python, javascript } = windowCode[kind];
    const isText = kind === 'longest-unique';
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    for (const input of inputs[kind]) {
      const values = [...input.values];
      const returned = run(isText ? values.join('') : values, input.goal);
      expect(fromCode(kind, returned, values)).toEqual(slow[kind](input));
    }

    const py = plain(python);
    const output = execFileSync('python3', [
      '-c',
      `${py}
import json, sys
out = []
for case in json.loads(sys.argv[1]):
    values = ${isText ? '"".join(case["values"])' : 'case["values"]'}
    returned = ${/def (\w+)/.exec(py)![1]}(values${hasGoal(kind) ? ', case["goal"]' : ''})
    out.append([returned, list(values)])
print(json.dumps(out))`,
      JSON.stringify(inputs[kind]),
    ]);
    const answers: [unknown, unknown[]][] = JSON.parse(String(output));
    inputs[kind].forEach((input, i) =>
      expect(fromCode(kind, ...answers[i])).toEqual(slow[kind](input)),
    );
  });
});

it('keeps the window in step with its sum', () => {
  for (const input of inputs['shortest-sum'])
    for (const { inside, values, facts } of windowSteps(input, 'shortest-sum').slice(0, -1))
      expect(sum(inside.map((at) => +values[at]))).toBe(facts.sum);
});
