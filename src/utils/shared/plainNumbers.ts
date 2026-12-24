const names: [number, string][] = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
];

/** 86 or 1,024 or 19.9 million. Takes the power of ten, because n! is soon too large for a number. */
export const plainNumber = (log10: number): string => {
  if (log10 >= 15) return `a number with ${(Math.floor(log10) + 1).toLocaleString('en-US')} digits`;
  const value = 10 ** log10;
  const [size, name] = names.find(([least]) => value >= least * 0.9999999) || [];
  if (size) return `${Number((value / size).toPrecision(3)).toLocaleString('en-US')} ${name}`;
  return (value < 10 ? Math.round(value * 10) / 10 : Math.round(value)).toLocaleString('en-US');
};

const units: [number, string][] = [
  [31557600, 'year'],
  [86400, 'day'],
  [3600, 'hour'],
  [60, 'minute'],
  [1, 'second'],
];

/** How long that many seconds are, in words. */
export const plainTime = (log10Seconds: number): string => {
  // The universe is about 4 × 10¹⁷ seconds old.
  if (log10Seconds > 17.6) return 'longer than the age of the universe';
  const seconds = 10 ** log10Seconds;
  if (seconds < 0.001) return 'under a millisecond';
  if (seconds < 0.9995) return `${Number((seconds * 1000).toPrecision(2))} milliseconds`;
  const [size, unit] = units.find(([least]) => seconds >= least * 0.9995)!;
  const count = seconds / size;
  const rounded = count < 10 ? Math.round(count * 10) / 10 : Math.round(count);
  const amount =
    rounded >= 1e6 ? plainNumber(Math.log10(rounded)) : rounded.toLocaleString('en-US');
  return `${amount} ${unit}${rounded === 1 ? '' : 's'}`;
};

/** The next round number, for the top of a chart: 86 becomes 100 and 2,100 becomes 2,500. */
export const roundUp = (value: number) => {
  const size = 10 ** Math.floor(Math.log10(value));
  return size * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => step * size >= value)!;
};
