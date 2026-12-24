export const heapKinds = ['min', 'max'] as const;
export type HeapKind = (typeof heapKinds)[number];
export type HeapAction = 'insert' | 'remove' | 'heapify' | 'change';

/** The id follows a value as it moves, so the drawing can move with it. */
export interface HeapItem {
  id: number;
  value: number;
}

/** One moment of an operation. Positions are indexes into `items`. */
export interface HeapStep {
  items: HeapItem[];
  /** Being compared with the special one. */
  active: number[];
  /** Just swapped or written. */
  changed: number[];
  /** The value that is moving. */
  special: number[];
  /** Where the value came to rest. */
  done: number[];
  text: string;
  line: string;
  comparisons: number;
  swaps: number;
}
type Marks = Partial<Pick<HeapStep, 'active' | 'changed' | 'special' | 'done'>>;

export const parentOf = (index: number) => Math.floor((index - 1) / 2);

export const toItems = (values: number[]): HeapItem[] => values.map((value, id) => ({ id, value }));

/** The indexes whose value should be above its parent's. A real heap has none. */
export const outOfOrder = (items: HeapItem[], kind: HeapKind) =>
  items.flatMap(({ value }, at) => {
    if (!at) return [];
    const above = items[parentOf(at)].value;
    return (kind === 'min' ? value < above : value > above) ? [at] : [];
  });

