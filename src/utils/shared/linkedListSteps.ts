export const listOperations = [
  'insert-head',
  'insert-tail',
  'insert-index',
  'delete-head',
  'delete-tail',
  'delete-value',
  'delete-index',
  'search',
  'reverse',
  'middle',
  'cycle',
  'nth-from-end',
  'merge',
] as const;
export type ListOperation = (typeof listOperations)[number];

/** An id stays with its node, so a drawing can follow the node when it moves. */
export interface ListItem {
  id: number;
  value: number;
}

export interface ListOptions {
  isDoubly?: boolean;
  /** The value to insert, delete or find. */
  value?: number;
  /** The index to insert or delete at, or where the last node of a cycle points. */
  index?: number;
  /** Which node from the end to remove, from 1. */
  n?: number;
  /** The list to merge with. Both lists have to be sorted. */
  second?: ListItem[];
}

/** A node as it is drawn. `next` and `prev` are the ids it points at. */
export interface DrawnNode extends ListItem {
  next: number | null;
  prev: number | null;
}

/** One moment of an operation. Nodes are named by id. */
export interface ListStep {
  /** One row for each list, in the order to draw. Merging has three. */
  rows: { label?: string; nodes: DrawnNode[] }[];
  /** Every variable that points at a node, or at nothing. */
  pointers: Record<string, number | null>;
  /** Being looked at. */
  active: number[];
  /** New, or on the way out. */
  changed: number[];
  /** Finished, or the answer. */
  done: number[];
  /** The links just written, such as "4.next". */
  links: string[];
  text: string;
  line: string;
  /** Steps along a link so far. */
  moves: number;
  /** Changes to a `next` or `prev` so far. */
  writes: number;
}

interface Node extends ListItem {
  next: Node | null;
  prev: Node | null;
}
type Pointers = Record<string, Node | null>;
type Marks = Partial<Record<'active' | 'changed' | 'done', (Node | null)[]>> & { links?: string[] };

