import { fitGrowth, rate } from '../growth';
import { growthLabel, growthSentence, neighbors } from '../growthReport';
import { plainNumber, plainTime, roundUp } from '../plainNumbers';

const points = (sizes: number[], steps: (n: number) => number) =>
  sizes.map((n) => ({ n, steps: Math.round(steps(n)) }));
const doubling = [4, 8, 16, 32, 64, 128, 256, 512, 1024];

it('describes how the steps grow', () => {
  const square = points(doubling, (n) => n * n);
  expect(growthSentence(fitGrowth(square)!, square)).toBe(
    'From n = 512 to n = 1,024, the steps went from 262,144 to 1,048,576. That is about 4 times as many.',
  );
  const constant = points(doubling, () => 1);
  expect(growthSentence(fitGrowth(constant)!, constant)).toBe(
    'It took about 1 step at every size, from n = 4 to n = 1,024.',
  );
});

it('names exponential growth by what one more item does', () => {
  const small = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const label = (base: number) => {
    const measured = points(small, (n) => 100 * base ** n);
    return growthLabel(fitGrowth(measured)!, measured);
  };
  expect(label(1.618)).toBe('O(2ⁿ)');
  expect(label(2)).toBe('O(2ⁿ)');
  expect(label(3)).toBe('O(3ⁿ)');
  expect(label(3.5)).toBe('about O(3.5ⁿ)');
});

it('needs five sizes before it says anything', () => {
  expect(fitGrowth(points([2, 3, 4, 5], (n) => n))).toBeNull();
});

it('compares a curve with the ones next to it', () => {
  const labels = (id: string) =>
    neighbors({ rate: rate(id), curve: () => 1, miss: 0 }).map((item) => item.label);
  expect(labels('constant')).toEqual(['O(log n)']);
  expect(labels('square')).toEqual(['O(n log n)', 'O(n³)']);
  expect(labels('factorial')).toEqual(['O(n³)', 'O(2ⁿ)']);
});

it('writes large numbers and times in words', () => {
  expect([0, Math.log10(86.4), 3, 6, 12, Math.log10(19931568), 301.03].map(plainNumber)).toEqual([
    '1',
    '86',
    '1,000',
    '1 million',
    '1 trillion',
    '19.9 million',
    'a number with 302 digits',
  ]);
  expect([-5, -2, 0, Math.log10(90), 4, 9, 20].map(plainTime)).toEqual([
    'under a millisecond',
    '10 milliseconds',
    '1 second',
    '1.5 minutes',
    '2.8 hours',
    '32 years',
    'longer than the age of the universe',
  ]);
  expect([86, 100, 2100, 1].map(roundUp)).toEqual([100, 100, 2500, 1]);
});
