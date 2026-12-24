export interface BinaryNode {
  id: number;
  value: string;
  left: BinaryNode | null;
  right: BinaryNode | null;
}

export const MAX_NODES = 63;
export const MAX_LEVELS = 16;
const MAX_LENGTH = 6;
const missing = ['null', 'none', 'nil', 'undefined', '#', 'n'];

export const treeLevels = (root: BinaryNode | null): number =>
  root ? 1 + Math.max(treeLevels(root.left), treeLevels(root.right)) : 0;

/**
 * Reads a tree the way LeetCode writes it: level by level, with null for a missing child
 * and nothing at all for the children of a missing child. Quotes and brackets are optional.
 */
export function parseTree(source: string): BinaryNode | null {
  const inside = /\[(.*)\]/s.exec(source);
  const parts = (inside ? inside[1] : source).split(/[\s,]+/).filter(Boolean);
  const values = parts.map((part) => part.replace(/^(["'])(.*)\1$/, '$2'));
  const strange = values.find((value) => /[[\]{}"':=]/.test(value) || !value);
  if (strange !== undefined)
    throw new Error('Enter one list of values, such as [3,9,20,null,null,15,7].');
  const long = values.find((value) => value.length > MAX_LENGTH);
  if (long && !missing.includes(long.toLowerCase()))
    throw new Error(
      `Keep every value to ${MAX_LENGTH} characters or fewer. "${long}" is too long.`,
    );

  const nodes = values.map((value, id): BinaryNode | null =>
    missing.includes(value.toLowerCase()) ? null : { id, value, left: null, right: null },
  );
  if (nodes.filter(Boolean).length > MAX_NODES)
    throw new Error(`Use up to ${MAX_NODES} nodes, so the drawing stays readable.`);
  const [root = null, ...rest] = nodes;
  const parents = root ? [root] : [];
  for (let at = 0; at < rest.length; at += 2) {
    const [left, right = null] = rest.slice(at, at + 2);
    const parent = parents.shift();
    const orphan = !parent && (left || right);
    if (orphan)
      throw new Error(
        `${orphan.value} has no parent to hang from. Leave out the children of a null: each pair of values belongs to the next node that exists.`,
      );
    if (parent) {
      parent.left = left;
      parent.right = right;
      for (const child of [left, right]) if (child) parents.push(child);
    }
  }
  if (treeLevels(root) > MAX_LEVELS)
    throw new Error(`Use up to ${MAX_LEVELS} levels, so the drawing stays readable.`);
  return root;
}

/** The other way around: a tree as an array, without the nulls at the end. */
export function treeToArray(root: BinaryNode | null): string {
  const values: string[] = [];
  for (const queue = [root]; queue.length;) {
    const node = queue.shift()!;
    values.push(node ? node.value : 'null');
    if (node) queue.push(node.left, node.right);
  }
  while (values[values.length - 1] === 'null') values.pop();
  return `[${values.join(',')}]`;
}

/** What people ask about a tree. Each answer starts with Yes or No, and a No says where. */
export function treeFacts(root: BinaryNode | null) {
  let nodes = 0;
  let leaves = 0;
  let balanced = 'Yes';
  let search = 'Yes';
  const check = (
    node: BinaryNode | null,
    above: BinaryNode | null,
    below: BinaryNode | null,
  ): number => {
    if (!node) return 0;
    nodes++;
    if (!node.left && !node.right) leaves++;
    if (!/^-?\d+(\.\d+)?$/.test(node.value)) search = 'Only checked when every value is a number';
    else if (search === 'Yes' && above && Number(node.value) <= Number(above.value))
      search = `No. ${node.value} is on the right side of ${above.value}, but it isn't bigger`;
    else if (search === 'Yes' && below && Number(node.value) >= Number(below.value))
      search = `No. ${node.value} is on the left side of ${below.value}, but it isn't smaller`;
    const left = check(node.left, above, node);
    const right = check(node.right, node, below);
    if (balanced === 'Yes' && Math.abs(left - right) > 1)
      balanced = `No. At ${node.value}, the left side is ${left} tall and the right side is ${right}`;
    return 1 + Math.max(left, right);
  };
  const height = check(root, null, null);

  let complete = 'Yes';
  const queue = [root];
  let gap = false;
  while (queue.length && complete === 'Yes') {
    const node = queue.shift()!;
    if (node && gap) complete = `No. There is an empty spot before ${node.value}`;
    if (node) queue.push(node.left, node.right);
    else gap = true;
  }
  return { nodes, leaves, height, balanced, complete, search };
}

export const treeOrders = ['inorder', 'preorder', 'postorder', 'level-order'] as const;
export type TreeOrder = (typeof treeOrders)[number];
export type TraversalMethod = 'recursive' | 'iterative';

/** One moment of a traversal. */
export interface TraversalStep {
  current?: BinaryNode;
  /** The call stack, the stack or the queue, in order. */
  waiting: BinaryNode[];
  output: BinaryNode[];
  /** Level order collects one list for each level. */
  levels: BinaryNode[][];
  text: string;
  line: string;
}

/** Runs a real traversal and records it. Level order has no recursive version here. */
export function traversalSteps(
  root: BinaryNode | null,
  order: TreeOrder,
  method: TraversalMethod,
): TraversalStep[] {
  const steps: TraversalStep[] = [];
  const waiting: BinaryNode[] = [];
  const output: BinaryNode[] = [];
  const levels: BinaryNode[][] = [];
  const record = (line: string, text: string, current?: BinaryNode) =>
    steps.push({
      current,
      waiting: [...waiting],
      output: [...output],
      levels: levels.map((level) => [...level]),
      text,
      line,
    });

  const walk = (node: BinaryNode) => {
    const { value, left, right } = node;
    const goLeft = (text: string) => {
      record(
        'left',
        `${text} ${left ? `Call walk(${left.value}).` : `${value} has no left child, so that call returns right away.`}`,
        node,
      );
      if (left) walk(left);
    };
    const goRight = (text: string) => {
      record(
        'right',
        `${text} ${right ? `Call walk(${right.value}).` : `${value} has no right child, so that call returns right away.`}`,
        node,
      );
      if (right) walk(right);
    };
    const visit = (text: string) => {
      output.push(node);
      record('visit', `${text} Add ${value} to the output.`, node);
    };
    waiting.push(node);
    if (order === 'preorder') {
      visit(`At ${value}. The node comes before both of its sides.`);
      goLeft('Then the left side.');
      goRight(`The left side of ${value} is done, so now the right side.`);
    }
    if (order === 'inorder') {
      goLeft(`At ${value}. The left side comes first.`);
      visit(`The left side of ${value} is done.`);
      goRight('Then the right side.');
    }
    if (order === 'postorder') {
      goLeft(`At ${value}. The left side comes first.`);
      goRight(`The left side of ${value} is done, so now the right side.`);
      visit(`Both sides of ${value} are done.`);
    }
    waiting.pop();
  };

  const goDownLeft = (from: BinaryNode | null) => {
    for (let node = from; node; node = node.left) {
      waiting.push(node);
      record(
        'push',
        `Put ${node.value} on the stack, to come back to later. ${
          node.left ? `Go left to ${node.left.value}.` : 'It has no left child, so stop going left.'
        }`,
        node,
      );
    }
  };

  record('start', root ? 'The tree before we start. The output is empty.' : 'The tree is empty.');
  if (root && order === 'level-order') {
    waiting.push(root);
    while (waiting.length) {
      const size = waiting.length;
      levels.push([]);
      record(
        'level',
        `Level ${levels.length} starts. The queue holds exactly this level: ${
          size === 1 ? '1 node' : `${size} nodes`
        }.`,
      );
      for (let i = 0; i < size; i++) {
        const node = waiting.shift()!;
        output.push(node);
        levels[levels.length - 1].push(node);
        const children = [node.left, node.right].filter((child): child is BinaryNode => !!child);
        record(
          'visit',
          `Take ${node.value} from the front of the queue and add it to the output.${
            children.length ? '' : ' It has no children.'
          }`,
          node,
        );
        if (!children.length) continue;
        waiting.push(...children);
        record(
          'push',
          `Put ${children.map(({ value }) => value).join(' and ')} at the back of the queue, to wait for the next level.`,
          node,
        );
      }
    }
  } else if (root && method === 'recursive') {
    walk(root);
  } else if (root && order === 'preorder') {
    waiting.push(root);
    while (waiting.length) {
      const node = waiting.pop()!;
      const { value, left, right } = node;
      output.push(node);
      record(
        'visit',
        `Take ${value} off the top of the stack and add it to the output.${
          left || right ? '' : ' It has no children.'
        }`,
        node,
      );
      if (right) waiting.push(right);
      if (left) waiting.push(left);
      if (left && right)
        record(
          'push',
          `Put its right child ${right.value} on the stack, then its left child ${left.value}. Now ${left.value} is on top, so it comes off first.`,
          node,
        );
      else if (left || right)
        record('push', `Put its only child ${(left || right)!.value} on the stack.`, node);
    }
  } else if (root && order === 'inorder') {
    goDownLeft(root);
    while (waiting.length) {
      const node = waiting.pop()!;
      output.push(node);
      record(
        'visit',
        `Everything left of ${node.value} is done. Take it off the stack and add it to the output.`,
        node,
      );
      record(
        'right',
        node.right
          ? `Go right from ${node.value} to ${node.right.value}, and from there as far left as possible.`
          : `${node.value} has no right child, so go back to the stack.`,
        node,
      );
      goDownLeft(node.right);
    }
  } else if (root) {
    let last: BinaryNode | null = null;
    goDownLeft(root);
    while (waiting.length) {
      const top: BinaryNode = waiting[waiting.length - 1];
      if (top.right && top.right !== last) {
        record(
          'right',
          `${top.value} is on top, but its right side isn't done yet. Leave it there and go right to ${top.right.value}.`,
          top,
        );
        goDownLeft(top.right);
        continue;
      }
      waiting.pop();
      output.push(top);
      record(
        'visit',
        `${
          top.right
            ? `The last value added was ${top.right.value}, the right child of ${top.value}, so both sides are done.`
            : `${top.value} has no right child to wait for.`
        } Take ${top.value} off the stack and add it to the output.`,
        top,
      );
      last = top;
    }
  }
  record(
    'end',
    root
      ? `Done. The output is ${output.map(({ value }) => value).join(', ')}.`
      : 'There is nothing to visit, so the output is empty.',
  );
  return steps;
}
