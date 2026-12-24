import type { DrawnNode, ListStep } from './linkedListSteps';

/** An id stays with its item, so a drawing can follow it. */
export interface Item {
  id: number;
  value: string;
}
/** What an operation started from, what it left behind, and every moment in between. */
interface Result<Structure, Step> {
  before: Structure;
  after: Structure;
  steps: Step[];
}
interface Held {
  /** Everything taken out so far, oldest first. */
  out: string[];
  nextId: number;
}

/** Fills a structure with values, for a starting example. */
export const toItems = (values: string[], firstId = 0): Item[] =>
  values.map((value, at) => ({ id: firstId + at, value }));

export interface Stack extends Held {
  /** From the bottom up. */
  items: Item[];
}
export interface StackStep {
  items: Item[];
  /** On its way in or out, over the stack. */
  held: Item | null;
  active: number[];
  done: number[];
  out: string[];
  text: string;
  line: string;
}
export type StackOperation = 'push' | 'pop' | 'peek';

export function stackSteps(
  before: Stack,
  operation: StackOperation,
  value = '',
): Result<Stack, StackStep> {
  let { items, out } = before;
  let { nextId } = before;
  let held: Item | null = null;
  const steps: StackStep[] = [];
  const top = () => items[items.length - 1] as Item | undefined;
  const record = (line: string, text: string, active: number[] = [], done: number[] = []) =>
    steps.push({ items, held, out, line, text, active, done });

  if (operation === 'push') {
    const under = top();
    held = { id: nextId++, value };
    record('push', `Push ${value}. A new item can only go on top.`);
    items = [...items, held];
    held = null;
    record(
      'add',
      `${value} is the top now.${under ? ` ${under.value} has to wait until it leaves.` : ''}`,
      [],
      [top()!.id],
    );
  } else if (!top()) {
    record(
      `${operation}-empty`,
      operation === 'pop'
        ? 'The stack is empty, so there is nothing to pop. This is called stack underflow.'
        : 'The stack is empty, so there is nothing on top.',
    );
  } else if (operation === 'pop') {
    const item = top()!;
    record('pop', `Pop takes the top item, ${item.value}. It was the last one in.`, [item.id]);
    held = item;
    items = items.slice(0, -1);
    out = [...out, item.value];
    record(
      'take',
      `${item.value} is out. ${top() ? `${top()!.value} is the top now.` : 'The stack is empty.'}`,
    );
  } else {
    record(
      'look',
      `The top is ${top()!.value}. Peek only looks, so the stack stays the same.`,
      [],
      [top()!.id],
    );
  }
  return { before, after: { items, out, nextId }, steps };
}

export interface Queue extends Held {
  /** From the front to the rear. */
  items: Item[];
}
/** A queue is drawn as a linked list with a pointer at each end. */
export interface QueueStep extends Omit<ListStep, 'rows' | 'moves' | 'writes'> {
  rows: { nodes: (Omit<DrawnNode, 'value'> & Item)[] }[];
  out: string[];
}
export type QueueOperation = 'enqueue' | 'dequeue' | 'peek';

