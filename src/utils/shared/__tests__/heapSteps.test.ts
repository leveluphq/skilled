import { heapCode } from 'components/pages/Resources/tools/heapCode';
import {
  HeapAction,
  HeapItem,
  heapKinds,
  heapSteps,
  insertAllSteps,
  lastItems,
  outOfOrder,
  toItems,
} from '../heapSteps';
import { runPythonOn } from './runCode';

const makeRandom = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const valuesOf = (items: HeapItem[]) => items.map(({ value }) => value);
const ascending = (values: number[]) => [...values].sort((a, b) => a - b);
const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

describe.each(heapKinds)('%s heap', (kind) => {
  const random = makeRandom(11);
  const cases: {
    action: HeapAction;
    before: number[];
    after: number[];
    value: number;
    index: number;
  }[] = [];
  const used: Record<HeapAction, Set<string>> = {
    insert: new Set(),
    remove: new Set(),
    heapify: new Set(),
    change: new Set(),
  };
  /** Runs one operation, keeps it for the code test below, and checks what can be checked at every step. */
  const run = (before: HeapItem[], action: HeapAction, value = 0, index = 0) => {
    const steps = heapSteps(before, kind, action, { value, index });
    const after = lastItems(steps);
    cases.push({ action, before: valuesOf(before), after: valuesOf(after), value, index });
    for (const step of steps) {
      used[action].add(step.line);
      const marks = [...step.active, ...step.changed, ...step.special, ...step.done];
      if (marks.some((at) => at >= step.items.length))
        throw new Error(`Marks nothing: ${step.text}`);
      if (/undefined|null|NaN/.test(step.text)) throw new Error(step.text);
    }
    return after;
  };

  it('stays a heap through thousands of random operations', () => {
    let items: HeapItem[] = [];
    let expected: number[] = [];
    for (let round = 0; round < 1500; round++) {
      const value = Math.floor(random() * 50);
      const index = Math.floor(random() * items.length);
      const roll = random() * (Math.floor(round / 100) % 2 ? 1 : 1.6);
      const action = !items.length || roll > 0.7 ? 'insert' : roll > 0.4 ? 'change' : 'remove';
      if (action === 'insert') expected.push(value);
      if (action === 'change') expected.splice(expected.indexOf(items[index].value), 1, value);
      if (action === 'remove') {
        const top = kind === 'min' ? Math.min(...expected) : Math.max(...expected);
        expect(items[0].value).toBe(top);
        expected.splice(expected.indexOf(top), 1);
      }
      items = run(items, action, value, index);
      expected = ascending(expected);
      expect(outOfOrder(items, kind)).toEqual([]);
      expect(ascending(valuesOf(items))).toEqual(expected);
      expect(new Set(items.map(({ id }) => id)).size).toBe(items.length);
    }
  });

  it('heapifies any array, and gives it back in order', () => {
    for (let length = 0; length <= 31; length++) {
      const values = Array.from({ length }, () => Math.floor(random() * 40));
      const slower = insertAllSteps(values, kind);
      for (let items of [run(toItems(values), 'heapify'), slower.length ? lastItems(slower) : []]) {
        expect(outOfOrder(items, kind)).toEqual([]);
        const removed: number[] = [];
        while (items.length) {
          removed.push(items[0].value);
          items = run(items, 'remove');
        }
        expect(removed).toEqual(kind === 'min' ? ascending(values) : ascending(values).reverse());
      }
    }
  });

  it('shows code that does the same', () => {
    const actions = Object.keys(used) as HeapAction[];
    for (const action of actions)
      for (const code of Object.values(heapCode(kind, action)))
        expect(new Set(lineNames(code))).toEqual(used[action]);

    // eslint-disable-next-line no-new-func
    const js = new Function(
      `return { ${actions
        .map((action) => {
          const code = plain(heapCode(kind, action).javascript);
          return `${action}: (() => { ${code}\nreturn ${/function (\w+)/.exec(code)![1]}; })()`;
        })
        .join(', ')} };`,
    )();
    for (const { action, before, after, value, index } of cases) {
      const heap = [...before];
      js[action](
        ...{ insert: [heap, value], remove: [heap], heapify: [heap], change: [heap, index, value] }[
          action
        ],
      );
      expect(heap).toEqual(after);
    }

    const python = actions.map((action) => plain(heapCode(kind, action).python)).join('\n\n');
    const output = runPythonOn(
      `import json, sys
${python}
def run(case):
    heap, value, i = case['before'], case['value'], case['index']
    if case['action'] == 'insert': insert(heap, value)
    if case['action'] == 'remove': remove_top(heap)
    if case['action'] == 'heapify': heapify(heap)
    if case['action'] == 'change': change(heap, i, value)
    return heap
print(json.dumps([run(case) for case in json.load(sys.stdin)]))`,
      cases,
    );
    expect(JSON.parse(output)).toEqual(cases.map(({ after }) => after));
  });
});

it('does less work to heapify than to insert one at a time', () => {
  const values = Array.from({ length: 15 }, (_, at) => 15 - at);
  const end = (steps: ReturnType<typeof heapSteps>) => steps[steps.length - 1];
  const heapify = end(heapSteps(toItems(values), 'min', 'heapify'));
  const inserts = end(insertAllSteps(values, 'min'));
  expect([heapify.swaps, inserts.swaps]).toEqual([11, 34]);
});

it('says so when the heap is empty', () => {
  const steps = heapSteps([], 'min', 'remove');
  expect(steps).toHaveLength(1);
  expect(steps[0].text).toMatch(/empty/);
});
