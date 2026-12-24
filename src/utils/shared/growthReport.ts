import { Fit, Point, rate } from './growth';

const number = (value: number) => Math.round(value).toLocaleString('en-US');
const times = (value: number) => (value < 10 ? Math.round(value * 10) / 10 : Math.round(value));

/** The largest measured size and the size closest to half of it. */
const lastDoubling = (points: Point[]) => {
  const last = points[points.length - 1];
  const half = points.reduce((best, point) =>
    Math.abs(point.n - last.n / 2) < Math.abs(best.n - last.n / 2) ? point : best,
  );
  return { half, last, ratio: last.steps / half.steps };
};

/** Under this, the points follow the curve closely. */
const CLOSE = 0.03;
/** From here on, no curve that we know follows them. */
const ROUGH = 0.15;
export const isRough = (fit: Fit) => fit.miss >= ROUGH;

/** The Big O to show for a measurement, such as O(n²). */
export const growthLabel = (fit: Fit, points: Point[]): string => {
  const { base } = fit;
  if (base) {
    // 1.6ⁿ, the Fibonacci numbers, stays under 2ⁿ, and O(2ⁿ) is how people write it.
    if (base <= 2.2) return 'O(2ⁿ)';
    const whole = Math.round(base);
    return Math.abs(base - whole) < 0.1 ? `O(${whole}ⁿ)` : `about O(${times(base)}ⁿ)`;
  }
  if (isRough(fit)) {
    const { ratio } = lastDoubling(points);
    if (ratio > 1 && ratio < 2) return 'between O(1) and O(n)';
    if (ratio >= 2 && ratio < 4) return 'between O(n) and O(n²)';
    if (ratio >= 4 && ratio < 8) return 'between O(n²) and O(n³)';
  }
  return fit.rate.label;
};

/** What happened to the steps when the input grew. */
export const growthSentence = (fit: Fit, points: Point[]): string => {
  const { half, last, ratio } = lastDoubling(points);
  if (fit.rate.id === 'constant')
    return `It took about ${number(fit.curve(last.n))} ${
      Math.round(fit.curve(last.n)) === 1 ? 'step' : 'steps'
    } at every size, from n = ${number(points[0].n)} to n = ${number(last.n)}.`;
  if (fit.base)
    return `Each time n goes up by 1, the steps grow about ${times(fit.base)} times.${
      fit.base < 1.85 ? ' People usually write that as O(2ⁿ).' : ''
    } At n = ${number(last.n)} there were ${number(last.steps)}.`;
  const from = `From n = ${number(half.n)} to n = ${number(last.n)}, the steps went from ${number(
    half.steps,
  )} to ${number(last.steps)}`;
  return fit.rate.id === 'log'
    ? `${from}. Twice as much input adds only a few steps.`
    : `${from}. That is about ${times(ratio)} times as many.`;
};

const causes: Record<string, string> = {
  constant:
    'It does the same work whatever the size of the input. Reading one item or looking up one key does that. So does a search that finds its answer near the start.',
  log: 'Each step throws away a part of what is left, usually half of it. Binary search does that.',
  root: 'A loop that stops at the square root of n does that, such as a check for prime numbers.',
  linear:
    'It handles each item a fixed number of times. One loop does that, and so do several loops one after the other.',
  nlogn:
    'Sorting does that. So does code that splits the input in half again and again, and goes over all the items at each level.',
  square:
    'For each item, it goes over the items again. That can be a loop inside a loop, or a built-in such as includes, slice or shift inside a loop.',
  squarelog: 'A sort inside a loop does that.',
  cube: 'Three loops inside each other do that. So does a loop inside a loop that also copies or searches an array.',
  exponential:
    'Each call makes two or more calls that are only a little smaller. If it solves the same smaller problem many times, storing the answers can make it much faster.',
  factorial: 'It goes through every possible order of the items.',
};
export const growthCause = (fit: Fit) =>
  isRough(fit)
    ? 'None of the common growth rates follows these points closely, so take this as a hint and read the code to be sure.'
    : causes[fit.rate.id];

/** How closely the curve follows the points. */
export const fitSentence = (fit: Fit): string => {
  const percent = fit.miss < 0.01 ? 'less than 1%' : `about ${Math.round(fit.miss * 100)}%`;
  if (isRough(fit))
    return `Poor fit: the closest curve misses the points by ${percent} on average.`;
  return `${fit.miss < CLOSE ? 'Very close fit' : 'Good fit'}: the curve misses the points by ${percent} on average.`;
};

/** The curves on each side of this one, to compare the shape with. */
export const neighbors = (fit: Fit) => {
  const order = ['constant', 'log', 'linear', 'nlogn', 'square', 'cube', 'exponential'];
  const near: Record<string, string[]> = {
    root: ['log', 'linear'],
    squarelog: ['square', 'cube'],
    exponential: ['square', 'cube'],
    factorial: ['cube', 'exponential'],
  };
  const at = order.indexOf(fit.rate.id);
  const ids = near[fit.rate.id] || [order[at - 1], order[at + 1]].filter(Boolean);
  return ids.map(rate);
};
