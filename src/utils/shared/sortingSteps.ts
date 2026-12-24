export const sortMethods = [
  'bubble',
  'selection',
  'insertion',
  'merge',
  'quick',
  'heap',
  'counting',
] as const;
export type SortMethod = (typeof sortMethods)[number];

/** One moment of a sort. Positions are indexes into `values`. */
export interface SortStep {
  values: number[];
  /** Being compared or read. */
  active: number[];
  /** Just written. */
  changed: number[];
  /** In their final place. */
  done: number[];
  /** The pivot, the smallest so far, or the value being inserted. */
  special: number[];
  /** The part of the array this step works on, end included. */
  range?: [number, number];
  /** What the algorithm holds outside the array: the halves being merged, or the counts. */
  lists?: { label: string; values: (number | string)[] }[];
  text: string;
  line: string;
  comparisons: number;
  writes: number;
}

type Marks = Partial<Pick<SortStep, 'active' | 'changed' | 'special' | 'range' | 'lists'>>;

/** Runs a real sort and records every comparison and write. */
export function sortingSteps(input: number[], method: SortMethod): SortStep[] {
  const values = [...input];
  const n = values.length;
  const steps: SortStep[] = [];
  const done = new Set<number>();
  let comparisons = 0;
  let writes = 0;

  const record = (line: string, text: string, marks: Marks = {}) =>
    steps.push({
      values: [...values],
      active: [],
      changed: [],
      special: [],
      ...marks,
      done: Array.from(done),
      text,
      line,
      comparisons,
      writes,
    });
  const swap = (a: number, b: number) => {
    [values[a], values[b]] = [values[b], values[a]];
    writes += 2;
  };
  const finish = (from: number, to = from) => {
    for (let i = from; i <= to; i++) done.add(i);
  };

  record('start', n ? 'The array before sorting.' : 'The array is empty, so it is already sorted.');

  if (method === 'bubble') {
    for (let end = n - 1; end > 0; end--) {
      let swapped = false;
      for (let i = 0; i < end; i++) {
        comparisons++;
        const isWrong = values[i] > values[i + 1];
        record(
          'compare',
          `Is ${values[i]} bigger than its neighbor ${values[i + 1]}? ${
            isWrong ? 'Yes, so swap them.' : 'No, leave them.'
          }`,
          { active: [i, i + 1] },
        );
        if (!isWrong) continue;
        swap(i, i + 1);
        swapped = true;
        record('swap', `Swapped. ${values[i + 1]} moves one place toward the end.`, {
          changed: [i, i + 1],
        });
      }
      finish(end);
      record('pass', `End of the pass: ${values[end]} is the biggest left, so its place is final.`);
      if (!swapped) {
        finish(0, end);
        record('stop', 'Nothing was swapped in that pass, so the whole array is sorted.');
        break;
      }
    }
  }

  if (method === 'selection') {
    for (let start = 0; start < n - 1; start++) {
      let smallest = start;
      record(
        'first',
        `Find the smallest value from position ${start} on. Start with ${values[start]}.`,
        {
          special: [smallest],
        },
      );
      for (let i = start + 1; i < n; i++) {
        comparisons++;
        const isSmaller = values[i] < values[smallest];
        record(
          'compare',
          `Is ${values[i]} smaller than ${values[smallest]}? ${
            isSmaller ? 'Yes, remember it.' : 'No.'
          }`,
          { active: [i], special: [smallest] },
        );
        if (isSmaller) smallest = i;
      }
      if (smallest !== start) {
        swap(start, smallest);
        finish(start);
        record('swap', `Swap ${values[start]}, the smallest, into position ${start}.`, {
          changed: [start, smallest],
        });
      } else {
        finish(start);
        record('swap', `${values[start]} is already the smallest, so it stays.`);
      }
    }
  }

  if (method === 'insertion') {
    for (let i = 1; i < n; i++) {
      const value = values[i];
      let gap = i;
      record('take', `Take ${value}. Everything to its left is already in order.`, {
        special: [i],
        range: [0, i],
      });
      while (gap > 0) {
        comparisons++;
        const isBigger = values[gap - 1] > value;
        record(
          'compare',
          `Is ${values[gap - 1]} bigger than ${value}? ${
            isBigger ? `Yes, so move it right.` : `No, so ${value} goes here.`
          }`,
          { active: [gap - 1], special: [gap], range: [0, i] },
        );
        if (!isBigger) break;
        values[gap] = values[gap - 1];
        // The drawing shows the held value in the gap, which the code fills at the end.
        values[gap - 1] = value;
        writes++;
        gap--;
        record('shift', `${values[gap + 1]} moves right to make room for ${value}.`, {
          changed: [gap + 1],
          special: [gap],
          range: [0, i],
        });
      }
      writes++;
      record(
        'insert',
        `Put ${value} down at position ${gap}. The first ${i + 1} values are in order.`,
        {
          changed: [gap],
          range: [0, i],
        },
      );
    }
  }

  if (method === 'merge') {
    const sort = (left: number, right: number) => {
      if (left >= right) return;
      const middle = Math.floor((left + right) / 2);
      record(
        'split',
        `Split positions ${left} to ${right} into two halves and sort each half first.`,
        {
          range: [left, right],
        },
      );
      sort(left, middle);
      sort(middle + 1, right);
      const a = values.slice(left, middle + 1);
      const b = values.slice(middle + 1, right + 1);
      const wholeArray = left === 0 && right === n - 1;
      let i = 0;
      let j = 0;
      const halves = () => [
        { label: 'Still in the first half', values: a.slice(i) },
        { label: 'Still in the second half', values: b.slice(j) },
      ];
      record('merge', 'Both halves are sorted. Copy them out and merge them back in order.', {
        range: [left, right],
        lists: halves(),
      });
      for (let at = left; at <= right; at++) {
        const both = i < a.length && j < b.length;
        const takeLeft = j >= b.length || (i < a.length && a[i] <= b[j]);
        const text = both
          ? `Compare ${a[i]} with ${b[j]} and take ${
              a[i] === b[j]
                ? 'the left one, because they are equal'
                : `the smaller, ${takeLeft ? a[i] : b[j]}`
            }.`
          : `One half is used up, so take ${takeLeft ? a[i] : b[j]} from the other.`;
        if (both) comparisons++;
        values[at] = takeLeft ? a[i++] : b[j++];
        writes++;
        if (wholeArray) finish(at);
        record(both ? 'compare' : 'rest', text, {
          changed: [at],
          range: [left, right],
          lists: halves(),
        });
      }
    };
    sort(0, n - 1);
  }

  if (method === 'quick') {
    const sort = (left: number, right: number) => {
      if (left > right) return;
      if (left === right) {
        finish(left);
        record('single', `A part with only ${values[left]} in it is already sorted.`);
        return;
      }
      // The middle value keeps sorted input from being the worst case.
      swap(Math.floor((left + right) / 2), right);
      const pivot = values[right];
      record('pivot', `Use ${pivot}, from the middle, as the pivot and park it at the end.`, {
        special: [right],
        range: [left, right],
      });
      let edge = left;
      for (let i = left; i < right; i++) {
        comparisons++;
        const isSmaller = values[i] < pivot;
        record(
          'compare',
          `Is ${values[i]} smaller than the pivot ${pivot}? ${
            isSmaller ? 'Yes, so it belongs on the left.' : 'No, leave it.'
          }`,
          { active: [i], special: [right], range: [left, right] },
        );
        if (!isSmaller) continue;
        if (i !== edge) {
          swap(i, edge);
          record('swap', `Swap ${values[edge]} into the left side.`, {
            changed: [i, edge],
            special: [right],
            range: [left, right],
          });
        }
        edge++;
      }
      if (edge !== right) swap(edge, right);
      finish(edge);
      record('place', `Put the pivot ${pivot} between the two sides. That is its final place.`, {
        changed: [edge],
        range: [left, right],
      });
      sort(left, edge - 1);
      sort(edge + 1, right);
    };
    sort(0, n - 1);
  }

  if (method === 'heap') {
    const siftDown = (start: number, end: number) => {
      let parent = start;
      while (2 * parent + 1 < end) {
        const left = 2 * parent + 1;
        const right = left + 1;
        let largest = left;
        if (right < end) {
          comparisons++;
          if (values[right] > values[left]) largest = right;
        }
        comparisons++;
        const isInOrder = values[parent] >= values[largest];
        record(
          'compare',
          `Compare ${values[parent]} with its larger child ${values[largest]}. ${
            isInOrder ? 'The parent is at least as big, so stop.' : 'The child is bigger, so swap.'
          }`,
          { active: [largest], special: [parent], range: [0, end - 1] },
        );
        if (isInOrder) return;
        swap(parent, largest);
        record('sink', `${values[largest]} sinks one level.`, {
          changed: [parent, largest],
          range: [0, end - 1],
        });
        parent = largest;
      }
    };
    for (let parent = Math.floor(n / 2) - 1; parent >= 0; parent--) {
      record('build', `Build a max heap: sink ${values[parent]} below any bigger child.`, {
        special: [parent],
        range: [0, n - 1],
      });
      siftDown(parent, n);
    }
    for (let end = n - 1; end > 0; end--) {
      swap(0, end);
      finish(end);
      record(
        'take',
        `The top of the heap, ${values[end]}, is the biggest left. Swap it to the end.`,
        {
          changed: [0, end],
        },
      );
      siftDown(0, end);
    }
  }

  if (method === 'counting' && n) {
    const counts = Array<number>(Math.max(...values) + 1).fill(0);
    const tally = () => [
      {
        label: 'Count of each value',
        values: counts.map((count, value) => (count ? `${value} × ${count}` : '')).filter(Boolean),
      },
    ];
    for (let i = 0; i < n; i++) {
      counts[values[i]]++;
      record(
        'count',
        `Count ${values[i]}. It has appeared ${counts[values[i]]} time${
          counts[values[i]] === 1 ? '' : 's'
        } so far.`,
        { active: [i], lists: tally() },
      );
    }
    let at = 0;
    for (let value = 0; value < counts.length; value++) {
      while (counts[value] > 0) {
        counts[value]--;
        values[at] = value;
        writes++;
        finish(at);
        record('write', `Write ${value} back at position ${at}.`, {
          changed: [at],
          lists: tally(),
        });
        at++;
      }
    }
  }

  if (n) finish(0, n - 1);
  record(
    'end',
    `Sorted with ${comparisons.toLocaleString('en-US')} comparisons and ${writes.toLocaleString(
      'en-US',
    )} writes to the array.`,
  );
  return steps;
}
