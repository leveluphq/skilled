import { stackQueueCode } from 'components/pages/Resources/tools/stackQueueCode';
import {
  bracketSteps,
  emptyRing,
  queueSteps,
  ringOrder,
  RingOperation,
  ringSteps,
  stackSteps,
} from '../stackQueueSteps';
import { itWithCpp, itWithJava, lineNames, plain, runCpp, runJava, runPython } from './runCode';

/** A fixed mix of adding and taking that fills, wraps and empties every structure. */
const plan = 'aaraaraaaaarrrarrrrrraarp'.split('');
const empty = { items: [], out: [], nextId: 0 };
const values = (items: ({ value: string } | null)[]) => items.map((item) => item?.value ?? null);

it('pushes and pops at the top', () => {
  let stack = { ...empty } as Parameters<typeof stackSteps>[0];
  const model: string[] = [];
  const taken: string[] = [];
  plan.forEach((move, at) => {
    const operation = move === 'a' ? 'push' : move === 'r' ? 'pop' : 'peek';
    const { steps, after } = stackSteps(stack, operation, `v${at}`);
    if (move === 'a') model.push(`v${at}`);
    if (move === 'r' && model.length) taken.push(model.pop()!);
    expect(values(after.items)).toEqual(model);
    expect(after.out).toEqual(taken);
    expect(steps[steps.length - 1].items).toEqual(after.items);
    stack = after;
  });
});

it('keeps a queue in order, with a pointer at each end', () => {
  let queue = { ...empty } as Parameters<typeof queueSteps>[0];
  const model: string[] = [];
  const taken: string[] = [];
  plan.forEach((move, at) => {
    const operation = move === 'a' ? 'enqueue' : move === 'r' ? 'dequeue' : 'peek';
    const { steps, after } = queueSteps(queue, operation, `v${at}`);
    if (move === 'a') model.push(`v${at}`);
    if (move === 'r' && model.length) taken.push(model.shift()!);
    expect(values(after.items)).toEqual(model);
    expect(after.out).toEqual(taken);
    const { rows, pointers } = steps[steps.length - 1];
    const { nodes } = rows[0];
    expect(values(nodes)).toEqual(model);
    expect(nodes.map(({ next }) => next)).toEqual([
      ...nodes.slice(1).map(({ id }) => id),
      ...(nodes.length ? [null] : []),
    ]);
    expect(pointers).toEqual({
      front: nodes[0]?.id ?? null,
      rear: nodes[nodes.length - 1]?.id ?? null,
    });
    queue = after;
  });
});

/** Every move of a deque, in an order that wraps both ends past the edge of the array. */
const ringPlan: RingOperation[] = [
  'remove-rear',
  'add-front',
  'add-front',
  'add-rear',
  'peek-rear',
  'remove-rear',
  'add-rear',
  'add-rear',
  'add-rear',
  'add-front',
  'peek-front',
  'remove-front',
  'remove-front',
  'add-rear',
  'add-rear',
  'remove-rear',
  'remove-front',
  'remove-front',
  'remove-front',
  'remove-rear',
  'remove-front',
  'peek-front',
  'add-rear',
];
/** The ring's answers, worked out on a plain list. */
const ringModel = (capacity: number, moves: RingOperation[]) => {
  const model: string[] = [];
  return moves.map((move, at) => {
    if (move === 'add-rear' && model.length < capacity) model.push(`v${at}`);
    if (move === 'add-front' && model.length < capacity) model.unshift(`v${at}`);
    const taken =
      move === 'remove-front'
        ? model.shift()
        : move === 'remove-rear'
          ? model.pop()
          : move === 'peek-front'
            ? model[0]
            : move === 'peek-rear'
              ? model[model.length - 1]
              : undefined;
    return { order: [...model], taken: taken ?? null };
  });
};

it.each([1, 4, 5, 8])('wraps a ring of %i slots around both ends', (capacity) => {
  let ring = emptyRing(capacity);
  ringModel(capacity, ringPlan).forEach(({ order }, at) => {
    const { steps, after } = ringSteps(ring, ringPlan[at], `v${at}`);
    expect(values(ringOrder(after))).toEqual(order);
    expect(after.slots.filter(Boolean)).toHaveLength(order.length);
    if (order.length) expect(after.slots[after.rear]?.value).toBe(order[order.length - 1]);
    const last = steps[steps.length - 1];
    expect(last).toMatchObject({ slots: after.slots, front: after.front, rear: after.rear });
    ring = after;
  });
});

const texts = ['', '()', '{[()()]}', '([)]', '(()', '())', ']', 'if (a[0]) { b(); }', 'abc', '((('];
/** Removes matching pairs until none are left. */
const isBalanced = (text: string) => {
  let left = text.replace(/[^()[\]{}]/g, '');
  while (/\(\)|\[\]|\{\}/.test(left)) left = left.replace(/\(\)|\[\]|\{\}/g, '');
  return !left;
};
it('checks brackets', () => {
  for (const text of texts) {
    const last = bracketSteps(text).pop()!;
    expect(last.result).toBe(isBalanced(text));
    if (last.result) expect(last.items).toEqual([]);
  }
});

