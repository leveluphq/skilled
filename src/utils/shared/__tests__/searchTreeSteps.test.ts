import { execFileSync } from 'child_process';
import { searchTreeCode } from 'components/pages/Resources/tools/searchTreeCode';
import {
  balanceOf,
  brokenRules,
  buildSteps,
  buildTree,
  lastTree,
  SearchNode,
  searchTreeSteps,
  treeActions,
  TreeAction,
  TreeKind,
  treeKinds,
  treeLevels,
  treeNodes,
} from '../searchTreeSteps';
import { runPythonOn } from './runCode';

const valuesOf = (tree: SearchNode | null) => treeNodes(tree).map(({ value }) => value);
const oneToTen = Array.from({ length: 10 }, (_, at) => at + 1);
// The same numbers on every run, so a failure can be repeated.
const makeRandom = (seed: number) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

/** What is wrong with a finished tree. A plain list keeps thousands of checks fast. */
const problems = (tree: SearchNode | null, kind: TreeKind, expected: Set<number>) => {
  const nodes = treeNodes(tree);
  const values = valuesOf(tree);
  const found: string[] = [];
  if (values.join() !== [...expected].sort((a, b) => a - b).join()) found.push('wrong values');
  if (new Set(nodes.map(({ id }) => id)).size !== nodes.length) found.push('repeated id');
  if (kind === 'avl')
    for (const node of nodes) {
      const difference = treeLevels(node.left) - treeLevels(node.right);
      if (node.height !== treeLevels(node)) found.push(`wrong height at ${node.value}`);
      if (Math.abs(difference) > 1) found.push(`${node.value} is out of balance`);
    }
  if (kind === 'red-black') {
    found.push(...brokenRules(tree));
    if (treeLevels(tree) > 2 * Math.log2(nodes.length + 1)) found.push('too tall');
  }
  return found;
};

const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

describe.each(treeKinds)('%s tree', (kind) => {
  it('keeps its order and its rules through thousands of random inserts and deletes', () => {
    const lines = { insert: new Set<string>(), delete: new Set<string>() };
    for (const range of [12, 40, 200]) {
      const random = makeRandom(range);
      let tree: SearchNode | null = null;
      const expected = new Set<number>();
      for (let round = 0; round < 2000; round++) {
        const value = Math.floor(random() * range);
        // Long runs of mostly inserts and mostly deletes, so the tree grows and empties.
        const isInsert = random() < (Math.floor(round / 100) % 2 ? 0.25 : 0.75);
        const action = isInsert ? 'insert' : 'delete';
        const steps = searchTreeSteps(tree, kind, action, value);
        if (isInsert) expected.add(value);
        else expected.delete(value);
        tree = lastTree(steps);
        const wrong = problems(tree, kind, expected);
        for (const step of steps) {
          lines[action].add(step.line);
          const ids = new Set(treeNodes(step.tree).map(({ id }) => id));
          if (
            [...step.active, ...step.changed, ...step.special, ...step.done].some(
              (id) => !ids.has(id),
            )
          )
            wrong.push(`marks a missing node: ${step.text}`);
          if (/undefined|null|NaN/.test(step.text)) wrong.push(step.text);
        }
        expect(wrong).toEqual([]);
      }
    }
    // Every line that has a name was reached, and every step has a line.
    for (const action of ['insert', 'delete'] as const)
      for (const code of Object.values(searchTreeCode(kind, action)))
        expect(new Set(lineNames(code))).toEqual(lines[action]);
  });

  it('never changes the tree it is given', () => {
    const tree = buildTree([5, 3, 8, 1, 4], kind);
    const before = JSON.stringify(tree);
    searchTreeSteps(tree, kind, 'insert', 2);
    searchTreeSteps(tree, kind, 'delete', 5);
    expect(JSON.stringify(tree)).toBe(before);
  });

  it('shows code that builds the same trees', () => {
    type Case = { action: 'insert' | 'delete'; value: number; before: unknown; after: unknown };
    const flat = (node: SearchNode | null): unknown =>
      node && [
        node.value,
        flat(node.left),
        flat(node.right),
        kind === 'avl' ? node.height : 0,
        kind === 'red-black' && node.red,
      ];
    const cases: Case[] = [];
    const random = makeRandom(7);
    let tree: SearchNode | null = null;
    for (let round = 0; round < 1200; round++) {
      const value = Math.floor(random() * 30);
      const action = random() < (Math.floor(round / 60) % 2 ? 0.3 : 0.7) ? 'insert' : 'delete';
      const next = lastTree(searchTreeSteps(tree, kind, action, value));
      cases.push({ action, value, before: flat(tree), after: flat(next) });
      tree = next;
    }

    const js = (action: 'insert' | 'delete') => plain(searchTreeCode(kind, action).javascript);
    // eslint-disable-next-line no-new-func
    const runs = new Function(`
      const load = (flat, parent) => {
        if (!flat) return null;
        const node = { value: flat[0], height: flat[3], red: flat[4], parent };
        node.left = load(flat[1], node);
        node.right = load(flat[2], node);
        return node;
      };
      const save = (node) =>
        node && [node.value, save(node.left), save(node.right), node.height || 0, node.red || false];
      const insertCode = (() => { ${js('insert')}\nreturn insert; })();
      const deleteCode = (() => { ${js('delete')}\nreturn remove; })();
      return ({ action, value, before }) =>
        save((action === 'insert' ? insertCode : deleteCode)(load(before, null), value));
    `)();
    for (const one of cases) expect(runs(one)).toEqual(one.after);

    const py = (action: 'insert' | 'delete') => plain(searchTreeCode(kind, action).python);
    const output = runPythonOn(
      `import json, sys
${py('insert')}
${py('delete')}
class Loaded: pass
def load(flat, parent=None):
    if not flat: return None
    node = Loaded()
    node.value, node.height, node.red, node.parent = flat[0], flat[3], flat[4], parent
    node.left, node.right = load(flat[1], node), load(flat[2], node)
    return node
def save(node):
    return node and [node.value, save(node.left), save(node.right), getattr(node, 'height', 0), getattr(node, 'red', False)]
print(json.dumps([save((insert if c['action'] == 'insert' else delete)(load(c['before']), c['value'])) for c in json.load(sys.stdin)]))`,
      cases,
    );
    expect(JSON.parse(output)).toEqual(cases.map(({ after }) => after));
  });
});