/** Runs a real heap operation and records every comparison and swap. */
export function heapSteps(
  start: HeapItem[],
  kind: HeapKind,
  action: HeapAction,
  { value = 0, index = 0 }: { value?: number; index?: number } = {},
): HeapStep[] {
  const items = [...start];
  const steps: HeapStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const [smaller, bigger, smallest] =
    kind === 'min' ? ['smaller', 'bigger', 'smallest'] : ['bigger', 'smaller', 'biggest'];

  const record = (line: string, text: string, marks: Marks = {}) =>
    steps.push({
      items: [...items],
      active: [],
      changed: [],
      special: [],
      done: [],
      ...marks,
      line,
      text,
      comparisons,
      swaps,
    });
  /** Whether a belongs above b. */
  const isAbove = (a: number, b: number) => {
    comparisons++;
    return kind === 'min' ? items[a].value < items[b].value : items[a].value > items[b].value;
  };
  const swap = (a: number, b: number) => {
    [items[a], items[b]] = [items[b], items[a]];
    swaps++;
  };

  const siftUp = (from: number) => {
    let at = from;
    while (at > 0) {
      const parent = parentOf(at);
      const moves = isAbove(at, parent);
      const mine = items[at].value;
      const above = items[parent].value;
      record(
        'compare-up',
        `The parent of index ${at} is at (${at} − 1) / 2, rounded down, which is ${parent}. ${mine} is ${
          moves ? smaller : `not ${smaller}`
        } than ${above}, so ${moves ? 'swap them' : 'it stays here'}.`,
        moves ? { special: [at], active: [parent] } : { done: [at], active: [parent] },
      );
      if (!moves) return;
      swap(at, parent);
      record('swap-up', `${mine} moves up to index ${parent}, and ${above} moves down to ${at}.`, {
        special: [parent],
        changed: [at],
      });
      at = parent;
    }
    record('top', `${items[at].value} is at the top, so there is no parent left to check.`, {
      done: [at],
    });
  };

  const siftDown = (from: number) => {
    let at = from;
    while (2 * at + 1 < items.length) {
      const left = 2 * at + 1;
      const right = left + 1;
      const hasRight = right < items.length;
      const child = hasRight && isAbove(right, left) ? right : left;
      const moves = isAbove(child, at);
      const mine = items[at].value;
      const below = items[child].value;
      record(
        'compare-down',
        `${
          hasRight
            ? `The children of index ${at} are at 2 × ${at} + 1 = ${left} and 2 × ${at} + 2 = ${right}, and ${
                items[left].value === items[right].value
                  ? `both are ${below}`
                  : `${below} is the ${smaller} one`
              }.`
            : `The only child of index ${at} is at 2 × ${at} + 1 = ${left}.`
        } ${below} is ${moves ? smaller : `not ${smaller}`} than ${mine}, so ${
          moves ? 'swap them' : `${mine} stays here`
        }.`,
        moves ? { special: [at], active: [child] } : { done: [at], active: [child] },
      );
      if (!moves) return;
      swap(at, child);
      record('swap-down', `${mine} moves down to index ${child}, and ${below} moves up to ${at}.`, {
        special: [child],
        changed: [at],
      });
      at = child;
    }
    record(
      'bottom',
      `${items[at].value} has no children, because 2 × ${at} + 1 = ${2 * at + 1} is past the end of the array.`,
      { done: [at] },
    );
  };

  if (action === 'insert') {
    record('start', `Insert ${value}. It starts in the first free spot, at the end of the array.`);
    items.push({ id: 1 + Math.max(-1, ...items.map(({ id }) => id)), value });
    const at = items.length - 1;
    record(
      'add',
      `Put ${value} at index ${at}. Then let it climb while it is ${smaller} than its parent.`,
      {
        special: [at],
      },
    );
    siftUp(at);
  }

  if (action === 'remove') {
    if (!items.length) {
      record('start', 'The heap is empty, so there is nothing to remove.');
      return steps;
    }
    record(
      'start',
      `The top of a ${kind} heap is always the ${smallest} value. Here it is ${items[0].value}.`,
      {
        special: [0],
      },
    );
    const last = items.pop()!;
    if (!items.length)
      record('last', `${last.value} was the only value, so the heap is empty now.`);
    else {
      const top = items[0].value;
      items[0] = last;
      record(
        'move',
        `Take ${top} out, and move the last value, ${last.value}, into its place. That leaves no gap, but ${last.value} may be too ${bigger === 'bigger' ? 'big' : 'small'} for the top.`,
        { special: [0] },
      );
      siftDown(0);
    }
  }

  if (action === 'change' && items[index]) {
    const old = items[index].value;
    const isUp = kind === 'min' ? value < old : value > old;
    record('start', `Change ${old} at index ${index} to ${value}.`, { special: [index] });
    items[index] = { ...items[index], value };
    record(
      'set',
      value === old
        ? 'It is the same value, so nothing has to move.'
        : `${value} is ${isUp ? smaller : bigger} than ${old} was, so it can only have to move ${isUp ? 'up' : 'down'}.`,
      { changed: [index] },
    );
    if (value !== old) (isUp ? siftUp : siftDown)(index);
  }

  if (action === 'heapify') {
    const lastParent = Math.floor(items.length / 2) - 1;
    record(
      'start',
      lastParent < 0
        ? 'A heap needs no work when it has fewer than two values.'
        : `The numbers in the order you gave them. Start at the last value that has a child, at index ${lastParent}, and work back to the top.`,
    );
    for (let at = lastParent; at >= 0; at--) {
      record(
        'parent',
        `Index ${at}: let ${items[at].value} sink until its children are no ${smaller}.`,
        {
          special: [at],
        },
      );
      siftDown(at);
    }
    if (lastParent >= 0)
      record('end', `Every parent is in order with its children, so this is a ${kind} heap.`, {
        done: items.map((_, at) => at),
      });
  }
  return steps;
}

export const lastItems = (steps: HeapStep[]) => steps[steps.length - 1].items;

/** Builds a heap the slower way, one insert after another. */
export function insertAllSteps(values: number[], kind: HeapKind): HeapStep[] {
  const steps: HeapStep[] = [];
  for (const value of values) {
    const before = steps[steps.length - 1];
    for (const step of heapSteps(before ? before.items : [], kind, 'insert', { value }))
      steps.push({
        ...step,
        comparisons: step.comparisons + (before ? before.comparisons : 0),
        swaps: step.swaps + (before ? before.swaps : 0),
      });
  }
  return steps;
}