export function queueSteps(
  before: Queue,
  operation: QueueOperation,
  value = '',
): Result<Queue, QueueStep> {
  let { out, nextId } = before;
  let nodes: QueueStep['rows'][number]['nodes'] = before.items.map((item, at) => ({
    ...item,
    next: before.items[at + 1]?.id ?? null,
    prev: null,
  }));
  let front: number | null = nodes[0]?.id ?? null;
  let rear: number | null = nodes[nodes.length - 1]?.id ?? null;
  const steps: QueueStep[] = [];
  const valueOf = (id: number | null) => nodes.find((node) => node.id === id)?.value;
  const record = (
    line: string,
    text: string,
    marks: Partial<Pick<QueueStep, 'active' | 'changed' | 'done' | 'links'>> = {},
  ) =>
    steps.push({
      rows: [{ nodes }],
      pointers: { front, rear },
      active: [],
      changed: [],
      done: [],
      links: [],
      ...marks,
      out,
      line,
      text,
    });

  if (operation === 'enqueue') {
    const id = nextId++;
    nodes = [...nodes, { id, value, next: null, prev: null }];
    record('create', `Enqueue ${value}. Make a node for it. New items join at the rear.`, {
      changed: [id],
    });
    if (rear === null) {
      front = id;
      record('first', `The queue was empty, so ${value} is at the front too.`, { changed: [id] });
    } else {
      const last = rear;
      nodes = nodes.map((node) => (node.id === last ? { ...node, next: id } : node));
      record('link', `Point ${valueOf(last)}, the old rear, at ${value}.`, {
        changed: [id],
        links: [`${last}.next`],
      });
    }
    rear = id;
    const ahead = nodes.length - 1;
    record(
      'rear',
      `Move rear to ${value}. ${
        ahead ? `${ahead} item${ahead === 1 ? '' : 's'} will leave before it does.` : ''
      }`.trim(),
      { done: [id] },
    );
  } else if (front === null) {
    record(
      `${operation}-empty`,
      operation === 'dequeue'
        ? 'The queue is empty, so there is nothing to dequeue. This is called queue underflow.'
        : 'The queue is empty, so there is nothing at the front.',
    );
  } else if (operation === 'dequeue') {
    const first = front;
    const gone = valueOf(first)!;
    record('take', `Dequeue takes the item at the front, ${gone}. It has waited the longest.`, {
      active: [first],
    });
    front = nodes[0].next;
    record(
      'advance',
      `Move front along the link to ${valueOf(front) ?? 'null'}. No other item has to move.`,
      { changed: [first] },
    );
    if (front === null) {
      rear = null;
      record('last', 'That was the last item, so rear becomes null too.', { changed: [first] });
    }
    nodes = nodes.slice(1);
    out = [...out, gone];
    record(
      'return',
      `${gone} is out. ${nodes.length ? `${nodes[0].value} is next.` : 'The queue is empty.'}`,
    );
  } else {
    record(
      'look',
      `The front is ${valueOf(front)}. Peek only looks, so the queue stays the same.`,
      {
        done: [front],
      },
    );
  }
  const items = nodes.map(({ id, value: held }) => ({ id, value: held }));
  return { before, after: { items, out, nextId }, steps };
}

/** A queue or deque in an array that never grows. */
export interface Ring extends Held {
  slots: (Item | null)[];
  front: number;
  rear: number;
  size: number;
}
export interface RingStep extends Omit<Ring, 'nextId'> {
  active: number[];
  changed: number[];
  done: number[];
  text: string;
  line: string;
}
export type RingOperation =
  'add-rear' | 'add-front' | 'remove-front' | 'remove-rear' | 'peek-front' | 'peek-rear';

/** An empty ring. rear starts one slot behind front, so the first item lands at `front`. */
export const emptyRing = (capacity: number, front = 0): Ring => ({
  slots: Array.from({ length: capacity }, () => null),
  front,
  rear: (front - 1 + capacity) % capacity,
  size: 0,
  out: [],
  nextId: 0,
});

/** The items of a ring in order, from the front to the rear. */
export const ringOrder = ({ slots, front }: Pick<Ring, 'slots' | 'front'>) =>
  [...slots.slice(front), ...slots.slice(0, front)].filter((item): item is Item => item !== null);

