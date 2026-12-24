import { HeapAction, HeapKind } from 'utils/shared/heapSteps';

type Code = { python: string; javascript: string };

// Written for a min heap. A max heap is the same code with its comparisons turned around.
const siftUp: Code = {
  python: `
def sift_up(heap, i):
    while i > 0: #@top
        parent = (i - 1) // 2
        if heap[i] >= heap[parent]: #@compare-up
            return
        heap[i], heap[parent] = heap[parent], heap[i] #@swap-up
        i = parent`,
  javascript: `
function siftUp(heap, i) {
  while (i > 0) { //#@top
    const parent = Math.floor((i - 1) / 2);
    if (heap[i] >= heap[parent]) return; //#@compare-up
    [heap[i], heap[parent]] = [heap[parent], heap[i]]; //#@swap-up
    i = parent;
  }
}`,
};
const siftDown: Code = {
  python: `
def sift_down(heap, i):
    while 2 * i + 1 < len(heap): #@bottom
        child = 2 * i + 1
        right = child + 1
        if right < len(heap) and heap[right] < heap[child]:
            child = right
        if heap[i] <= heap[child]: #@compare-down
            return
        heap[i], heap[child] = heap[child], heap[i] #@swap-down
        i = child`,
  javascript: `
function siftDown(heap, i) {
  while (2 * i + 1 < heap.length) { //#@bottom
    let child = 2 * i + 1;
    const right = child + 1;
    if (right < heap.length && heap[right] < heap[child]) child = right;
    if (heap[i] <= heap[child]) return; //#@compare-down
    [heap[i], heap[child]] = [heap[child], heap[i]]; //#@swap-down
    i = child;
  }
}`,
};

const actions: Record<HeapAction, { main: Code; uses: Code[] }> = {
  insert: {
    main: {
      python: `
def insert(heap, value): #@start
    heap.append(value) #@add
    sift_up(heap, len(heap) - 1)`,
      javascript: `
function insert(heap, value) { //#@start
  heap.push(value); //#@add
  siftUp(heap, heap.length - 1);
}`,
    },
    uses: [siftUp],
  },
  remove: {
    main: {
      python: `
def remove_top(heap):
    top = heap[0] #@start
    last = heap.pop() #@last
    if heap:
        heap[0] = last #@move
        sift_down(heap, 0)
    return top`,
      javascript: `
function removeTop(heap) {
  const top = heap[0]; //#@start
  const last = heap.pop(); //#@last
  if (heap.length) {
    heap[0] = last; //#@move
    siftDown(heap, 0);
  }
  return top;
}`,
    },
    uses: [siftDown],
  },
  heapify: {
    main: {
      python: `
def heapify(heap): #@start
    for i in range(len(heap) // 2 - 1, -1, -1): #@parent
        sift_down(heap, i)
    return heap #@end`,
      javascript: `
function heapify(heap) { //#@start
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) { //#@parent
    siftDown(heap, i);
  }
  return heap; //#@end
}`,
    },
    uses: [siftDown],
  },
  change: {
    main: {
      python: `
def change(heap, i, value):
    old = heap[i] #@start
    heap[i] = value #@set
    if value < old:
        sift_up(heap, i)
    elif value > old:
        sift_down(heap, i)`,
      javascript: `
function change(heap, i, value) {
  const old = heap[i]; //#@start
  heap[i] = value; //#@set
  if (value < old) siftUp(heap, i);
  else if (value > old) siftDown(heap, i);
}`,
    },
    uses: [siftUp, siftDown],
  },
};

// Only the comparisons between two values of the heap decide its kind. The bounds checks stay.
const forKind = (code: string, kind: HeapKind) =>
  kind === 'min'
    ? code
    : code.replace(
        /(heap\[\w+\]|value) (<=|>=|<|>) (heap\[\w+\]|old)/g,
        (_, a, sign, b) => `${a} ${sign[0] === '<' ? '>' : '<'}${sign.slice(1)} ${b}`,
      );

/** The code beside each operation. `#@name` ties a line to the steps in heapSteps.ts. */
export const heapCode = (kind: HeapKind, action: HeapAction): Code => {
  const { main, uses } = actions[action];
  const parts = [main, ...uses];
  return {
    python: forKind(parts.map(({ python }) => python).join('\n'), kind),
    javascript: forKind(parts.map(({ javascript }) => javascript).join('\n'), kind),
  };
};
