export const treeKinds = ['search', 'avl', 'red-black'] as const;
export type TreeKind = (typeof treeKinds)[number];
export const treeActions = [
  'insert',
  'delete',
  'search',
  'successor',
  'minimum',
  'maximum',
] as const;
export type TreeAction = (typeof treeActions)[number];

export interface SearchNode {
  id: number;
  value: number;
  left: SearchNode | null;
  right: SearchNode | null;
  /** The levels in this subtree, as the algorithm last stored them. Only an AVL tree uses it. */
  height: number;
  /** Only a red-black tree uses it. */
  red: boolean;
}
type Side = 'left' | 'right';

/** One moment of an operation. The lists hold node ids. */
export interface SearchTreeStep {
  tree: SearchNode | null;
  /** The nodes walked through so far. */
  path: number[];
  /** Being compared or checked. */
  active: number[];
  /** Just added, moved, recolored or given a new value. */
  changed: number[];
  /** The one the operation is about: out of balance, being removed, the best so far. */
  special: number[];
  /** The answer. */
  done: number[];
  /** An empty spot that is one black node short, in a red-black tree. */
  gap?: { parent: number; side: Side };
  text: string;
  line: string;
  /** Rotations made so far. */
  rotations: number;
}
type Marks = Partial<Pick<SearchTreeStep, 'active' | 'changed' | 'special' | 'done' | 'gap'>>;

export const treeNodes = (tree: SearchNode | null): SearchNode[] =>
  tree ? [...treeNodes(tree.left), tree, ...treeNodes(tree.right)] : [];

export const treeLevels = (tree: SearchNode | null): number =>
  tree ? 1 + Math.max(treeLevels(tree.left), treeLevels(tree.right)) : 0;

const copy = (tree: SearchNode | null): SearchNode | null =>
  tree && { ...tree, left: copy(tree.left), right: copy(tree.right) };

const heightOf = (node: SearchNode | null) => (node ? node.height : 0);
export const balanceOf = (node: SearchNode) => heightOf(node.left) - heightOf(node.right);
/** +1, 0 or −1, the way balance factors are written. */
export const signed = (value: number) =>
  value > 0 ? `+${value}` : String(value).replace('-', '−');

/** The red-black rules this tree breaks right now. */
export function brokenRules(tree: SearchNode | null): ('root' | 'red' | 'black')[] {
  const broken = new Set<'root' | 'red' | 'black'>();
  if (tree?.red) broken.add('root');
  const blackNodes = (node: SearchNode | null): number => {
    if (!node) return 0;
    if (node.red && (node.left?.red || node.right?.red)) broken.add('red');
    const left = blackNodes(node.left);
    if (left !== blackNodes(node.right)) broken.add('black');
    return left + (node.red ? 0 : 1);
  };
  blackNodes(tree);
  return Array.from(broken);
}

/**
 * Runs a real operation on a plain, AVL or red-black tree and records every comparison,
 * link, rotation and color change. The last step holds the tree after the operation.
 */
