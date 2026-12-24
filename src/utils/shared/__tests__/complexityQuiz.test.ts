import { complexityQuestions } from '../complexityQuiz';
import { rates } from '../growth';
import { growthLabel } from '../growthReport';
import { pickQuestions, topicsOf } from '../quiz';
import { measureInNode } from './measureInNode';

/**
 * What to run each question's JavaScript with. The others need two sizes, a
 * helper that the question leaves out, or ask about memory.
 */
const inputs: Record<string, [string, string?]> = {
  'one-loop': ['array'],
  'loops-in-a-row': ['array'],
  'every-pair': ['array'],
  'fixed-loop': ['string'],
  'square-root': ['number'],
  doubling: ['number'],
  'binary-search': ['sorted'],
  'loop-times-log': ['number'],
  harmonic: ['number'],
  'shrinking-work': ['number'],
  'sort-then-scan': ['array'],
  'list-lookup': ['array'],
  'set-lookup': ['array'],
  'queue-front': ['array'],
  'sorted-insert': ['array'],
  'every-substring': ['string'],
  'one-call': ['number'],
  'two-calls': ['number'],
  memo: ['number', 'n'],
  'two-halves': ['array', 'input, 0, n - 1'],
  'fast-power': ['number', '2, n'],
  'slice-recursion': ['array'],
  'doubling-array': ['number'],
  'grow-by-ten': ['number'],
  'sliding-window': ['array', 'input, n'],
  'next-greater': ['array'],
  'bst-search': [
    'number',
    '(() => { let node = null; for (let val = n; val > 0; val--) node = { val, left: null, right: node }; return node; })(), n',
  ],
};

it.each(Object.keys(inputs))('has the answer that a count of the steps gives: %s', (id) => {
  const question = complexityQuestions.find((item) => item.id === id)!;
  const [kind, args] = inputs[id];
  const { error, orders } = measureInNode(question.code!.javascript, kind, args);
  expect(error).toBe('');
  expect(growthLabel(orders[0].fit!, orders[0].points)).toBe(question.answer);
});

it('has four choices, one answer and code in four languages for every question', () => {
  expect(new Set(complexityQuestions.map(({ id }) => id)).size).toBe(complexityQuestions.length);
  for (const { choices, answer, code, explanation } of complexityQuestions) {
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain(answer);
    expect(Object.keys(code!)).toEqual(['python', 'java', 'cpp', 'javascript']);
    expect(explanation.join(' ').length).toBeGreaterThan(100);
  }
});

it('lists the choices from the slowest growth to the fastest', () => {
  const order = rates.map(({ label }) => label);
  for (const { choices } of complexityQuestions) {
    const known = choices.map((choice) => order.indexOf(choice)).filter((at) => at >= 0);
    expect(known).toEqual([...known].sort((a, b) => a - b));
  }
});

it('picks questions by topic and level, easy ones first', () => {
  const [topic] = topicsOf(complexityQuestions);
  const levels = pickQuestions(complexityQuestions, topic, '').map(({ level }) => level);
  expect(levels[0]).toBe('Easy');
  expect(levels[levels.length - 1]).not.toBe('Easy');
  expect(
    pickQuestions(complexityQuestions, '', 'Hard').every(({ level }) => level === 'Hard'),
  ).toBe(true);
  expect(pickQuestions(complexityQuestions, '', '')).toHaveLength(complexityQuestions.length);
});
