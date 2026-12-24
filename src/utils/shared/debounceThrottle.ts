export interface TimingOptions {
  /** Milliseconds. */
  wait: number;
  leading: boolean;
  trailing: boolean;
}

/** What a debounced or throttled function does with a series of events. */
export interface Timeline {
  /** When the function runs, and the index of the event whose value it gets. */
  calls: { at: number; event: number }[];
  /** When a timer is running, as start and end times. */
  waits: [number, number][];
}

/** `events` holds times in order. A timer that is due goes before an event at the same time. */
export function debounceTimeline(events: number[], options: TimingOptions): Timeline {
  const { wait, leading, trailing } = options;
  const calls: Timeline['calls'] = [];
  const waits: Timeline['waits'] = [];
  let first = 0;
  events.forEach((at, i) => {
    const isNewBurst = i === 0 || events[i - 1] + wait <= at;
    if (isNewBurst) first = i;
    if (isNewBurst && leading) calls.push({ at, event: i });
    // The next event cancels this timer and starts a new one.
    const end = at + wait;
    const next = i + 1 < events.length ? events[i + 1] : Infinity;
    waits.push([at, Math.min(end, next)]);
    const isAlreadyHandled = leading && i === first;
    if (end <= next && trailing && !isAlreadyHandled) calls.push({ at: end, event: i });
  });
  return { calls, waits };
}

export function throttleTimeline(events: number[], options: TimingOptions): Timeline {
  const { wait, leading, trailing } = options;
  const calls: Timeline['calls'] = [];
  const waits: Timeline['waits'] = [];
  /** When the running timer ends. Null when the next event may run at once. */
  let end: number | null = null;
  let latest: number | null = null;
  const start = (at: number) => {
    end = at + wait;
    waits.push([at, end]);
  };
  const finishTimers = (now: number) => {
    while (end !== null && end <= now) {
      const at: number = end;
      const event = latest;
      end = null;
      latest = null;
      if (!trailing || event === null) return;
      calls.push({ at, event });
      start(at);
    }
  };
  events.forEach((at, i) => {
    finishTimers(at);
    if (end === null) {
      start(at);
      if (leading) {
        calls.push({ at, event: i });
        return;
      }
    }
    latest = i;
  });
  finishTimers(Infinity);
  return { calls, waits };
}
