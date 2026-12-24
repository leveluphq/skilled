import { execFileSync } from 'child_process';
import { treeTraversalCode } from 'components/pages/Resources/tools/treeTraversalCode';
import {
  BinaryNode,
  MAX_NODES,
  parseTree,
  traversalSteps,
  treeFacts,
  TreeOrder,
  treeOrders,
} from '../binaryTree';

const trees = [
  '[]',
  '[1]',
  '[3,9,20,null,null,15,7]',
  '[4,2,6,1,3,5,7]',
  '[1,null,2,3]',
  '[1,2,3,null,4,5,null,6,7,8]',
  '[1,2,null,3,null,4,null,5]',
  '[1,null,2,null,3,null,4]',
  '[1,1,1,null,1]',
];

// Written a different way from the tool: join the parts of a list.
const expected: Record<TreeOrder, (node: BinaryNode | null) => string[]> = {
  preorder: (node) =>
    node ? [node.value, ...expected.preorder(node.left), ...expected.preorder(node.right)] : [],
  inorder: (node) =>
    node ? [...expected.inorder(node.left), node.value, ...expected.inorder(node.right)] : [],
  postorder: (node) =>
    node ? [...expected.postorder(node.left), ...expected.postorder(node.right), node.value] : [],
  'level-order': (node) => rows(node).flat(),
};
const rows = (node: BinaryNode | null): string[][] => {
  if (!node) return [];
  const left = rows(node.left);
  const right = rows(node.right);
  const below = left.length > right.length ? left : right;
  return [[node.value], ...below.map((_, at) => [...(left[at] || []), ...(right[at] || [])])];
};

const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
const lineNames = (code: string) => Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);
const withVal = (node: BinaryNode | null): unknown =>
  node && { val: node.value, left: withVal(node.left), right: withVal(node.right) };

describe.each(treeOrders)('%s', (order) => {
  describe.each(['recursive', 'iterative'] as const)('%s', (method) => {
    const code = treeTraversalCode(order, method);

    it('visits every node in the right order', () => {
      const used = new Set<string>();
      for (const source of trees) {
        const root = parseTree(source);
        const steps = traversalSteps(root, order, method);
        const last = steps[steps.length - 1];
        expect(last.output.map(({ value }) => value)).toEqual(expected[order](root));
        expect(last.waiting).toEqual([]);
        if (order === 'level-order')
          expect(last.levels.map((level) => level.map(({ value }) => value))).toEqual(rows(root));
        steps.forEach(({ line, text }) => {
          used.add(line);
          expect(text).not.toMatch(/undefined|null|NaN/);
        });
      }
      for (const source of Object.values(code)) expect(new Set(lineNames(source))).toEqual(used);
    });

    it('shows code that works', () => {
      const answers = trees.map((source) => {
        const root = parseTree(source);
        return order === 'level-order' ? rows(root) : expected[order](root);
      });
      const inputs = trees.map((source) => withVal(parseTree(source)));
      const js = plain(code.javascript);
      // eslint-disable-next-line no-new-func
      const run = new Function(`${js}\nreturn ${/function (\w+)/.exec(js)![1]};`)();
      expect(inputs.map(run)).toEqual(answers);
      const py = plain(code.python);
      const output = execFileSync('python3', [
        '-c',
        `import json, sys
from types import SimpleNamespace
${py}
trees = json.loads(sys.argv[1], object_hook=lambda fields: SimpleNamespace(**fields))
print(json.dumps([${/def (\w+)/.exec(py)![1]}(tree) for tree in trees]))`,
        JSON.stringify(inputs),
      ]);
      expect(JSON.parse(String(output))).toEqual(answers);
    });
  });
});

describe('reading a tree', () => {
  const read = (source: string) => rows(parseTree(source));
  it('reads what people paste', () => {
    const answer = [['3'], ['9', '20'], ['15', '7']];
    for (const source of [
      '[3,9,20,null,null,15,7]',
      'root = [3, 9, 20, null, null, 15, 7]',
      '3 9 20 None None 15 7',
      '3,9,20,#,#,15,7,null,null',
      '["3","9","20",null,null,"15","7"]',
    ])
      expect(read(source)).toEqual(answer);
    expect(read('[]')).toEqual([]);
    expect(read('')).toEqual([]);
    expect(read('[null]')).toEqual([]);
    expect(read('A B C')).toEqual([['A'], ['B', 'C']]);
  });
  it('explains what is wrong', () => {
    expect(() => parseTree('[1,null,null,2]')).toThrow('2 has no parent');
    expect(() => parseTree('[null,1]')).toThrow('1 has no parent');
    expect(() => parseTree('[1,[2,3]]')).toThrow('one list');
    expect(() => parseTree('[1,abcdefgh]')).toThrow('too long');
    expect(() =>
      parseTree(
        Array(MAX_NODES + 1)
          .fill(1)
          .join(),
      ),
    ).toThrow('nodes');
    expect(() => parseTree(`1${',2,null'.repeat(16)}`)).toThrow('levels');
  });
});

describe('facts about a tree', () => {
  const facts = (source: string) => treeFacts(parseTree(source));
  it('counts', () => {
    expect(facts('[3,9,20,null,null,15,7]')).toMatchObject({ nodes: 5, leaves: 3, height: 3 });
    expect(facts('[]')).toMatchObject({ nodes: 0, leaves: 0, height: 0 });
  });
  it.each([
    // tree, balanced, complete, search tree
    ['[]', 'Yes', 'Yes', 'Yes'],
    ['[4,2,6,1,3,5,7]', 'Yes', 'Yes', 'Yes'],
    ['[4,2,6,1]', 'Yes', 'Yes', 'Yes'],
    [
      '[3,9,20,null,null,15,7]',
      'Yes',
      'No. There is an empty spot before 15',
      'No. 9 is on the left side of 3',
    ],
    ['[1,null,2,null,3]', 'No. At 1, the left side is 0 tall and the right side is 2', 'No', 'Yes'],
    ['[5,3,8,1,6]', 'Yes', 'Yes', "No. 6 is on the left side of 5, but it isn't smaller"],
    ['[5,3,8,null,null,4]', 'Yes', 'No', "No. 4 is on the right side of 5, but it isn't bigger"],
    ['[2,2]', 'Yes', 'Yes', 'No. 2 is on the left side of 2'],
    ['[a,b,c]', 'Yes', 'Yes', 'Only checked'],
  ])('checks %s', (source, balanced, complete, search) => {
    const found = facts(source);
    expect(found.balanced).toMatch(new RegExp(`^${balanced}`));
    expect(found.complete).toMatch(new RegExp(`^${complete}`));
    expect(found.search).toMatch(new RegExp(`^${search}`));
  });
});