export function ringSteps(
  before: Ring,
  operation: RingOperation,
  value = '',
): Result<Ring, RingStep> {
  const slots = [...before.slots];
  const { length } = slots;
  let { front, rear, size, out, nextId } = before;
  const steps: RingStep[] = [];
  const record = (
    line: string,
    text: string,
    marks: Partial<Pick<RingStep, 'active' | 'changed' | 'done'>> = {},
  ) =>
    steps.push({
      slots: [...slots],
      front,
      rear,
      size,
      out,
      active: [],
      changed: [],
      done: [],
      ...marks,
      line,
      text,
    });
  /** The sum the code does to move an index one slot, and whether it went around the end. */
  const move = (from: number, by: 1 | -1) => {
    const to = (from + by + length) % length;
    const sum = by === 1 ? `(${from} + 1) % ${length}` : `(${from} - 1 + ${length}) % ${length}`;
    const isWrap = Math.abs(to - from) > 1;
    return { to, sum: `${sum} = ${to}`, isWrap };
  };

  if (operation === 'add-rear' || operation === 'add-front') {
    const end = operation === 'add-rear' ? 'rear' : 'front';
    if (size === length) {
      record(
        `${operation}-full`,
        `All ${length} slots are taken, so ${value} doesn't fit. This is called overflow.`,
      );
      return { before, after: before, steps };
    }
    record(operation, `Add ${value} at the ${end}. ${length - size} of ${length} slots are free.`);
    const { to, sum, isWrap } = move(end === 'rear' ? rear : front, end === 'rear' ? 1 : -1);
    if (end === 'rear') rear = to;
    else front = to;
    record(
      `${operation}-move`,
      `Move ${end} one slot ${end === 'rear' ? 'on' : 'back'}: ${sum}.${
        isWrap
          ? ` It went past the ${
              end === 'rear'
                ? 'end of the array, so it wraps around to the start'
                : 'start of the array, so it wraps around to the end'
            }.`
          : ''
      }`,
      { active: [to] },
    );
    slots[to] = { id: nextId++, value };
    size++;
    record(`${operation}-write`, `Write ${value} into slot ${to}. Nothing else moves.`, {
      changed: [to],
    });
  } else {
    const end = operation.endsWith('front') ? 'front' : 'rear';
    const isPeek = operation.startsWith('peek');
    const at = end === 'front' ? front : rear;
    const item = slots[at];
    if (!size || !item) {
      record(
        `${operation}-empty`,
        isPeek
          ? `It's empty, so there is nothing at the ${end}.`
          : `It's empty, so there is nothing to take. This is called underflow.`,
      );
    } else if (isPeek) {
      record(
        `${operation}-look`,
        `The ${end} is slot ${at}, which holds ${item.value}. Peek only looks.`,
        {
          done: [at],
        },
      );
    } else {
      record(`${operation}-read`, `Take ${item.value} out of slot ${at}, the ${end}.`, {
        active: [at],
      });
      slots[at] = null;
      const { to, sum, isWrap } = move(at, end === 'front' ? 1 : -1);
      if (end === 'front') front = to;
      else rear = to;
      size--;
      out = [...out, item.value];
      record(
        `${operation}-move`,
        `Move ${end} one slot ${end === 'front' ? 'on' : 'back'}: ${sum}.${
          isWrap ? ' It wraps around.' : ''
        } Slot ${at} is free to use again.`,
        size ? { done: [to] } : {},
      );
    }
  }
  return { before, after: { slots, front, rear, size, out, nextId }, steps };
}

const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
export interface BracketStep extends StackStep {
  /** The position in the text, or its length once it has all been read. */
  at: number;
  /** Positions of the brackets that have found their partner. */
  matched: number[];
  result?: boolean;
}

/** Checks brackets with a stack. An item's id is its bracket's position in the text. */
export function bracketSteps(text: string): BracketStep[] {
  let items: Item[] = [];
  let matched: number[] = [];
  const steps: BracketStep[] = [];
  const record = (line: string, words: string, at: number, more: Partial<BracketStep> = {}) =>
    steps.push({
      items,
      held: null,
      active: [],
      done: [],
      out: [],
      matched,
      at,
      line,
      text: words,
      ...more,
    });
  record('start', 'Start with an empty stack. Read the text from left to right.', -1);
  for (let at = 0; at < text.length; at++) {
    const char = text[at];
    if ('([{'.includes(char)) {
      items = [...items, { id: at, value: char }];
      record('push', `${char} opens. Push it, and wait for its partner.`, at, { active: [at] });
    } else if (char in pairs) {
      const top = items[items.length - 1] as Item | undefined;
      const isMatch = top?.value === pairs[char];
      record(
        'compare',
        top
          ? `${char} closes, so it has to match the top of the stack, ${top.value}. ${
              isMatch ? 'It does.' : "It doesn't."
            }`
          : `${char} closes, but the stack is empty. There is nothing for it to match.`,
        at,
        { active: top ? [top.id] : [] },
      );
      if (!isMatch) {
        record(
          'wrong',
          top
            ? `${pairs[char]} was needed on top, so the brackets are not balanced.`
            : `${char} has no partner, so the brackets are not balanced.`,
          at,
          { result: false },
        );
        return steps;
      }
      items = items.slice(0, -1);
      matched = [...matched, top!.id, at];
      record('pop', `Pop ${top!.value}. The pair is complete.`, at);
    }
  }
  record(
    'end',
    items.length
      ? `The text is over, but ${items.map(({ value }) => value).join(' ')} ${
          items.length === 1 ? 'is' : 'are'
        } still waiting, so the brackets are not balanced.`
      : 'The text is over and the stack is empty, so every bracket found its partner. It is balanced.',
    text.length,
    { result: !items.length },
  );
  return steps;
}