describe('looking things up', () => {
  const values = [50, 30, 70, 20, 40, 60, 80, 65];
  const tree = buildTree(values, 'search');
  const sorted = [...values].sort((a, b) => a - b);
  const answers: Record<
    Exclude<TreeAction, 'insert' | 'delete'>,
    (value: number) => number | undefined
  > = {
    search: (value) => values.find((item) => item === value),
    successor: (value) => sorted.find((item) => item > value),
    minimum: () => sorted[0],
    maximum: () => sorted[sorted.length - 1],
  };
  it.each(Object.entries(answers))('%s finds the right node, in the code too', (name, answer) => {
    const action = name as TreeAction;
    const { python, javascript } = searchTreeCode('search', action);
    const js = plain(javascript);
    // eslint-disable-next-line no-new-func
    const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
    const used = new Set<string>();
    const wanted = [0, 20, 45, 50, 60, 65, 79, 80, 99];
    for (const value of wanted) {
      const steps = searchTreeSteps(tree, 'search', action, value);
      steps.forEach(({ line }) => used.add(line));
      const { done } = steps[steps.length - 1];
      const found = treeNodes(tree).find(({ id }) => id === done[0])?.value;
      expect(found).toBe(answer(value));
      expect(run(tree, value)?.value).toBe(answer(value));
    }
    const output = execFileSync('python3', [
      '-c',
      `import json, sys
from types import SimpleNamespace
${plain(python)}
tree = json.loads(sys.argv[1], object_hook=lambda fields: SimpleNamespace(**fields))
found = [${name}(tree${/imum/.test(name) ? '' : ', value'}) for value in json.loads(sys.argv[2])]
print(json.dumps([node and node.value for node in found]))`,
      JSON.stringify(tree),
      JSON.stringify(wanted),
    ]);
    expect(JSON.parse(String(output))).toEqual(wanted.map((value) => answer(value) ?? null));
    for (const code of [python, javascript])
      expect(lineNames(code)).toEqual(expect.arrayContaining([...used]));
  });
});

it('notices a red-black tree that breaks a rule', () => {
  const node = (value: number, red: boolean, left: SearchNode | null = null, right = left) => ({
    id: value,
    value,
    red,
    left,
    right,
    height: 0,
  });
  expect(brokenRules(node(2, true))).toEqual(['root']);
  expect(brokenRules(node(2, false, node(1, true, node(0, true))))).toEqual(['red']);
  expect(brokenRules(node(2, false, node(1, false), null))).toEqual(['black']);
  expect(brokenRules(node(2, false, node(1, true)))).toEqual([]);
});

it('turns 1 to 10 into a list, unless the tree balances itself', () => {
  expect(treeLevels(buildTree(oneToTen, 'search'))).toBe(10);
  expect(treeLevels(buildTree(oneToTen, 'avl'))).toBe(4);
  expect(treeLevels(buildTree(oneToTen, 'red-black'))).toBe(5);
});

it.each([
  ['LL', [30, 20, 10], 1],
  ['RR', [10, 20, 30], 1],
  ['LR', [30, 10, 20], 2],
  ['RL', [10, 30, 20], 2],
])('names the %s case and makes its rotations', (name, values, rotations) => {
  const steps = buildSteps(values, 'avl');
  expect(steps.some(({ text }) => text.includes(`the ${name} case`))).toBe(true);
  expect(steps[steps.length - 1].rotations).toBe(rotations);
  const tree = lastTree(steps)!;
  expect([tree.value, tree.left!.value, tree.right!.value, balanceOf(tree)]).toEqual([
    20, 10, 30, 0,
  ]);
});

it('explains an empty tree', () => {
  for (const action of treeActions.filter((item) => item !== 'insert')) {
    const steps = searchTreeSteps(null, 'search', action, 1);
    expect(steps).toHaveLength(1);
    expect(steps[0].text).toMatch(/empty/);
  }
});
