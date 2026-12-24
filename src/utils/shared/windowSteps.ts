export const windowKinds = [
  'max-sum',
  'longest-unique',
  'shortest-sum',
  'pair-sum',
  'most-water',
  'remove-duplicates',
  'three-sum',
] as const;
export type WindowKind = (typeof windowKinds)[number];

export interface WindowInput {
  /** Numbers, or the letters of a text for `longest-unique`. */
  values: (number | string)[];
  /** The window size or the sum to look for, in the problems that have one. */
  goal: number;
}

/** One moment of an algorithm. Positions are indexes into `values`. */
export interface WindowStep {
  values: (number | string)[];
  text: string;
  line: string;
  /** Where each pointer is, by name. */
  pointers: Record<string, number>;
  /** The window, or the values the pointers look at. */
  inside: number[];
  /** Just came into the window, or was just written. */
  entering?: number;
  leaving?: number;
  /** Can't be part of the answer any more. */
  ruledOut: number[];
  /** The answer, on the last step. */
  answer: number[];
  /** What the algorithm keeps track of. */
  facts: Record<string, number | string>;
}

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const signed = (value: number) => (value < 0 ? `(${value})` : `${value}`);
const listed = (values: (number | string)[]) => values.join(', ') || 'nothing';

/** Runs a real sliding window or two pointer algorithm and records it. */
export function windowSteps({ values: input, goal }: WindowInput, kind: WindowKind): WindowStep[] {
  const values = [...input];
  const nums = values as number[];
  const n = values.length;
  const steps: WindowStep[] = [];
  let facts: WindowStep['facts'] = {};
  const record = (line: string, text: string, marks: Partial<WindowStep> = {}) =>
    steps.push({
      values: [...values],
      pointers: {},
      inside: [],
      ruledOut: [],
      answer: [],
      facts: { ...facts },
      ...marks,
      text,
      line,
    });

  if (kind === 'max-sum') {
    let total = nums.slice(0, goal).reduce((sum, value) => sum + value, 0);
    let best = total;
    let bestStart = 0;
    facts = { sum: total, best };
    record(
      'first',
      `Add up the first ${goal}: ${nums.slice(0, goal).map(signed).join(' + ')} = ${total}. That is the best so far.`,
      { pointers: { left: 0, right: goal - 1 }, inside: range(0, goal - 1) },
    );
    for (let right = goal; right < n; right++) {
      const left = right - goal + 1;
      const before = total;
      total += nums[right] - nums[left - 1];
      const place = {
        pointers: { left, right },
        inside: range(left, right),
        ruledOut: range(0, left - 2),
      };
      facts = { sum: total, best };
      record(
        'slide',
        `${nums[right]} comes in and ${nums[left - 1]} goes out: ${before} + ${signed(
          nums[right],
        )} - ${signed(nums[left - 1])} = ${total}.`,
        { ...place, entering: right, leaving: left - 1 },
      );
      const isBetter = total > best;
      const previous = best;
      if (isBetter) {
        best = total;
        bestStart = left;
      }
      facts = { sum: total, best };
      record(
        'best',
        isBetter
          ? `${total} beats ${previous}, so it is the new best.`
          : `${total} is not better than ${previous}.`,
        { ...place, ruledOut: range(0, left - 1) },
      );
    }
    const answer = range(bestStart, bestStart + goal - 1);
    facts = { best };
    record('end', `The best sum of ${goal} in a row is ${best}.`, { answer });
  }

  if (kind === 'longest-unique') {
    const held = new Set<number | string>();
    let left = 0;
    let best = 0;
    let bestStart = 0;
    const track = () => {
      facts = { 'in the window': [...held].join(' ') || 'nothing', longest: best };
    };
    track();
    record('start', n ? 'The window starts empty.' : 'There are no letters, so the answer is 0.');
    for (let right = 0; right < n; right++) {
      const letter = values[right];
      const place = () => ({
        pointers: { left, right },
        inside: range(left, right - 1),
        ruledOut: range(0, left - 1),
      });
      if (held.has(letter))
        record(
          'repeat',
          `"${letter}" is already in the window. Take letters out on the left until it is gone.`,
          place(),
        );
      while (held.has(letter)) {
        const gone = values[left];
        held.delete(gone);
        left++;
        track();
        record(
          'remove',
          gone === letter
            ? `Take out "${gone}". That was the repeat, so stop here.`
            : `Take out "${gone}". The repeat is still in there.`,
          { ...place(), leaving: left - 1, ruledOut: range(0, left - 2) },
        );
      }
      held.add(letter);
      const size = right - left + 1;
      const isBetter = size > best;
      if (isBetter) {
        best = size;
        bestStart = left;
      }
      track();
      record(
        'add',
        `Add "${letter}". The window has ${size} different letter${size === 1 ? '' : 's'}${
          isBetter ? ', the most so far' : `, and the most is ${best}`
        }.`,
        { ...place(), inside: range(left, right), entering: right },
      );
    }
    if (n) {
      facts = { longest: best };
      record(
        'end',
        `The longest part without a repeat has ${best} letter${best === 1 ? '' : 's'}: "${values
          .slice(bestStart, bestStart + best)
          .join('')}".`,
        { answer: range(bestStart, bestStart + best - 1) },
      );
    }
  }

  if (kind === 'shortest-sum') {
    let left = 0;
    let total = 0;
    let best: number[] = [];
    const track = () => {
      facts = { sum: total, shortest: best.length || 'none yet' };
    };
    track();
    record('start', `Find the fewest numbers in a row that add up to ${goal} or more.`);
    for (let right = 0; right < n; right++) {
      total += nums[right];
      track();
      const place = () => ({
        pointers: { left, right },
        inside: range(left, right),
        ruledOut: range(0, left - 1),
      });
      record(
        'add',
        `Take in ${nums[right]}. The sum is ${total}, ${
          total >= goal ? `which reaches ${goal}` : `still under ${goal}`
        }.`,
        { ...place(), entering: right },
      );
      while (total >= goal) {
        const size = right - left + 1;
        const isBetter = !best.length || size < best.length;
        if (isBetter) best = range(left, right);
        track();
        record(
          'best',
          `${size} number${size === 1 ? ' reaches' : 's reach'} it${
            isBetter ? ', the fewest so far' : `, and the fewest is ${best.length}`
          }. Try without the first one.`,
          place(),
        );
        const gone = nums[left];
        total -= gone;
        left++;
        track();
        record(
          'remove',
          `Take out ${gone}. The sum is ${total}, ${
            total >= goal ? 'which is still enough' : 'which is too small, so stop shrinking'
          }.`,
          { ...place(), leaving: left - 1, ruledOut: range(0, left - 2) },
        );
      }
    }
    facts = { shortest: best.length || 'none' };
    record(
      'end',
      best.length
        ? `The shortest window has ${best.length} number${best.length === 1 ? '' : 's'}: ${listed(
            best.map((at) => nums[at]),
          )}.`
        : `Even all the numbers together don't reach ${goal}, so the answer is 0.`,
      { answer: best },
    );
  }

  const pairs = (n * (n - 1)) / 2;
  const outside = (left: number, right: number) => [
    ...range(0, left - 1),
    ...range(right + 1, n - 1),
  ];

  if (kind === 'pair-sum') {
    let left = 0;
    let right = n - 1;
    let checked = 0;
    const place = () => ({
      pointers: { left, right },
      inside: left < right ? [left, right] : [],
      ruledOut: outside(left, right),
    });
    record(
      'start',
      `The numbers are sorted. Start with the smallest and the biggest, and look for a sum of ${goal}.`,
      place(),
    );
    while (left < right) {
      const total = nums[left] + nums[right];
      const sum = `${signed(nums[left])} + ${signed(nums[right])} = ${total}`;
      checked++;
      facts = { sum: total, target: goal, 'pairs checked': checked };
      if (total === goal) {
        record(
          'found',
          `${sum}. That is the pair. It took ${checked} of ${pairs} possible pairs.`,
          {
            ...place(),
            answer: [left, right],
          },
        );
        return steps;
      }
      const isSmall = total < goal;
      record('look', `${sum}, which is too ${isSmall ? 'small' : 'big'}.`, place());
      const gone = isSmall ? nums[left] : nums[right];
      const partner = isSmall ? nums[right] : nums[left];
      if (isSmall) left++;
      else right--;
      record(
        isSmall ? 'left' : 'right',
        isSmall
          ? `${partner} is the biggest number left, so nothing can help ${gone}. Move left up.`
          : `${partner} is the smallest number left, so nothing can help ${gone}. Move right down.`,
        place(),
      );
    }
    record('end', `The pointers met, so no two numbers add up to ${goal}.`, place());
  }

  if (kind === 'most-water') {
    let left = 0;
    let right = n - 1;
    let best = 0;
    let answer: number[] = [];
    let checked = 0;
    const place = () => ({
      pointers: { left, right },
      inside: left < right ? [left, right] : [],
      ruledOut: outside(left, right),
    });
    record(
      'start',
      'Each number is the height of a wall. Start with the two outer walls.',
      place(),
    );
    while (left < right) {
      const height = Math.min(nums[left], nums[right]);
      const area = height * (right - left);
      const isBetter = area > best;
      checked++;
      if (isBetter) {
        best = area;
        answer = [left, right];
      }
      facts = { water: area, best };
      record(
        'area',
        `The lower wall is ${height} high and the walls are ${right - left} apart: ${height} × ${
          right - left
        } = ${area}.${isBetter ? ' That is the most so far.' : ''}`,
        place(),
      );
      const isLeftLower = nums[left] < nums[right];
      const isTie = nums[left] === nums[right];
      if (isLeftLower) left++;
      else right--;
      record(
        isLeftLower ? 'left' : 'right',
        isTie
          ? 'Both walls are the same height. Closer walls need both to be higher, so it does not matter which one moves. Move right.'
          : `Closer walls hold less unless the water gets higher, and the ${
              isLeftLower ? 'left' : 'right'
            } wall is the lower one. Move ${isLeftLower ? 'left' : 'right'}.`,
        place(),
      );
    }
    facts = { best };
    record('end', `The most water is ${best}. It took ${checked} of ${pairs} possible pairs.`, {
      answer,
    });
  }

  if (kind === 'remove-duplicates') {
    let write = 0;
    record(
      'start',
      'The numbers are sorted, so repeats are next to each other. "write" is the next free place.',
      { pointers: { write } },
    );
    for (let read = 0; read < n; read++) {
      const value = nums[read];
      const kept = range(0, write - 1);
      if (write > 0 && value === nums[write - 1]) {
        facts = { kept: write };
        record('skip', `${value} is the same as the last one we kept. Skip it.`, {
          pointers: { write, read },
          inside: kept,
          leaving: read,
        });
        continue;
      }
      nums[write] = value;
      write++;
      facts = { kept: write };
      record('keep', `${value} is new. Write it at index ${write - 1} and move write up.`, {
        pointers: { write, read },
        inside: kept,
        entering: write - 1,
      });
    }
    record('end', `The first ${write} places hold each number once. The rest doesn't matter.`, {
      answer: range(0, write - 1),
      ruledOut: range(write, n - 1),
    });
  }

  if (kind === 'three-sum') {
    nums.sort((a, b) => a - b);
    const found: string[] = [];
    const track = (sum: number | string) => {
      facts = { sum, found: found.join('  ') || 'nothing yet' };
    };
    track('-');
    record('start', 'Sort the numbers first. Then fix one number and look for two that cancel it.');
    for (let i = 0; i < n - 2; i++) {
      if (nums[i] > 0) {
        record(
          'stop',
          `${nums[i]} is above 0, and so is everything after it. No sum can be 0, so stop.`,
          {
            pointers: { i },
          },
        );
        break;
      }
      if (i > 0 && nums[i] === nums[i - 1]) {
        record(
          'skip',
          `We already fixed a ${nums[i]}. A second one finds the same groups, so skip it.`,
          {
            pointers: { i },
          },
        );
        continue;
      }
      let left = i + 1;
      let right = n - 1;
      const place = () => ({
        pointers: { i, left, right },
        inside: left < right ? [i, left, right] : [i],
        ruledOut: [...range(0, i - 1), ...range(i + 1, left - 1), ...range(right + 1, n - 1)],
      });
      track('-');
      record('fix', `Fix ${nums[i]}. The other two have to add up to ${-nums[i]}.`, place());
      while (left < right) {
        const total = nums[i] + nums[left] + nums[right];
        const sum = `${signed(nums[i])} + ${signed(nums[left])} + ${signed(nums[right])} = ${total}`;
        track(total);
        if (total === 0) {
          found.push(`[${nums[i]}, ${nums[left]}, ${nums[right]}]`);
          track(total);
          record('found', `${sum}. Keep this group, then move both pointers.`, {
            ...place(),
            answer: [i, left, right],
          });
          left++;
          right--;
          while (left < right && nums[left] === nums[left - 1]) {
            left++;
            record('again', `${nums[left]} is the same as before, so skip it.`, place());
          }
          continue;
        }
        const isSmall = total < 0;
        record(
          'look',
          `${sum}, which is too ${isSmall ? 'small. Move left up' : 'big. Move right down'}.`,
          place(),
        );
        if (isSmall) left++;
        else right--;
      }
    }
    track('-');
    record(
      'end',
      found.length
        ? `Done. ${found.length} group${found.length === 1 ? '' : 's'}: ${found.join(' and ')}.`
        : 'Done. No three numbers add up to 0.',
    );
  }
  return steps;
}
