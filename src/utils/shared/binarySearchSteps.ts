export const searchKinds = ['exact', 'first', 'last', 'rotated', 'bad-version'] as const;
export type SearchKind = (typeof searchKinds)[number];

/** One moment of a search. Positions are indexes into the values. */
export interface SearchStep {
  text: string;
  line: string;
  low: number;
  high: number;
  mid?: number;
  /**
   * The values the search still has to choose between, both ends included. Empty when
   * `from > to`. `first` and `last` leave out `high`, which they already looked at.
   */
  from: number;
  to: number;
  /** The half of a rotated array that is in order. */
  ordered?: [number, number];
  found?: number;
  /** How many middle values the search has looked at. */
  looks: number;
  /** The most looks it can still need. */
  looksLeft: number;
}

/** Each look leaves at most half of the values, rounded down. */
export const mostLooks = (size: number) => (size > 0 ? Math.floor(Math.log2(size)) + 1 : 0);

/** How many values you look at when you go from left to right instead. */
export const looksOneByOne = (values: number[], target: number, kind: SearchKind) => {
  // To be sure of the last one, go on until a bigger value.
  const at =
    kind === 'last'
      ? values.findIndex((value) => value > target)
      : values.findIndex((value) => value === target);
  return at < 0 ? values.length : at + 1;
};

/**
 * Runs a real binary search and records it. For `bad-version`, `values` is 0 for a good
 * version and 1 for a bad one, `target` is 1, and version 1 is at index 0.
 */
export function binarySearchSteps(
  values: number[],
  target: number,
  kind: SearchKind,
): SearchStep[] {
  const steps: SearchStep[] = [];
  const n = values.length;
  let low = 0;
  let high = kind === 'first' || kind === 'last' ? n : n - 1;
  let looks = 0;
  // In these two, `high` is one past the last candidate.
  const lastCandidate = () => (kind === 'first' || kind === 'last' ? high - 1 : high);
  const record = (line: string, text: string, extra: Partial<SearchStep> = {}) => {
    const size = lastCandidate() - low + 1;
    steps.push({
      text,
      line,
      low,
      high,
      from: low,
      to: lastCandidate(),
      looks,
      // One version left needs no more looks. A step with `mid` has just used one.
      looksLeft:
        mostLooks(kind === 'bad-version' ? size - 1 : size) - (extra.mid === undefined ? 0 : 1),
      ...extra,
    });
  };
  const middle = () => {
    looks += 1;
    return Math.floor((low + high) / 2);
  };
  const done = { looksLeft: 0 };

  if (kind === 'bad-version') {
    record(
      'start',
      `There are ${n} versions. The last one is bad, and we want the first bad one. It can be any of them.`,
    );
    while (low < high) {
      const mid = middle();
      const isBad = values[mid] === target;
      record('look', `Check the middle, version ${mid + 1}. It is ${isBad ? 'bad' : 'good'}.`, {
        mid,
      });
      if (isBad) {
        high = mid;
        record(
          'left',
          `Every version after it is bad too. Version ${mid + 1} may still be the first bad one, so keep it: move high to ${mid + 1}.`,
        );
      } else {
        low = mid + 1;
        record(
          'right',
          `Every version up to it is good too. The answer comes later: move low to ${low + 1}.`,
        );
      }
    }
    record('found', `Only version ${low + 1} is left, so it is the first bad version.`, {
      ...done,
      found: low,
    });
    return steps;
  }

  record(
    'start',
    n
      ? `Look for ${target}. It can be anywhere in these ${n} values.`
      : 'The array is empty, so there is nothing to look at.',
  );

  if (kind === 'first' || kind === 'last') {
    while (low < high) {
      const mid = middle();
      const isYes = kind === 'first' ? values[mid] >= target : values[mid] > target;
      const question = kind === 'first' ? 'at least' : 'greater than';
      record(
        'look',
        `The middle is index ${mid}. Is ${values[mid]} ${question} ${target}? ${isYes ? 'Yes.' : 'No.'}`,
        { mid },
      );
      if (isYes) {
        high = mid;
        record(
          'left',
          `The first value ${question} ${target} is at index ${mid} or before it. Move high to ${mid}.`,
        );
      } else {
        low = mid + 1;
        record('right', `The first value ${question} ${target} comes later. Move low to ${low}.`);
      }
    }
    const found = kind === 'first' ? low : low - 1;
    const bound =
      kind === 'first'
        ? `low and high meet at ${low}. That is the lower bound: `
        : `low and high meet at ${low}. That is the upper bound, one past the last ${target}: `;
    if (values[found] === target)
      record('found', `${bound}the ${kind} ${target} is at index ${found}.`, { ...done, found });
    else if (n)
      record(
        'missing',
        `low and high meet at ${low}, and there is no ${target} there. It isn't in the array, and ${low} is where it would go.`,
        done,
      );
    return steps;
  }

  while (low <= high) {
    const mid = middle();
    const value = values[mid];
    if (value === target) {
      record('found', `The middle is index ${mid}, and it holds ${target}. Found it.`, {
        ...done,
        mid,
        found: mid,
      });
      return steps;
    }
    if (kind === 'exact') {
      const isSmaller = value < target;
      record(
        'look',
        `The middle is index ${mid}. Its value ${value} is ${isSmaller ? 'smaller' : 'bigger'} than ${target}.`,
        { mid },
      );
      if (isSmaller) low = mid + 1;
      else high = mid - 1;
      const side = isSmaller ? 'before' : 'after';
      const move = isSmaller ? `low to ${low}` : `high to ${high}`;
      record(
        isSmaller ? 'right' : 'left',
        `The array is sorted, so everything ${side} it is ${isSmaller ? 'too small' : 'too big'} as well. Move ${move}.`,
      );
    } else {
      record('look', `The middle is index ${mid}. Its value is ${value}, not ${target}.`, { mid });
      const isLeftOrdered = values[low] <= value;
      const [from, to] = isLeftOrdered ? [low, mid] : [mid, high];
      record(
        isLeftOrdered ? 'left-ordered' : 'right-ordered',
        isLeftOrdered
          ? `The value at low, ${values[low]}, is not bigger than ${value}. So the left half is in order.`
          : `The value at low, ${values[low]}, is bigger than ${value}. So the array starts over somewhere on the left, and the right half is in order.`,
        { mid, ordered: [from, to] },
      );
      const isInside = values[from] <= target && target <= values[to];
      const goLeft = isLeftOrdered === isInside;
      if (goLeft) high = mid - 1;
      else low = mid + 1;
      record(
        `${isLeftOrdered ? 'left' : 'right'}-ordered-${goLeft ? 'left' : 'right'}`,
        `That half goes from ${values[from]} to ${values[to]}, so ${target} ${
          isInside ? 'belongs in it' : "can't be in it"
        }. Move ${goLeft ? `high to ${high}` : `low to ${low}`}.`,
      );
    }
  }
  if (n) record('missing', `Nothing is left to check, so ${target} isn't in the array.`, done);
  return steps;
}
