import { execFileSync } from 'child_process';
import { sortingCode } from 'components/pages/Resources/tools/sortingCode';
import { sortingSteps, sortMethods } from '../sortingSteps';

const inputs = [
  [],
  [7],
  [2, 1],
  [1, 2, 3, 4],
  [5, 4, 3, 2, 1],
  [3, 3, 3],
  [0, 9, 0, 2, 5, 2],
  [38, 27, 43, 3, 9, 82, 10, 61, 19, 50],
];
const sorted = (values: number[]) => [...values].sort((a, b) => a - b);
const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

describe.each(sortMethods)('%s sort', (method) => {
  it('sorts every input one step at a time', () => {
    for (const input of inputs) {
      const steps = sortingSteps(input, method);
      expect(steps[0].values).toEqual(input);
      const last = steps[steps.length - 1];
      expect(last.values).toEqual(sorted(input));
      expect(last.done).toHaveLength(input.length);
      steps.slice(1).forEach((step, at) => {
        expect(step.comparisons).toBeGreaterThanOrEqual(steps[at].comparisons);
        expect(step.writes).toBeGreaterThanOrEqual(steps[at].writes);
      });
    }
  });

  it('highlights a line that the code panel has', () => {
    const used = new Set(
      inputs.flatMap((input) => sortingSteps(input, method).map(({ line }) => line)),
    );
    for (const code of Object.values(sortingCode[method]))
      expect(lineNames(code)).toEqual(expect.arrayContaining([...used]));
  });

  it('shows code that works', () => {
    const { python, javascript } = sortingCode[method];
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    for (const input of inputs) expect(run([...input])).toEqual(sorted(input));

    const py = plain(python);
    const output = execFileSync('python3', [
      '-c',
      `${py}\nimport json, sys\nprint(json.dumps([${/def (\w+)/.exec(py)![1]}(x) for x in json.loads(sys.argv[1])]))`,
      JSON.stringify(inputs),
    ]);
    expect(JSON.parse(String(output))).toEqual(inputs.map(sorted));
  });
});

it('counts the comparisons each method is known for', () => {
  const count = (values: number[], method: (typeof sortMethods)[number]) =>
    sortingSteps(values, method).pop()!.comparisons;
  const ordered = [1, 2, 3, 4, 5, 6];
  expect(count(ordered, 'bubble')).toBe(5);
  expect(count(ordered, 'insertion')).toBe(5);
  expect(count(ordered, 'selection')).toBe(15);
  expect(count([6, 5, 4, 3, 2, 1], 'insertion')).toBe(15);
  expect(count([6, 5, 4, 3, 2, 1], 'counting')).toBe(0);
});