export function searchTreeSteps(
  start: SearchNode | null,
  kind: TreeKind,
  action: TreeAction,
  value = 0,
): SearchTreeStep[] {
  let root = copy(start);
  let rotations = 0;
  let path: number[] = [];
  const steps: SearchTreeStep[] = [];

  const record = (line: string, text: string, marks: Marks = {}) =>
    steps.push({
      tree: copy(root),
      path: [...path],
      active: [],
      changed: [],
      special: [],
      done: [],
      ...marks,
      line,
      text,
      rotations,
    });
  const parentOf = (node: SearchNode) =>
    treeNodes(root).find(({ left, right }) => left === node || right === node) || null;
  const attach = (parent: SearchNode | null, side: Side, child: SearchNode | null) => {
    if (parent) parent[side] = child;
    else root = child;
  };
  const sideOf = (node: SearchNode, parent: SearchNode | null): Side =>
    parent?.right === node ? 'right' : 'left';

  /** One step down from a node that doesn't hold the value. */
  const stepDown = (node: SearchNode, wanted: number): Side => {
    const side = wanted < node.value ? 'left' : 'right';
    path.push(node.id);
    record(
      side,
      `${wanted} is ${side === 'left' ? 'smaller' : 'bigger'} than ${node.value}, so go ${side}.`,
      {
        active: [node.id],
      },
    );
    return side;
  };

  /** Lifts a node above its parent, which is a right rotation for a left child and a left one for a right child. */
  const rotateUp = (node: SearchNode, line: string, why = '', gap?: SearchTreeStep['gap']) => {
    const parent = parentOf(node)!;
    const above = parentOf(parent);
    const aboveSide = sideOf(parent, above);
    const side = sideOf(node, parent);
    const other = side === 'left' ? 'right' : 'left';
    const between = node[other];
    parent[side] = between;
    node[other] = parent;
    attach(above, aboveSide, node);
    for (const moved of [parent, node])
      moved.height = 1 + Math.max(heightOf(moved.left), heightOf(moved.right));
    rotations++;
    record(
      line,
      `Rotated ${other} at ${parent.value}: ${node.value} moved up and ${parent.value} is now its ${other} child.${
        between
          ? ` ${between.value} is between the two, so it moved over to the ${side} of ${parent.value}.`
          : ''
      }${why && ` ${why}`}`,
      { changed: [node.id, parent.id, ...(between ? [between.id] : [])], gap },
    );
  };

  const rebalance = (node: SearchNode) => {
    node.height = 1 + Math.max(heightOf(node.left), heightOf(node.right));
    const balance = balanceOf(node);
    const isBalanced = Math.abs(balance) <= 1;
    record(
      'update',
      `Back at ${node.value}. Its left side has ${levels(heightOf(node.left))} and its right side ${heightOf(
        node.right,
      )}, so its balance factor is ${signed(balance)}. ${
        isBalanced ? 'That is fine.' : `More than 1 apart means ${node.value} is out of balance.`
      }`,
      isBalanced ? { active: [node.id] } : { special: [node.id] },
    );
    if (isBalanced) return;
    const side: Side = balance > 0 ? 'left' : 'right';
    const other: Side = side === 'left' ? 'right' : 'left';
    const child = node[side]!;
    const childBalance = balanceOf(child);
    const isInside = side === 'left' ? childBalance < 0 : childBalance > 0;
    const heavy = child[isInside ? other : side]!;
    const name = `${side[0]}${(isInside ? other : side)[0]}`.toUpperCase();
    record(
      isInside ? `${side}-inside` : `${side}-outside`,
      `The tall part is on the ${isInside ? other : side} of ${node.value}'s ${side} child, ${child.value}. That is the ${name} case (${side}, ${
        isInside ? other : side
      }). ${
        isInside
          ? `It takes two rotations: first ${side} at ${child.value}, then ${other} at ${node.value}.`
          : `One ${other} rotation at ${node.value} fixes it.`
      }`,
      { special: [node.id], active: [child.id, heavy.id] },
    );
    if (isInside)
      rotateUp(
        heavy,
        `${side}-inside`,
        `Now the tall part is on the outside, as in the ${side === 'left' ? 'LL' : 'RR'} case.`,
      );
    rotateUp(node[side]!, `${side}-outside`, 'It is balanced again.');
  };

  // When nothing changes, the AVL code still checks every node on the way back up. There is
  // nothing for it to find, so `insert` and `remove` leave those steps out.
  const insert = () => {
    let parent: SearchNode | null = null;
    let side: Side = 'left';
    let node = root;
    const walked: SearchNode[] = [];
    while (node) {
      if (value === node.value) {
        record(
          'same',
          `${value} is already in the tree. Each value is kept once, so nothing changes.`,
          {
            done: [node.id],
          },
        );
        return;
      }
      side = stepDown(node, value);
      walked.push(node);
      parent = node;
      node = node[side];
    }
    const added: SearchNode = {
      id: 1 + Math.max(0, ...treeNodes(root).map(({ id }) => id)),
      value,
      left: null,
      right: null,
      height: 1,
      red: kind === 'red-black',
    };
    attach(parent, side, added);
    record(
      'place',
      `${
        parent
          ? `There is nothing on the ${side} of ${parent.value}, so ${value} goes there.`
          : `The tree is empty, so ${value} becomes the root.`
      }${
        kind === 'red-black'
          ? ' A new node starts red, because that adds no black node to any path.'
          : ''
      }`,
      { changed: [added.id] },
    );
    if (kind === 'avl') walked.reverse().forEach(rebalance);
    if (kind === 'red-black') fixRed(added);
  };

  /** Two red nodes in a row: recolor and move up, or rotate and stop. */
  const fixRed = (added: SearchNode) => {
    let node = added;
    let parent = parentOf(node);
    while (parent?.red) {
      const grand = parentOf(parent)!;
      const side = sideOf(parent, grand);
      const other = side === 'left' ? 'right' : 'left';
      const uncle = grand[other];
      record(
        'red-red',
        `${node.value} and its parent ${parent.value} are both red, and a red node can't have a red child. Look at the uncle, on the other side of ${grand.value}: ${
          uncle
            ? `${uncle.value} is ${uncle.red ? 'red' : 'black'}`
            : 'nothing there, which counts as black'
        }.`,
        { special: [node.id], active: [parent.id, ...(uncle ? [uncle.id] : [])] },
      );
      if (uncle?.red) {
        parent.red = false;
        uncle.red = false;
        grand.red = true;
        record(
          'recolor',
          `The uncle is red, so recolor: ${parent.value} and ${uncle.value} turn black, and ${grand.value} turns red. Every path still has as many black nodes as before.`,
          { changed: [parent.id, uncle.id, grand.id] },
        );
        node = grand;
        parent = parentOf(node);
        continue;
      }
      if (sideOf(node, parent) !== side) {
        rotateUp(
          node,
          'inside',
          `${node.value} was on the inside, so this puts the two red nodes in a straight line.`,
        );
        parent = node;
      }
      parent.red = false;
      grand.red = true;
      record(
        'outside',
        `The uncle is black, so a rotation is needed. First swap colors: ${parent.value} turns black and ${grand.value} turns red.`,
        { changed: [parent.id, grand.id] },
      );
      rotateUp(parent, 'lift', 'Both rules about red and black hold again.');
      break;
    }
    if (root!.red) {
      root!.red = false;
      record('root', `The root is always black, so color ${root!.value} black.`, {
        changed: [root!.id],
      });
    } else record('root', 'Every rule holds, so the tree is done.', { done: [added.id] });
  };

  const remove = () => {
    let node = root;
    let wanted = value;
    const walked: SearchNode[] = [];
    for (;;) {
      if (!node) {
        record(
          'missing',
          `There is nothing there, so ${wanted} is not in the tree. Nothing changes.`,
        );
        return;
      }
      if (wanted !== node.value) {
        const side = stepDown(node, wanted);
        walked.push(node);
        node = node[side];
        continue;
      }
      if (!node.left || !node.right) break;
      let next = node.right;
      record(
        'two-children',
        `Found ${wanted}. It has two children, so it can't just be taken out. The next bigger value can stand in for it: the smallest one on its right side.`,
        { special: [node.id] },
      );
      const seen = [next.id];
      while (next.left) {
        next = next.left;
        seen.push(next.id);
      }
      path.push(node.id, ...seen);
      record(
        'next',
        seen.length > 1
          ? `Go right once, then left as far as possible. That ends at ${next.value}.`
          : `Go right once. ${next.value} has nothing on its left, so it is the smallest there.`,
        { special: [node.id], active: [next.id] },
      );
      node.value = next.value;
      wanted = next.value;
      record(
        'copy',
        `Copy ${next.value} up${
          kind === 'red-black' ? ' and keep the color' : ''
        }. Now the old ${next.value} has to go, and it has at most one child.`,
        { changed: [node.id], special: [next.id] },
      );
      walked.push(node);
      node = node.right;
      if (kind === 'red-black') {
        node = next;
        break;
      }
    }

    const parent = parentOf(node);
    const side = sideOf(node, parent);
    const child = node.left || node.right;
    const line = node.left ? 'no-right' : 'no-left';
    record(
      line,
      child
        ? `${node.value} has one child, so ${child.value} can take its place.`
        : `${node.value} has no children, so it can be taken out.`,
      { special: [node.id], active: child ? [child.id] : [] },
    );
    attach(parent, side, child);
    path = path.filter((id) => id !== node!.id);
    if (kind === 'red-black') {
      fixBlack(node, child, parent, side);
      return;
    }
    record(
      line,
      child ? `${child.value} moved up.` : root ? 'It is gone.' : 'The tree is empty now.',
      {
        changed: child ? [child.id] : [],
      },
    );
    if (kind === 'avl') walked.reverse().forEach(rebalance);
  };

  /** A black node was removed: find a black node for the short side, or pass the problem up. */
  const fixBlack = (
    removed: SearchNode,
    child: SearchNode | null,
    firstParent: SearchNode | null,
    firstSide: Side,
  ) => {
    if (removed.red) {
      record(
        'was-red',
        `${removed.value} was red, so no path lost a black node. Every rule still holds.`,
      );
      return;
    }
    if (child) {
      record(
        'red-child',
        `${removed.value} was black, so the path through ${child.value} is one black node short.`,
        { special: [child.id] },
      );
      child.red = false;
      record('red-child', `${child.value} is red, so color it black. That makes up for it.`, {
        changed: [child.id],
      });
      return;
    }
    let parent = firstParent;
    let side = firstSide;
    let short: SearchNode | null = null;
    if (!parent) {
      record('short', 'It was the only node, so the tree is empty now.');
      return;
    }
    const spot = (): Marks =>
      short ? { special: [short.id] } : { gap: { parent: parent!.id, side } };
    record(
      'short',
      `${removed.value} was black, so the empty spot on the ${side} of ${parent.value} is one black node short. Its sibling decides how to fix that.`,
      spot(),
    );
    while (parent) {
      const other = side === 'left' ? 'right' : 'left';
      let sibling = parent[other]!;
      if (sibling.red) {
        sibling.red = false;
        parent.red = true;
        record(
          'red-sibling',
          `The sibling ${sibling.value} is red. Swap its color with ${parent.value}, so that a rotation can bring a black sibling next to the short side.`,
          { ...spot(), changed: [sibling.id, parent.id] },
        );
        rotateUp(sibling, 'red-sibling-lift', '', spot().gap);
        sibling = parent[other]!;
      }
      const near = sibling[side];
      let far = sibling[other];
      if (!near?.red && !far?.red) {
        sibling.red = true;
        record(
          'black-nephews',
          `The sibling ${sibling.value} is black and has no red child. Color it red, and now both sides of ${parent.value} are one black node short.`,
          { ...spot(), changed: [sibling.id] },
        );
        if (parent.red) {
          parent.red = false;
          record(
            'red-parent',
            `${parent.value} is red, so color it black. That gives both sides the black node they were missing.`,
            { changed: [parent.id] },
          );
          return;
        }
        short = parent;
        parent = parentOf(short);
        side = sideOf(short, parent);
        record(
          'move-up',
          parent
            ? `${short.value} is black already, so everything from ${short.value} down is one black node short. Do the same again one level up.`
            : `${short.value} is the root, so every path in the tree is one black node shorter. They all match again, and the tree is done.`,
          { special: [short.id] },
        );
        continue;
      }
      if (!far?.red) {
        near!.red = false;
        sibling.red = true;
        record(
          'near-nephew',
          `The sibling ${sibling.value} has a red child on the inside, ${near!.value}. Swap their colors, then rotate to bring the red to the outside.`,
          { ...spot(), changed: [near!.id, sibling.id] },
        );
        rotateUp(near!, 'near-nephew-lift', '', spot().gap);
        far = sibling;
        sibling = near!;
      }
      sibling.red = parent.red;
      parent.red = false;
      far!.red = false;
      record(
        'far-nephew',
        `The sibling ${sibling.value} has a red child on the outside, ${far!.value}. ${sibling.value} takes the color of ${parent.value}, and ${parent.value} and ${far!.value} turn black.`,
        { ...spot(), changed: [sibling.id, parent.id, far!.id] },
      );
      rotateUp(
        sibling,
        'far-nephew-lift',
        'The short side now has one more black node, so every rule holds.',
      );
      return;
    }
  };

  const search = () => {
    let node = root;
    while (node) {
      if (value === node.value) {
        path.push(node.id);
        record('found', `Found ${value} after looking at ${count(path.length, 'node')}.`, {
          done: [node.id],
        });
        return;
      }
      node = node[stepDown(node, value)];
    }
    record(
      'missing',
      `There is nothing there, so ${value} is not in the tree. That took ${count(path.length, 'comparison')}.`,
    );
  };

  const successor = () => {
    let best: SearchNode | null = null;
    let node = root;
    while (node) {
      path.push(node.id);
      if (node.value > value) {
        best = node;
        record(
          'candidate',
          `${node.value} is bigger than ${value}, so it could be the answer. Remember it, and look left for a closer one.`,
          { special: [node.id] },
        );
        node = node.left;
      } else {
        record(
          'right',
          `${node.value} is not bigger than ${value}, so the answer is further right.`,
          {
            active: [node.id],
            special: best ? [best.id] : [],
          },
        );
        node = node.right;
      }
    }
    record(
      'end',
      best
        ? `There is nothing left to check. ${best.value} is the smallest value bigger than ${value}, so it is the successor.`
        : `Nothing in the tree is bigger than ${value}, so it has no successor.`,
      { done: best ? [best.id] : [] },
    );
  };

  const extreme = (side: Side) => {
    let node = root!;
    path.push(node.id);
    while (node[side]) {
      record(side, `${node.value} has a ${side} child, so keep going ${side}.`, {
        active: [node.id],
      });
      node = node[side]!;
      path.push(node.id);
    }
    record(
      'found',
      `${node.value} has no ${side} child, so it is the ${side === 'left' ? 'smallest' : 'biggest'} value.`,
      { done: [node.id] },
    );
  };

  if (!root && action !== 'insert') {
    record('start', 'The tree is empty. Insert a value first.');
    return steps;
  }
  record(
    'start',
    {
      insert: `Insert ${value}.${root ? ` Start at the root, ${root.value}, and look for its place.` : ''}`,
      delete: `Delete ${value}. First find it, starting at the root.`,
      search: `Search for ${value}. Start at the root.`,
      successor: `Find the successor of ${value}, which is the next bigger value in the tree.`,
      minimum: 'Find the smallest value. Smaller values are always on the left.',
      maximum: 'Find the biggest value. Bigger values are always on the right.',
    }[action],
  );
  if (action === 'insert') insert();
  if (action === 'delete') remove();
  if (action === 'search') search();
  if (action === 'successor') successor();
  if (action === 'minimum') extreme('left');
  if (action === 'maximum') extreme('right');
  return steps;
}

const count = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? '' : 's'}`;
const levels = (amount: number) => count(amount, 'level');

export const lastTree = (steps: SearchTreeStep[]) => steps[steps.length - 1].tree;

/** Inserts values one after another and records it all, starting from an empty tree. */
export function buildSteps(values: number[], kind: TreeKind): SearchTreeStep[] {
  const steps: SearchTreeStep[] = [];
  for (const value of values) {
    const before = steps[steps.length - 1];
    const more = searchTreeSteps(before ? before.tree : null, kind, 'insert', value);
    for (const step of more)
      steps.push({ ...step, rotations: step.rotations + (before ? before.rotations : 0) });
  }
  return steps;
}

export const buildTree = (values: number[], kind: TreeKind): SearchNode | null =>
  values.length ? lastTree(buildSteps(values, kind)) : null;
