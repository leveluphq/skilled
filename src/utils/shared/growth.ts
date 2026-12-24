export interface Point {
  n: number;
  steps: number;
}

export interface Rate {
  id: string;
  label: string;
  name: string;
  /** Roughly how many steps for an input of size n. */
  steps: (n: number) => number;
}

const log2 = (n: number) => Math.log2(Math.max(1, n));
const factorial = (n: number) => {
  let result = 1;
  for (let i = 2; i <= n && result < Infinity; i += 1) result *= i;
  return result;
};

/** From the slowest growth to the fastest. */
export const rates: Rate[] = [
  { id: 'constant', label: 'O(1)', name: 'constant', steps: () => 1 },
  { id: 'log', label: 'O(log n)', name: 'logarithmic', steps: log2 },
  { id: 'root', label: 'O(√n)', name: 'square root', steps: Math.sqrt },
  { id: 'linear', label: 'O(n)', name: 'linear', steps: (n) => n },
  { id: 'nlogn', label: 'O(n log n)', name: 'linearithmic', steps: (n) => n * log2(n) },
  { id: 'square', label: 'O(n²)', name: 'quadratic', steps: (n) => n ** 2 },
  { id: 'squarelog', label: 'O(n² log n)', name: 'n² log n', steps: (n) => n ** 2 * log2(n) },
  { id: 'cube', label: 'O(n³)', name: 'cubic', steps: (n) => n ** 3 },
  { id: 'exponential', label: 'O(2ⁿ)', name: 'exponential', steps: (n) => 2 ** n },
  { id: 'factorial', label: 'O(n!)', name: 'factorial', steps: factorial },
];
export const rate = (id: string) => rates.find((item) => item.id === id)!;

export interface Fit {
  rate: Rate;
  /** The curve through the measured points. */
  curve: (n: number) => number;
  /** How far the points are from the curve, on average, as a share of each point. */
  miss: number;
  /** For exponential growth, what one more item multiplies the steps by. */
  base?: number;
}

const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const missOf = (points: Point[], curve: (n: number) => number) =>
  average(points.map(({ n, steps }) => Math.abs(curve(n) - steps) / steps));

/** The a and b that bring a·f(n) + b·g(n) closest to the points, each point counting the same. */
const solve = (points: Point[], f: (n: number) => number, g: (n: number) => number) => {
  let [ff, fg, gg, fs, gs] = [0, 0, 0, 0, 0];
  points.forEach(({ n, steps }) => {
    const x = f(n) / steps;
    const y = g(n) / steps;
    ff += x * x;
    fg += x * y;
    gg += y * y;
    fs += x;
    gs += y;
  });
  const size = ff * gg - fg * fg;
  return size < 1e-12 * ff * gg
    ? { a: fs / ff, b: 0 }
    : { a: (fs * gg - gs * fg) / size, b: (gs * ff - fs * fg) / size };
};

// What a function of each rate usually does besides its largest part. Merge sort
// takes n log n steps and a few times n more, and small inputs show both.
const smallerPart: Record<string, (n: number) => number> = {
  log: () => 1,
  root: () => 1,
  linear: () => 1,
  nlogn: (n) => n,
  square: (n) => n,
  squarelog: (n) => n ** 2,
  cube: (n) => n ** 2,
};

/** Exponential when each extra item multiplies the steps by about the same amount. */
const fitExplosive = (points: Point[]): Fit | null => {
  const last = points[points.length - 1];
  const late = points.slice(-Math.max(4, Math.ceil(points.length / 2)));
  if (last.n > 64 || late.length < 4) return null;
  const line = (x: (n: number) => number) => {
    const xs = late.map(({ n }) => x(n));
    const ys = late.map(({ steps }) => Math.log(steps));
    const [mx, my] = [average(xs), average(ys)];
    const slope =
      xs.reduce((sum, value, at) => sum + (value - mx) * (ys[at] - my), 0) /
      xs.reduce((sum, value) => sum + (value - mx) ** 2, 0);
    return { slope, curve: (n: number) => Math.exp(my + slope * (x(n) - mx)) };
  };
  const power = line(Math.log);
  const exponential = line((n) => n);
  const factorials = line((n) => Math.log(factorial(n)));
  const miss = (curve: (n: number) => number) => missOf(late, curve);
  if (miss(power.curve) < miss(exponential.curve)) return null;
  if (miss(factorials.curve) < miss(exponential.curve) && Math.abs(factorials.slope - 1) < 0.25)
    return { rate: rate('factorial'), curve: factorials.curve, miss: miss(factorials.curve) };
  return {
    rate: rate('exponential'),
    curve: exponential.curve,
    miss: miss(exponential.curve),
    base: Math.exp(exponential.slope),
  };
};

