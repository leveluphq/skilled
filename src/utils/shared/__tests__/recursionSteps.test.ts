import { execFileSync } from 'child_process';
import { recursionExamples } from 'components/pages/Resources/tools/recursionExamples';
import {
  bothPrograms,
  checkCall,
  checkOwn,
  checkOwnTrace,
  MAX_CALLS,
  MAX_DEPTH,
  recursionRun,
  runExample,
  syntaxError,
  Trace,
  treeLayout,
} from '../recursionSteps';

const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);
/** Runs a reader's function the way the worker does: without a memo, and with one. */
const own = (source: string, call: string) => {
  // eslint-disable-next-line no-new-func
  const traces: Trace[] = new Function(bothPrograms(source, call))();
  return traces.map((trace) => recursionRun(trace));
};
const boxes = (source: string, call: string) => own(source, call)[0].calls.map(({ box }) => box);

describe.each(Object.entries(recursionExamples))('%s', (_, example) => {
  const versions = [example.code, ...(example.memo ? [example.memo] : [])];
  // fact(-1) is there to show a stack overflow.
  const calls = example.calls.filter((call) => call !== 'fact(-1)');
  const play = (source: string, call: string) =>
    recursionRun(runExample(source, call, example.list?.variable), example);

  it('ends in the answer that both languages give', () => {
    for (const { javascript, python } of versions)
      for (const call of calls) {
        const list = example.list?.variable;
        const run = play(javascript, call);
        // eslint-disable-next-line no-new-func
        const [answer, answers] = new Function(
          `${plain(javascript)}\nreturn [${call}, ${list || 'null'}];`,
        )();
        if (list)
          expect(run.steps.flatMap(({ added }) => (added ? [JSON.parse(added)] : []))).toEqual(
            answers,
          );
        else if (answer === Infinity) expect(run.answer).toBe('Infinity');
        else expect(JSON.parse(run.answer!)).toEqual(answer);

        const output = execFileSync('python3', [
          '-c',
          `${plain(python)}\nimport json\nprint(json.dumps([${call}, ${list || 'None'}]))`,
        ]);
        expect(JSON.parse(String(output).replace('Infinity', 'null'))).toEqual(
          JSON.parse(JSON.stringify([answer, answers]) || ''),
        );
      }
  });

  it('makes and finishes every call, and leaves the stack empty', () => {
    for (const { javascript } of versions)
      for (const call of calls) {
        const run = play(javascript, call);
        expect(run.problem).toBeUndefined();
        expect(run.steps[run.steps.length - 1].call).toBe(-1);
        for (const { from, to, parent } of run.calls) {
          expect(from).toBeLessThan(to);
          expect(to).toBeLessThan(run.steps.length);
          if (parent >= 0) {
            expect(run.calls[parent].from).toBeLessThan(from);
            expect(run.calls[parent].to).toBeGreaterThan(to);
          }
        }
        for (const { text } of run.steps) expect(text).toMatch(/^\S.*[.]$/);
      }
  });

  it('highlights lines that both languages have', () => {
    for (const { javascript, python } of versions)
      for (const { line } of example.calls.flatMap((call) => play(javascript, call).steps))
        if (line)
          for (const source of [python, javascript]) expect(lineNames(source)).toContain(line);
  });
});

it('shows how a memo removes repeated calls', () => {
  const { code, memo } = recursionExamples.fibonacci;
  const without = recursionRun(runExample(code.javascript, 'fib(5)'));
  const withMemo = recursionRun(runExample(memo!.javascript, 'fib(5)'));
  expect([without.calls.length, without.repeated, without.deepest]).toEqual([15, 9, 5]);
  expect(withMemo.calls.length).toBe(9);
  expect(withMemo.calls.filter(({ fromMemo }) => fromMemo).map(({ label }) => label)).toEqual([
    'fib(2)',
    'fib(3)',
  ]);
});

it('checks the call typed for an example', () => {
  expect(checkCall(' fewest([1, 5], 9) ; '.trim(), 'fewest')).toBe('fewest([1,5], 9)');
  expect(checkCall("flip('cat')", 'flip')).toBe('flip("cat")');
  expect(() => checkCall('fob(3)', 'fib')).toThrow('one call of fib');
  expect(() => checkCall('fib(alert(1))', 'fib')).toThrow('Use numbers');
});