it('highlights a line that every code panel has', () => {
  const used: Record<keyof typeof stackQueueCode, { line: string }[]> = {
    stack: [
      ...(['pop', 'peek', 'push'] as const).flatMap((name) => stackSteps(empty, name, '1').steps),
      ...(['pop', 'peek'] as const).flatMap(
        (name) => stackSteps(stackSteps(empty, 'push', '1').after, name).steps,
      ),
    ],
    queue: (() => {
      const one = queueSteps(empty, 'enqueue', '1');
      const two = queueSteps(one.after, 'enqueue', '2');
      return [
        ...one.steps,
        ...two.steps,
        ...(['dequeue', 'peek'] as const).flatMap((name) => [
          ...queueSteps(empty, name).steps,
          ...queueSteps(one.after, name).steps,
          ...queueSteps(two.after, name).steps,
        ]),
      ];
    })(),
    'circular-queue': [],
    deque: [],
    brackets: texts.flatMap((text) => bracketSteps(text)),
  };
  for (const capacity of [1, 4]) {
    let ring = emptyRing(capacity);
    for (const move of ringPlan) {
      const { steps, after } = ringSteps(ring, move, '1');
      used.deque.push(...steps);
      if (['add-rear', 'remove-front', 'peek-front'].includes(move))
        used['circular-queue'].push(...steps);
      ring = after;
    }
  }
  for (const name of Object.keys(used) as (keyof typeof used)[]) {
    const lines = Array.from(new Set(used[name].map(({ line }) => line)));
    expect(lines.length).toBeGreaterThan(3);
    for (const code of Object.values(stackQueueCode[name]))
      expect(lineNames(code)).toEqual(expect.arrayContaining(lines));
  }
});

/** The same calls on every structure, written for each language. Adding prints nothing. */
const calls = (language: string) => {
  const isPython = language === 'python';
  const end = isPython ? '' : ';';
  const make = (kind: string, size = '') =>
    ({
      python: `x = ${kind}(${size})`,
      javascript: `x = new ${kind}(${size})`,
      java: `${kind} ${kind.toLowerCase()} = new ${kind}(${size})`,
      cpp: `${kind} ${kind.toLowerCase()}${size && `(${size})`}`,
    })[language]! + end;
  const on = (kind: string) => (isPython || language === 'javascript' ? 'x' : kind.toLowerCase());
  const camel = (move: string) =>
    isPython ? move.replace('-', '_') : move.replace(/-(\w)/, (_, letter) => letter.toUpperCase());
  const lines: string[] = [];
  const expected: (string | null)[] = [];

  for (const [kind, add, take] of [
    ['Stack', 'push', 'pop'],
    ['Queue', 'enqueue', 'dequeue'],
  ]) {
    const model: string[] = [];
    lines.push(make(kind));
    plan.forEach((move, at) => {
      if (move === 'a') {
        model.push(`v${at}`);
        lines.push(`${on(kind)}.${add}("v${at}")${end}`);
        return;
      }
      const from = kind === 'Stack' ? model.length - 1 : 0;
      lines.push(`show(${on(kind)}.${move === 'r' ? take : 'peek'}())${end}`);
      expected.push(model[from] ?? null);
      if (move === 'r') model.splice(from, 1);
    });
  }
  const names: Partial<Record<RingOperation, string>> = {
    'add-rear': 'enqueue',
    'remove-front': 'dequeue',
    'peek-front': 'peek',
  };
  for (const kind of ['CircularQueue', 'Deque']) {
    const moves = ringPlan.filter((move) => kind === 'Deque' || names[move]);
    lines.push(make(kind, '4'));
    ringModel(4, moves).forEach(({ taken }, at) => {
      const name = kind === 'Deque' ? camel(moves[at]) : names[moves[at]];
      if (moves[at].startsWith('add')) lines.push(`${on(kind)}.${name}("v${at}")${end}`);
      else {
        lines.push(`show(${on(kind)}.${name}())${end}`);
        expected.push(taken);
      }
    });
  }
  for (const text of texts) {
    lines.push(
      `show(${isPython ? 'is_balanced' : 'isBalanced'}("${text}") ${
        isPython ? 'and "yes" or "no"' : '? "yes" : "no"'
      })${end}`,
    );
    expected.push(isBalanced(text) ? 'yes' : 'no');
  }
  return { lines, expected };
};
const source = (language: 'python' | 'java' | 'cpp' | 'javascript') =>
  Object.values(stackQueueCode).map((code) => plain(code[language]));
const check = (output: string, { expected }: ReturnType<typeof calls>) =>
  expect(
    output
      .split('\n')
      .slice(0, -1)
      .map((line) => line || null),
  ).toEqual(expected);

it('shows JavaScript that works', () => {
  const program = calls('javascript');
  const output: unknown[] = [];
  // eslint-disable-next-line no-new-func
  new Function('show', `let x;\n${[...source('javascript'), ...program.lines].join('\n')}`)(
    (value: unknown) => output.push(value),
  );
  expect(output).toEqual(program.expected);
});

it('shows Python that works', () => {
  const program = calls('python');
  const setup = `
class Node:
    def __init__(self, value):
        self.value, self.next = value, None
def show(value): print(value or "")`;
  check(runPython([setup, ...source('python'), ...program.lines].join('\n')), program);
});

itWithJava(
  'shows Java that works',
  () => {
    const program = calls('java');
    const classes = source('java');
    const brackets = classes.pop()!;
    const main = `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
class Node { String value; Node next; Node(String value) { this.value = value; } }
${classes.join('\n')}
class Main {
  static void show(String value) { System.out.println(value == null ? "" : value); }
  static ${brackets.replace('Deque<', 'java.util.Deque<').replace('ArrayDeque', 'java.util.ArrayDeque')}
  public static void main(String[] args) {
    ${program.lines.join('\n    ')}
  }
}`;
    check(runJava(main), program);
  },
  60000,
);

itWithCpp(
  'shows C++ that works',
  () => {
    const program = calls('cpp');
    const main = `#include <iostream>
#include <stack>
#include <string>
#include <unordered_map>
#include <vector>
struct Node { std::string value; Node* next = nullptr; };
void show(std::string value) { std::cout << value << "\\n"; }
${source('cpp').join('\n')}
int main() {
  ${program.lines.join('\n  ')}
}`;
    check(runCpp(main), program);
  },
  60000,
);
