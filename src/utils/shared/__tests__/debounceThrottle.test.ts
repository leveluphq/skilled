import { debounceCode, throttleCode } from 'components/pages/Resources/tools/debounceThrottleCode';
import { debounceTimeline, throttleTimeline, TimingOptions } from '../debounceThrottle';

type Wrap = (
  fn: (event: number) => void,
  wait: number,
  options: Pick<TimingOptions, 'leading' | 'trailing'>,
) => (event: number) => void;
// eslint-disable-next-line no-new-func
const load = (code: string, name: string): Wrap => new Function(`${code}\nreturn ${name};`)();

/** Runs the code on the page for real, on a fake clock. */
const callsOf = (wrap: Wrap, events: number[], { wait, ...options }: TimingOptions) => {
  jest.useFakeTimers();
  const start = Date.now();
  const calls: { at: number; event: number }[] = [];
  const wrapped = wrap((event) => calls.push({ at: Date.now() - start, event }), wait, options);
  events.forEach((at, i) => {
    jest.advanceTimersByTime(at - (Date.now() - start));
    wrapped(i);
  });
  jest.runAllTimers();
  jest.useRealTimers();
  return calls;
};

const streams = [
  [],
  [0],
  [0, 100],
  [0, 99, 199, 300],
  [0, 100, 200, 300, 1000],
  Array.from({ length: 40 }, (_, i) => i * 30),
  // Uneven gaps that are the same on every run.
  Array.from({ length: 60 }, (_, i) => i * 45 + ((i * i * 7) % 40) + (i > 30 ? 700 : 0)),
];
const edges = [
  { leading: false, trailing: true },
  { leading: true, trailing: false },
  { leading: true, trailing: true },
  { leading: false, trailing: false },
];

describe.each([
  ['debounce', debounceTimeline, load(debounceCode, 'debounce')],
  ['throttle', throttleTimeline, load(throttleCode, 'throttle')],
] as const)('%s', (_, timeline, wrap) => {
  it('draws what the code on the page does', () => {
    for (const events of streams)
      for (const edge of edges)
        for (const wait of [50, 100, 250]) {
          const options = { wait, ...edge };
          expect(timeline(events, options).calls).toEqual(callsOf(wrap, events, options));
        }
  });
});

it('runs debounce once, after a burst goes quiet', () => {
  const options = { wait: 250, leading: false, trailing: true };
  const { calls, waits } = debounceTimeline([0, 80, 160, 600, 680], options);
  expect(calls).toEqual([
    { at: 410, event: 2 },
    { at: 930, event: 4 },
  ]);
  expect(waits[0]).toEqual([0, 80]);
  expect(waits[2]).toEqual([160, 410]);
});

it('runs throttle at a steady pace while events keep coming', () => {
  const events = Array.from({ length: 11 }, (_, i) => i * 100);
  const options = { wait: 300, leading: true, trailing: true };
  expect(throttleTimeline(events, options).calls).toEqual([
    { at: 0, event: 0 },
    { at: 300, event: 2 },
    { at: 600, event: 5 },
    { at: 900, event: 8 },
    { at: 1200, event: 10 },
  ]);
});
