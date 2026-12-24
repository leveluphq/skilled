import { complexityQuestions } from '../complexityQuiz';
import { templateCards } from '../flashcardTemplates';
import { growthLabel } from '../growthReport';
import { countSteps } from '../stepCounter';
import { measureInNode } from './measureInNode';
import { measuredFunctions } from './measuredFunctions';

const measure = (code: string, kind: string, args?: string) => {
  const result = measureInNode(code, kind, args);
  const [slowest] = result.orders;
  return { ...result, slowest, label: slowest.fit && growthLabel(slowest.fit, slowest.points) };
};

for (const [name, label, kind, code, args] of measuredFunctions)
  it(`${name} is ${label}`, () => {
    expect(measure(code, kind, args)).toMatchObject({ error: '', label });
  });

it('tells the orders of an array apart', () => {
  const insertionSort = measuredFunctions.find(([name]) => name === 'insertion')![3];
  const labels = measureInNode(insertionSort, 'array').orders.map(({ label, points, fit }) => [
    label,
    growthLabel(fit!, points),
  ]);
  expect(labels).toEqual([
    ['Random order', 'O(n²)'],
    ['Reversed', 'O(n²)'],
    ['Sorted', 'O(n)'],
  ]);
});

it('says that no common growth rate fits when none does', () => {
  const code =
    'function f(n) { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j * j < n; j++) c++; }';
  expect(measure(code, 'number').label).toBe('between O(n) and O(n²)');
});

it('stops code that never ends', () => {
  const loop = measure('function f(n) { for (;;) {} }', 'number').slowest;
  expect(loop).toMatchObject({ fit: null, points: [], stopped: 'steps' });
  const calls = measure('const f = (n) => f(n) + 1', 'number').slowest;
  expect(calls).toMatchObject({ fit: null, points: [], stopped: 'stack' });
});

it('explains why code cannot run', () => {
  expect(measure('const a = 5;', 'array').error).toMatch('could not find a function');
  expect(measure('function f(n: number) { return n }', 'number').error).toMatch('SyntaxError');
  expect(measure('async function f(nums) { await 1 }', 'array').error).toMatch('async');
  expect(measure('const f = (n) => n.map((x) => x)', 'number').error).toMatch('TypeError');
  expect(() => countSteps('function f(nums) { return nums')).toThrow('never closed');
});

it('counts the same steps every time, also with random numbers', () => {
  const code = 'const f = (nums) => { while (Math.random() < 0.9) nums.pop(); }';
  const steps = () => measureInNode(code, 'array').orders.map(({ points }) => points);
  expect(steps()).toEqual(steps());
});

it('still gives code that JavaScript can read after adding the counters', () => {
  for (const { code } of [...complexityQuestions, ...templateCards])
    expect(() => new Function(countSteps(code!.javascript).code)).not.toThrow();
});