describe("a reader's own function", () => {
  const isEven = `
    function isEven(n) { return n === 0 ? true : isOdd(n - 1); }
    const isOdd = (n) => n === 0 ? false : isEven(n - 1);`;

  it.each([
    ['a declaration', 'function f(n) { return n < 2 ? n : f(n - 1) + f(n - 2); }'],
    ['an arrow function', 'const f = (n) => n < 2 ? n : f(n - 1) + f(n - 2);'],
    ['a bare arrow function', 'let f = n => {\n  return n < 2 ? n : f(n - 1) + f(n - 2);\n};'],
    [
      'a function expression',
      'var f = function(n) {\n  return n < 2 ? n : f(n - 1) + f(n - 2);\n}',
    ],
    ['an export', 'export default function f(n) { return n < 2 ? n : f(n - 1) + f(n - 2); }'],
  ])('follows %s', (_, source) => {
    expect(boxes(source, 'f(3)')).toEqual(['f(3)', 'f(2)', 'f(1)', 'f(0)', 'f(1)']);
    const [without, withMemo] = own(source, 'f(6)');
    expect([without.answer, withMemo.answer]).toEqual(['8', '8']);
    expect([without.calls.length, withMemo.calls.length]).toEqual([25, 11]);
  });

  it('follows a function inside a function, and leaves out helpers that never recurse', () => {
    const source = `
var subsets = function(nums) {
  const result = [];
  const copy = (list) => [...list];
  const search = (start, path) => {
    result.push(copy(path));
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      search(i + 1, path);
      path.pop();
    }
  };
  search(0, []);
  return result;
};`;
    const [run] = own(source, 'subsets([1, 2])');
    // The path is one array that keeps changing, so each call must show its own moment.
    expect(run.calls.map(({ label }) => label)).toEqual([
      'subsets([1, 2])',
      'search(0, [])',
      'search(1, [1])',
      'search(2, [1, 2])',
      'search(2, [2])',
    ]);
    expect(run.answer).toBe('[[], [1], [1, 2], [2]]');
    expect(run.repeated).toBe(0);
  });

  it('follows two functions that call each other', () => {
    expect(boxes(isEven, 'isEven(4)').map((box) => box.split('(')[0])).toEqual([
      'isEven',
      'isOdd',
      'isEven',
      'isOdd',
      'isEven',
    ]);
  });

  it('leaves out of the boxes what never changes', () => {
    const source = 'const sum = (list, i) => i === list.length ? 0 : list[i] + sum(list, i + 1);';
    expect(boxes(source, 'sum([4, 5, 6], 0)').slice(1)).toEqual(['(1)', '(2)', '(3)']);
  });

  it('shows how far runaway recursion got', () => {
    const [run] = own('function f(n) { return f(n + 1); }', 'f(0)');
    expect(run.calls).toHaveLength(MAX_DEPTH);
    expect(run.problem).toContain('stack overflow');
    expect(run.steps).toHaveLength(MAX_DEPTH + 1);
  });

  it('stops drawing a huge tree', () => {
    const [run, withMemo] = own(
      'function f(n) { return n < 2 ? n : f(n - 1) + f(n - 2); }',
      'f(30)',
    );
    expect(run.calls).toHaveLength(MAX_CALLS);
    expect(run.problem).toContain(String(MAX_CALLS));
    expect(withMemo.problem).toBeUndefined();
    expect(withMemo.answer).toBe('832040');
  });

  it('shows the calls before an error', () => {
    const [run] = own('function f(n) { return n === 0 ? n.a.b : f(n - 1); }', 'f(2)');
    expect(run.calls).toHaveLength(3);
    expect(run.problem).toContain('TypeError');
  });

  it('notices a memo that changes the answer', () => {
    const source =
      'let count = 0; function f(n) { count++; return n < 2 ? count : f(n - 1) + f(n - 2); }';
    const [run, withMemo] = own(source, 'f(4)');
    expect(run.answer).not.toBe(withMemo.answer);
  });

  it('explains code and calls it cannot run', () => {
    const f = 'const f = (n) => n;';
    // eslint-disable-next-line no-new-func
    const problem = (call: string) => checkOwnTrace(new Function(bothPrograms(f, call))()[0], call);
    expect(checkOwn('def f(n):\n  return n', 'f(1)')).toContain('JavaScript');
    expect(checkOwn(f, 'f')).toContain('one call');
    expect(checkOwn(f, 'f(1)')).toBe('');
    expect(problem('g(1)')).toContain('no function called g');
    expect(problem('f(1) + f(2)')).toContain('single call');
    expect(problem('f(1)')).toBe('');
    expect(syntaxError(f)).toBe('');
    expect(syntaxError('function f(n) {')).toContain('SyntaxError');
  });
});

it('places calls without overlaps, with each parent above the middle of its children', () => {
  const { calls } = recursionRun(runExample(recursionExamples.fibonacci.code.javascript, 'fib(7)'));
  const widths = calls.map((_, at) => 40 + (at % 5) * 12);
  const { x, depth, width } = treeLayout(calls, widths);
  calls.forEach(({ children }, at) => {
    expect(x[at] - widths[at] / 2).toBeGreaterThanOrEqual(-0.001);
    expect(x[at] + widths[at] / 2).toBeLessThanOrEqual(width + 0.001);
    if (children.length)
      expect(x[at]).toBeCloseTo((x[children[0]] + x[children[children.length - 1]]) / 2);
    for (let other = 0; other < at; other++)
      if (depth[other] === depth[at])
        expect(Math.abs(x[at] - x[other])).toBeGreaterThanOrEqual((widths[at] + widths[other]) / 2);
  });
});