const list = (values: number[]) => values.join(' → ') || 'an empty list';
const times = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** Runs a real linked list operation and records every pointer move and link change. */
export function linkedListSteps(
  items: ListItem[],
  operation: ListOperation,
  { isDoubly = false, value = 0, index = 0, n = 1, second = [] }: ListOptions = {},
): { steps: ListStep[]; after: ListItem[] } {
  const steps: ListStep[] = [];
  let nextId = 1 + Math.max(-1, ...items.map(({ id }) => id), ...second.map(({ id }) => id));
  let moves = 0;
  let writes = 0;

  const build = (source: ListItem[]) => {
    const nodes = source.map((item): Node => ({ ...item, next: null, prev: null }));
    nodes.forEach((node, at) => {
      node.next = nodes[at + 1] || null;
      if (isDoubly) node.prev = nodes[at - 1] || null;
    });
    return nodes;
  };
  /** The nodes in the order they are drawn, which is not always the order of the links. */
  let row = build(items);
  let rows: { label?: string; nodes: Node[] }[] | null = null;
  let head: Node | null = row[0] || null;
  let tail: Node | null = row[row.length - 1] || null;

  const record = (line: string, text: string, pointers: Pointers = {}, marks: Marks = {}) => {
    const ids = (nodes: (Node | null)[] = []) =>
      nodes.filter((node): node is Node => !!node).map(({ id }) => id);
    const named: Pointers = rows ? pointers : { head, ...(isDoubly && { tail }), ...pointers };
    steps.push({
      rows: (rows || [{ nodes: row }]).map(({ label, nodes }) => ({
        label,
        nodes: nodes.map(({ id, value: held, next, prev }) => ({
          id,
          value: held,
          next: next && next.id,
          prev: prev && prev.id,
        })),
      })),
      pointers: Object.fromEntries(
        Object.entries(named).map(([name, node]) => [name, node && node.id]),
      ),
      active: ids(marks.active),
      changed: ids(marks.changed),
      done: ids(marks.done),
      links: marks.links || [],
      text,
      line,
      moves,
      writes,
    });
  };
  const create = (held: number): Node => ({ id: nextId++, value: held, next: null, prev: null });
  /** Changes a link, and returns its name so the drawing can mark it. */
  const link = (from: Node, field: 'next' | 'prev', to: Node | null) => {
    from[field] = to;
    writes++;
    return `${from.id}.${field}`;
  };
  const follow = (node: Node, field: 'next' | 'prev' = 'next') => {
    moves++;
    return node[field];
  };
  const inOrder = () => {
    const nodes: Node[] = [];
    for (let node = head; node; node = node.next) nodes.push(node);
    return nodes;
  };
  const values = () => inOrder().map((node) => node.value);
  /** Redraws the list in the order of its links, once the operation is over. */
  const finish = (line: string, text: string, done: (Node | null)[] = []) => {
    row = inOrder();
    record(line, text, {}, { done });
  };
  const gone = (node: Node) => `Nothing points at ${node.value} any more, so it's out of the list.`;

  /** Takes a node out of a doubly linked list. */
  const unlink = (node: Node) => {
    const { prev, next } = node;
    if (prev) {
      const links = [link(prev, 'next', next)];
      record(
        'skip-next',
        `Point ${prev.value} past it, at ${next ? next.value : 'null'}.`,
        { current: node },
        { changed: [node], links },
      );
    } else {
      head = next;
      record(
        'head',
        `${node.value} is the first node, so move head to ${next ? next.value : 'null'}.`,
        { current: node },
        { changed: [node] },
      );
    }
    if (next) {
      const links = [link(next, 'prev', prev)];
      record(
        'skip-prev',
        `Point ${next.value} back past it, at ${prev ? prev.value : 'null'}.`,
        { current: node },
        { changed: [node], links },
      );
    } else {
      tail = prev;
      record(
        'tail',
        `${node.value} is the last node, so move tail to ${prev ? prev.value : 'null'}.`,
        { current: node },
        { changed: [node] },
      );
    }
    finish('done', `${gone(node)} The list is now ${list(values())}.`);
  };

  if (operation === 'insert-head') {
    record('start', `Insert ${value} at the front of the list.`);
    const node = create(value);
    row = [node, ...row];
    record(
      'create',
      `Make a new node that holds ${value}. It isn't part of the list yet.`,
      { node },
      { changed: [node] },
    );
    if (head) {
      record(
        'link-node',
        `Point the new node at the old head, ${head.value}.`,
        { node },
        { changed: [node], links: [link(node, 'next', head)] },
      );
    } else record('link-node', `The list is empty, so the new node points at null.`, { node });
    if (isDoubly && head) {
      const links = [link(head, 'prev', node)];
      record(
        'link-back',
        `Point ${head.value} back at the new node.`,
        { node },
        { changed: [node], links },
      );
    } else if (isDoubly) {
      tail = node;
      record('tail', 'It is the only node, so it is the tail too.', { node }, { changed: [node] });
    }
    head = node;
    finish('done', `Move head to the new node. The list is now ${list(values())}.`, [node]);
  }

  if (operation === 'insert-tail') {
    record('start', `Insert ${value} at the end of the list.`);
    const node = create(value);
    row = [...row, node];
    record(
      'create',
      `Make a new node that holds ${value}. Nothing points at it yet.`,
      { node },
      { changed: [node] },
    );
    if (isDoubly) {
      const last = tail;
      if (last) {
        record(
          'link-node',
          `The list keeps a tail pointer, so there's no walking. Point the new node back at ${last.value}.`,
          { node },
          { changed: [node], links: [link(node, 'prev', last)] },
        );
        const links = [link(last, 'next', node)];
        record(
          'link-back',
          `Point ${last.value} at the new node.`,
          { node },
          { changed: [node], links },
        );
      } else {
        record('link-node', 'The list is empty, so there is no node to point back at.', { node });
        head = node;
        record('head', 'It is the only node, so it is the head too.', { node });
      }
      tail = node;
      finish('done', `Move tail to the new node. The list is now ${list(values())}.`, [node]);
    } else if (!head) {
      head = node;
      finish('empty', `The list was empty, so the new node is the whole list.`, [node]);
    } else {
      let current: Node = head;
      record(
        'first',
        'We only have the head, so we have to walk to the end.',
        { node, current },
        { active: [current], changed: [node] },
      );
      while (current.next) {
        current = follow(current) as Node;
        record(
          'walk',
          `Move current to ${current.value}.`,
          { node, current },
          { active: [current], changed: [node] },
        );
      }
      record(
        'stop',
        `${current.value} points at null, so it is the last node.`,
        { node, current },
        { active: [current], changed: [node] },
      );
      const links = [link(current, 'next', node)];
      record(
        'link',
        `Point ${current.value} at the new node.`,
        { node, current },
        { active: [current], changed: [node], links },
      );
      finish('done', `The list is now ${list(values())}.`, [node]);
    }
  }

  if (operation === 'insert-index' && isDoubly) {
    let prev: Node | null = null;
    let current: Node | null = head;
    record('start', `Insert ${value} at index ${index}.`);
    record(
      'first',
      'Start current at the head. prev follows one node behind.',
      { prev, current },
      { active: [current] },
    );
    for (let i = 0; i < index; i++) {
      const node: Node = current!;
      prev = node;
      current = follow(node);
      record(
        'walk',
        `Move both along. current is at index ${i + 1}${current ? '' : ', past the last node'}.`,
        { prev, current },
        { active: [current] },
      );
    }
    const node = create(value);
    row = [...row.slice(0, index), node, ...row.slice(index)];
    const pointers = { prev, current, node };
    record('create', `Make a new node that holds ${value}.`, pointers, { changed: [node] });
    const links = [];
    if (prev) links.push(link(node, 'prev', prev));
    if (current) links.push(link(node, 'next', current));
    record(
      'link-node',
      `Point the new node both ways first: back at ${prev ? prev.value : 'null'} and on to ${
        current ? current.value : 'null'
      }.`,
      pointers,
      { changed: [node], links },
    );
    if (prev) {
      record('link-prev', `Point ${prev.value} at the new node.`, pointers, {
        changed: [node],
        links: [link(prev, 'next', node)],
      });
    } else {
      head = node;
      record('head', 'Nothing comes before it, so it is the new head.', pointers, {
        changed: [node],
      });
    }
    if (current) {
      record('link-next', `Point ${current.value} back at the new node.`, pointers, {
        changed: [node],
        links: [link(current, 'prev', node)],
      });
    } else {
      tail = node;
      record('tail', 'Nothing comes after it, so it is the new tail.', pointers, {
        changed: [node],
      });
    }
    finish('done', `The list is now ${list(values())}.`, [node]);
  }

  if (operation === 'insert-index' && !isDoubly) {
    record('start', `Insert ${value} at index ${index}.`);
    if (index === 0) {
      const node = create(value);
      row = [node, ...row];
      const links = head ? [link(node, 'next', head)] : [];
      record(
        'front',
        `Index 0 is the front, so the new node points at the old head${
          head ? `, ${head.value}` : ', which is null'
        }.`,
        { node },
        { changed: [node], links },
      );
      head = node;
      finish('front', `Return the new node as the head. The list is now ${list(values())}.`, [
        node,
      ]);
    } else {
      let prev = head!;
      record(
        'first',
        `We need the node just before index ${index}. Start prev at the head.`,
        { prev },
        { active: [prev] },
      );
      for (let i = 1; i < index; i++) {
        prev = follow(prev)!;
        record('walk', `Move prev to ${prev.value}, at index ${i}.`, { prev }, { active: [prev] });
      }
      const node = create(value);
      row = [...row.slice(0, index), node, ...row.slice(index)];
      record(
        'create',
        `prev is in the right place. Make a new node that holds ${value}.`,
        { prev, node },
        { active: [prev], changed: [node] },
      );
      const rest = prev.next;
      const links = rest ? [link(node, 'next', rest)] : [];
      record(
        'link-node',
        rest
          ? `Point the new node at ${rest.value} first. If we changed ${prev.value} first, we would lose the rest of the list.`
          : `${prev.value} is the last node, so the new node points at null.`,
        { prev, node },
        { active: [prev], changed: [node], links },
      );
      record(
        'link-prev',
        `Now point ${prev.value} at the new node.`,
        { prev, node },
        { active: [prev], changed: [node], links: [link(prev, 'next', node)] },
      );
      finish('done', `The list is now ${list(values())}.`, [node]);
    }
  }

  if (operation === 'delete-head') {
    record('start', 'Delete the first node.');
    const first = head;
    if (!first) record('empty', "The list is empty, so there's nothing to delete.");
    else {
      head = first.next;
      record(
        'unlink',
        `Move head to ${head ? head.value : 'null'}. That is the whole job, however long the list is.`,
        {},
        { changed: [first] },
      );
      if (isDoubly && head) {
        const links = [link(head, 'prev', null)];
        record(
          'clear',
          `${head.value} is first now, so its prev becomes null.`,
          {},
          { changed: [first], links },
        );
      } else if (isDoubly) {
        tail = null;
        record('clear-tail', 'That was the only node, so tail becomes null too.');
      }
      finish('done', `${gone(first)} The list is now ${list(values())}.`);
    }
  }

  if (operation === 'delete-tail') {
    record('start', 'Delete the last node.');
    const last = row[row.length - 1];
    if (!last) record('empty', "The list is empty, so there's nothing to delete.");
    else if (isDoubly) {
      tail = last.prev;
      record(
        'unlink',
        `Move tail back to ${tail ? tail.value : 'null'}. ${
          tail ? `${last.value} knew the node before it, so there's no walking.` : ''
        }`.trim(),
        {},
        { changed: [last] },
      );
      if (tail) {
        const links = [link(tail, 'next', null)];
        record(
          'clear',
          `${tail.value} is last now, so its next becomes null.`,
          {},
          { changed: [last], links },
        );
      } else {
        head = null;
        record('clear-head', 'That was the only node, so head becomes null too.');
      }
      finish('done', `${gone(last)} The list is now ${list(values())}.`);
    } else if (!head!.next) {
      head = null;
      finish('single', `${last.value} is the only node, so the list ends up empty.`);
    } else {
      let prev = head!;
      record(
        'first',
        'A node only knows the one after it, so we have to find the second to last node. Start prev at the head.',
        { prev },
        { active: [prev] },
      );
      while (prev.next!.next) {
        prev = follow(prev)!;
        record('walk', `Move prev to ${prev.value}.`, { prev }, { active: [prev] });
      }
      record(
        'stop',
        `The node after ${prev.value} is the last one, so stop here.`,
        { prev },
        { active: [prev], changed: [last] },
      );
      const links = [link(prev, 'next', null)];
      record(
        'unlink',
        `Point ${prev.value} at null.`,
        { prev },
        { active: [prev], changed: [last], links },
      );
      finish('done', `${gone(last)} The list is now ${list(values())}.`);
    }
  }

  if (operation === 'delete-value') {
    let prev: Node | null = null;
    let current: Node | null = head;
    // A doubly linked node knows the one before it, so its code has no prev variable.
    const pointers = (): Pointers => (isDoubly ? { current } : { prev, current });
    record('start', `Delete the first node that holds ${value}.`);
    record(
      'first',
      isDoubly
        ? 'Start current at the head.'
        : 'Start current at the head. prev follows one node behind, because that is the node whose link will change.',
      pointers(),
      { active: [current] },
    );
    while (current && current.value !== value) {
      record('compare', `${current.value} is not ${value}, so keep going.`, pointers(), {
        active: [current],
      });
      prev = current;
      current = follow(current);
      record(
        'walk',
        current ? `Move current to ${current.value}.` : 'current runs off the end and is null.',
        pointers(),
        { active: [current] },
      );
    }
    if (!current) {
      record('missing', `${value} isn't in the list, so nothing changes.`, pointers());
    } else {
      record('compare', `${current.value} is the one to delete.`, pointers(), {
        changed: [current],
      });
      const target: Node = current;
      if (isDoubly) unlink(target);
      else if (!prev) {
        head = target.next;
        record(
          'front',
          `It's the first node, so the head becomes ${head ? head.value : 'null'}.`,
          pointers(),
          { changed: [target] },
        );
        finish('front', `${gone(target)} The list is now ${list(values())}.`);
      } else {
        const before: Node = prev;
        const links = [link(before, 'next', target.next)];
        record(
          'unlink',
          `Point ${before.value} past it, at ${target.next ? target.next.value : 'null'}.`,
          pointers(),
          { changed: [target], links },
        );
        finish('done', `${gone(target)} The list is now ${list(values())}.`);
      }
    }
  }

  if (operation === 'delete-index') {
    record('start', `Delete the node at index ${index}.`);
    if (isDoubly) {
      let current = head!;
      record('first', 'Start current at the head.', { current }, { active: [current] });
      for (let i = 1; i <= index; i++) {
        current = follow(current)!;
        record(
          'walk',
          `Move current to ${current.value}, at index ${i}.`,
          { current },
          { active: [current] },
        );
      }
      unlink(current);
    } else if (index === 0) {
      const first = head!;
      head = first.next;
      record(
        'front',
        `Index 0 is the front, so the head becomes ${head ? head.value : 'null'}.`,
        {},
        { changed: [first] },
      );
      finish('front', `${gone(first)} The list is now ${list(values())}.`);
    } else {
      let prev = head!;
      record(
        'first',
        `We need the node just before index ${index}. Start prev at the head.`,
        { prev },
        { active: [prev] },
      );
      for (let i = 1; i < index; i++) {
        prev = follow(prev)!;
        record('walk', `Move prev to ${prev.value}, at index ${i}.`, { prev }, { active: [prev] });
      }
      const target = prev.next!;
      const links = [link(prev, 'next', target.next)];
      record(
        'unlink',
        `Point ${prev.value} past ${target.value}, at ${target.next ? target.next.value : 'null'}.`,
        { prev },
        { active: [prev], changed: [target], links },
      );
      finish('done', `${gone(target)} The list is now ${list(values())}.`);
    }
  }

  if (operation === 'search') {
    let current: Node | null = head;
    let at = 0;
    record('start', `Find ${value}. There is no way to jump into the middle of a list.`);
    record('first', 'Start current at the head.', { current }, { active: [current] });
    while (current && current.value !== value) {
      record(
        'compare',
        `Index ${at} holds ${current.value}, not ${value}.`,
        { current },
        { active: [current] },
      );
      current = follow(current);
      at++;
      record(
        'walk',
        current ? `Move current to ${current.value}.` : 'current runs off the end and is null.',
        { current },
        { active: [current] },
      );
    }
    if (current) {
      record(
        'found',
        `Found ${value} at index ${at}, after ${times(moves, 'move')}.`,
        { current },
        { done: [current] },
      );
    } else {
      record(
        'missing',
        at
          ? `${value} isn't in the list. We checked ${times(at, 'node')} to be sure.`
          : `The list is empty, so ${value} isn't in it.`,
        { current },
      );
    }
  }

  if (operation === 'reverse' && isDoubly) {
    let current: Node | null = head;
    const done: Node[] = [];
    record('start', 'Turn every link around. No node moves and no value changes.', { current });
    while (current) {
      const { next, prev }: Node = current;
      const links = [link(current, 'next', prev), link(current, 'prev', next)];
      record(
        'swap',
        `Swap the two links of ${current.value}. Its next is now ${
          prev ? prev.value : 'null'
        } and its prev is ${next ? next.value : 'null'}.`,
        { current },
        { active: [current], done, links },
      );
      done.push(current);
      current = follow(current, 'prev');
      record(
        'move',
        `Move on to ${
          current ? current.value : 'null, so the loop ends'
        }. The way forward is prev now, because we just swapped them.`,
        { current },
        { active: [current], done },
      );
    }
    [head, tail] = [tail, head];
    record('done', 'Swap head and tail. The list is reversed.', {}, { done });
    if (row.length > 1) finish('done', `Read it from the new head: ${list(values())}.`, done);
  }

  if (operation === 'reverse' && !isDoubly) {
    let prev: Node | null = null;
    let current: Node | null = head;
    const done: Node[] = [];
    record(
      'start',
      'Turn every link around. No node moves and no value changes. prev starts at null and current at the head.',
      { prev, current },
      { active: [current] },
    );
    while (current) {
      const next: Node | null = follow(current);
      record(
        'save',
        `Save the next node, ${
          next ? next.value : 'null'
        }. We are about to change the only link that leads to it.`,
        { prev, current, next },
        { active: [current], done },
      );
      const links = [link(current, 'next', prev)];
      record(
        'flip',
        `Point ${current.value} back at ${prev ? prev.value : 'null'}.`,
        { prev, current, next },
        { active: [current], done, links },
      );
      done.push(current);
      prev = current;
      current = next;
      record(
        'move',
        current
          ? `Move prev and current one node along. Everything up to ${prev.value} is reversed.`
          : `Move prev and current one node along. current is null, so the loop ends.`,
        { prev, current },
        { active: [current], done },
      );
    }
    head = prev;
    record('done', `Return prev${head ? `, ${head.value},` : ''} as the new head.`, {}, { done });
    if (row.length > 1) finish('done', `Read it from the new head: ${list(values())}.`, done);
  }

  if (operation === 'middle') {
    let slow: Node | null = head;
    let fast: Node | null = head;
    record(
      'start',
      'Start slow and fast at the head. slow takes one step at a time, fast takes two.',
      {
        slow,
        fast,
      },
    );
    while (fast && fast.next) {
      slow = follow(slow!);
      fast = follow(follow(fast)!);
      record(
        'move',
        `slow moves one node to ${slow!.value}. fast moves two${
          fast ? ` to ${fast.value}` : ' and runs off the end'
        }.`,
        { slow, fast },
        { active: [slow, fast] },
      );
    }
    record(
      'done',
      slow
        ? `${
            fast ? `${fast.value} is the last node` : 'fast is null'
          }, so stop. fast covered twice the distance, so slow is in the middle, at ${slow.value}.${
            row.length % 2
              ? ''
              : ' With an even number of nodes, this is the second of the two middle ones.'
          }`
        : 'The list is empty, so there is no middle.',
      { slow, fast },
      { done: [slow] },
    );
  }

  if (operation === 'cycle') {
    const last = row[row.length - 1];
    const entry = row[index] as Node | undefined;
    if (last && entry) last.next = entry;
    let slow: Node | null = head;
    let fast: Node | null = head;
    const together = () => ({ active: slow === fast ? [] : [slow, fast] });
    record(
      'start',
      `${
        last && entry
          ? `${last.value}, the last node, points back at ${entry.value}, so this list never ends.`
          : 'The last node points at null, so there is no cycle to find.'
      } Start slow and fast at the head.`,
      { slow, fast },
    );
    let hasMet = false;
    while (fast && fast.next) {
      slow = follow(slow!);
      fast = follow(follow(fast)!);
      record(
        'move',
        `slow moves one node to ${slow!.value}. fast moves two${
          fast ? ` to ${fast.value}` : ' and runs off the end'
        }.`,
        { slow, fast },
        together(),
      );
      if (slow !== fast) continue;
      hasMet = true;
      record(
        'meet',
        `They are on the same node, ${slow!.value}. That can only happen if the list loops, so there is a cycle.`,
        { slow, fast },
        { done: [slow] },
      );
      slow = head;
      record(
        'restart',
        'To find where the loop begins, send slow back to the head. From here both take one step at a time.',
        { slow, fast },
        together(),
      );
      while (slow !== fast) {
        slow = follow(slow!);
        fast = follow(fast!);
        record(
          'together',
          `slow moves to ${slow!.value} and fast moves to ${fast!.value}.`,
          { slow, fast },
          together(),
        );
      }
      record(
        'found',
        `They meet at ${slow!.value}, which is where the cycle begins.`,
        { slow, fast },
        {
          done: [slow],
        },
      );
      break;
    }
    if (!hasMet) {
      record(
        'none',
        `fast ${fast ? 'is on the last node' : 'is null'}, so the list ends and there is no cycle.`,
        { slow, fast },
      );
    }
  }

  if (operation === 'nth-from-end' && isDoubly) {
    let current = tail!;
    record('start', `Remove node ${n} from the end. The tail is number 1, so start there.`, {
      current,
    });
    for (let i = 2; i <= n; i++) {
      current = follow(current, 'prev')!;
      record(
        'walk',
        `Move back to ${current.value}, number ${i} from the end.`,
        { current },
        { active: [current] },
      );
    }
    unlink(current);
  }

  if (operation === 'nth-from-end' && !isDoubly) {
    let slow = head!;
    let fast: Node | null = head;
    record(
      'start',
      `Remove node ${n} from the end, in one pass. Start slow and fast at the head.`,
      { slow, fast },
    );
    for (let i = 1; i <= n; i++) {
      fast = follow(fast!);
      record(
        'lead',
        `Give fast a head start of ${times(n, 'node')}: ${i} of ${n}.`,
        { slow, fast },
        { active: [fast] },
      );
    }
    if (!fast) {
      const target = slow;
      head = target.next;
      record(
        'front',
        `fast is already off the end, so the node to remove is the head, ${target.value}.`,
        { slow, fast },
        { changed: [target] },
      );
      finish('front', `${gone(target)} The list is now ${list(values())}.`);
    } else {
      while (fast.next) {
        slow = follow(slow)!;
        fast = follow(fast)!;
        record(
          'move',
          `Move both along. They stay ${times(n, 'node')} apart.`,
          { slow, fast },
          { active: [slow, fast] },
        );
      }
      const target = slow.next!;
      record(
        'stop',
        `fast is on the last node, so the node after slow, ${target.value}, is number ${n} from the end.`,
        { slow, fast },
        { active: [slow], changed: [target] },
      );
      const links = [link(slow, 'next', target.next)];
      record(
        'unlink',
        `Point ${slow.value} past it, at ${target.next ? target.next.value : 'null'}.`,
        { slow, fast },
        { active: [slow], changed: [target], links },
      );
      finish('done', `${gone(target)} The list is now ${list(values())}.`);
    }
  }

  if (operation === 'merge') {
    const first = row;
    const others = build(second);
    const dummy: Node = { id: -1, value: 0, next: null, prev: null };
    const merged = [dummy];
    rows = [
      { label: 'List a', nodes: first },
      { label: 'List b', nodes: others },
      { label: 'Merged', nodes: merged },
    ];
    let a: Node | null = head;
    let b: Node | null = others[0] || null;
    let end = dummy;
    const pointers = () => ({ dummy, tail: end, a, b });
    record(
      'start',
      'Start with a dummy node, so the merged list has something to grow from. tail marks its end.',
      pointers(),
    );
    while (a && b) {
      const takesA: boolean = a.value <= b.value;
      const node: Node = takesA ? a : b;
      record(
        'compare',
        a.value === b.value
          ? `Both are ${a.value}. Take the one from a.`
          : `Compare ${a.value} with ${b.value}. ${node.value} is smaller, so it goes next.`,
        pointers(),
        { active: [a, b], done: merged.slice(1) },
      );
      const links = [link(end, 'next', node)];
      merged.push(node);
      if (takesA) {
        first.shift();
        a = follow(a);
      } else {
        others.shift();
        b = follow(b);
      }
      record(
        takesA ? 'take-a' : 'take-b',
        `Point ${end === dummy ? 'the dummy' : end.value} at ${node.value}, then move ${
          takesA ? 'a' : 'b'
        } along its list.`,
        pointers(),
        { changed: [node], done: merged.slice(1, -1), links },
      );
      const back = isDoubly ? [link(node, 'prev', end)] : [];
      end = node;
      record(
        'advance',
        isDoubly
          ? `Point ${node.value} back at the node before it, and move tail to it.`
          : `Move tail to ${node.value}.`,
        pointers(),
        { done: merged.slice(1), links: back },
      );
    }
    const rest = a || b;
    const links = [link(end, 'next', rest)];
    if (isDoubly && rest) links.push(link(rest, 'prev', end));
    const from = a ? first : others;
    merged.push(...from.splice(0));
    record(
      'rest',
      rest
        ? `List ${a ? 'b' : 'a'} is used up. Everything left in ${
            a ? 'a' : 'b'
          } is already in order, so one link brings it all over.`
        : 'Both lists are empty, so there is nothing left to link.',
      pointers(),
      { done: merged.slice(1), links },
    );
    head = dummy.next;
    if (isDoubly && head) link(head, 'prev', null);
    tail = merged.length > 1 ? merged[merged.length - 1] : null;
    rows = null;
    finish('done', `Drop the dummy. The merged list is ${list(values())}.`, merged.slice(1));
  }

  const after =
    operation === 'cycle' ? items : inOrder().map(({ id, value: held }) => ({ id, value: held }));
  return { steps, after };
}