/** The growth rate that is closest to the measured points, or null when there are too few. */
export const fitGrowth = (measured: Point[]): Fit | null => {
  if (measured.length < 5) return null;
  const largest = measured[measured.length - 1].n;
  const points = measured.filter(({ n }) => n >= Math.min(13, largest / 4));
  const steps = points.map((point) => point.steps);
  const third = Math.ceil(points.length / 3);
  // Steps that jump around without growing are still constant.
  if (average(steps.slice(-third)) <= 1.1 * average(steps.slice(0, third))) {
    const level = average(steps);
    return { rate: rate('constant'), curve: () => level, miss: missOf(points, () => level) };
  }
  const explosive = fitExplosive(points);
  if (explosive) return explosive;
  const fits = Object.keys(smallerPart).flatMap((id): Fit[] => {
    const large = rate(id).steps;
    const small = smallerPart[id];
    // At the larger sizes, the largest part has to be at least half of the work.
    const late = solve(points.slice(-Math.ceil(points.length / 2)), large, small);
    if (late.a * large(largest) < 0.5 * steps[steps.length - 1]) return [];
    const { a, b } = solve(points, large, small);
    if (b * small(largest) < -0.4 * a * large(largest)) return [];
    const curve = (n: number) => a * large(n) + b * small(n);
    return [{ rate: rate(id), curve, miss: missOf(points, curve) }];
  });
  return fits.sort((x, y) => x.miss - y.miss)[0] || null;
};

export interface InputVariety {
  kind: string;
  label: string;
}

const sizes = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 40, 48];
for (let n = 64; n <= 65536; n *= 2) sizes.push(n, ...(n < 65536 ? [n * 1.5] : []));
const largeSizes = [17, 18, 19, 20].flatMap((power) => [2 ** power]);
for (let power = 21; power <= 30; power += 1) largeSizes.push(2 ** power);

/** What a function can be given. A list of numbers is tried in three orders, because the order can matter. */
export const inputKinds: {
  id: string;
  label: string;
  varieties: InputVariety[];
  /** What we pass for a second argument. */
  extra: number | 'input';
  about: string;
}[] = [
  {
    id: 'array',
    label: 'Array of numbers',
    varieties: [
      { kind: 'shuffled', label: 'Random order' },
      { kind: 'sorted', label: 'Sorted' },
      { kind: 'reversed', label: 'Reversed' },
    ],
    extra: -1,
    about: 'the numbers 1 to n in random order, then sorted, then reversed',
  },
  {
    id: 'sorted',
    label: 'Sorted array only',
    varieties: [{ kind: 'sorted', label: 'Sorted' }],
    extra: -1,
    about: 'the numbers 1 to n in order',
  },
  {
    id: 'string',
    label: 'String',
    varieties: [
      { kind: 'letters', label: 'Random letters' },
      { kind: 'repeated', label: 'One letter repeated' },
    ],
    extra: 'input',
    about: 'n random letters, then the letter a repeated n times',
  },
  {
    id: 'number',
    label: 'Number n',
    varieties: [{ kind: 'number', label: 'n' }],
    extra: 'input',
    about:
      "the number n itself. From 13 up we use prime numbers, so a search for factors can't stop early",
  },
];

export const sizesFor = (kind: string) => (kind === 'number' ? [...sizes, ...largeSizes] : sizes);
