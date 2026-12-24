## How a throttle works, step by step

The delay is 300ms, and the function is called four times: A at 0ms, B at 100ms, C at 250ms, and D at 400ms.

<Steps title="Four calls with a 300ms throttle" frames={[
  { text: 'At 0ms, A arrives. Nothing is running, so A runs right away and we start a 300ms timer.', rows: [{ label: 'Calls', cells: ['A'], on: [0] }], values: { time: '0ms', stored: 'none', 'timer ends': '300ms', 'has run': 'A' } },
  { text: 'At 100ms, B arrives while the timer is running. We store it for later.', rows: [{ label: 'Calls', cells: ['A', 'B'], on: [1], done: [0] }], values: { time: '100ms', stored: 'B', 'timer ends': '300ms', 'has run': 'A' } },
  { text: 'At 250ms, C arrives. It replaces B, because we only care about the latest call. B will never run. The timer doesn\'t move.', rows: [{ label: 'Calls', cells: ['A', 'B', 'C'], on: [2], done: [0], off: [1] }], values: { time: '250ms', stored: 'C', 'timer ends': '300ms', 'has run': 'A' } },
  { text: 'At 300ms the timer ends. C is stored, so C runs and a new timer starts.', rows: [{ label: 'Calls', cells: ['A', 'B', 'C'], on: [2], done: [0], off: [1] }], values: { time: '300ms', stored: 'none', 'timer ends': '600ms', 'has run': 'A, C' } },
  { text: 'At 400ms, D arrives and is stored.', rows: [{ label: 'Calls', cells: ['A', 'B', 'C', 'D'], on: [3], done: [0, 2], off: [1] }], values: { time: '400ms', stored: 'D', 'timer ends': '600ms', 'has run': 'A, C' } },
  { text: 'At 600ms the timer ends, so D runs and another timer starts.', rows: [{ label: 'Calls', cells: ['A', 'B', 'C', 'D'], on: [3], done: [0, 2], off: [1] }], values: { time: '600ms', stored: 'none', 'timer ends': '900ms', 'has run': 'A, C, D' } },
  { text: 'At 900ms the timer ends with nothing stored. The throttle goes idle, and the next call will run right away.', rows: [{ label: 'Calls', cells: ['A', 'B', 'C', 'D'], done: [0, 2, 3], off: [1] }], values: { time: '900ms', stored: 'none', 'timer ends': 'none', 'has run': 'A, C, D' } },
]} />

The runs are at 0, 300, and 600ms, never closer than 300ms apart. The last call always gets through, which matters for something like a scroll position. To try your own timing, use the [debounce and throttle timeline](/tools/debounce-throttle-visualizer).

## Leading and trailing throttle

The **leading** run is the one at the start, and the **trailing** run is the one when the timer ends. The version above does both. Sometimes you only want one of them.

For the same four calls:

<table>
<thead><tr><th>Options</th><th>What runs</th><th>Good for</th></tr></thead>
<tbody>
<tr><td>Both (the default)</td><td>A at 0ms, C at 300ms, D at 600ms</td><td>Scrolling, dragging, resizing</td></tr>
<tr><td>Leading only</td><td>A at 0ms, D at 400ms</td><td>A button you can press once every few seconds</td></tr>
<tr><td>Trailing only</td><td>C at 300ms, D at 600ms</td><td>Sending collected updates to a server</td></tr>
</tbody>
</table>

```javascript
function throttle(func, wait, { leading = true, trailing = true } = {}) {
  let timeout = null;
  let lastCall = null;

  const startTimer = () => {
    timeout = setTimeout(() => {
      timeout = null;
      const call = lastCall;
      lastCall = null;
      if (trailing && call) {
        startTimer();
        func.apply(call.self, call.args);
      }
    }, wait);
  };

  return function (...args) {
    if (timeout === null) {
      startTimer();
      if (leading) {
        func.apply(this, args);
        return;
      }
    }
    lastCall = { self: this, args };
  };
}

const save = throttle((letter) => console.log(letter), 300);
save('A'); // A
setTimeout(() => save('B'), 100);
setTimeout(() => save('C'), 250); // C, at 300ms
setTimeout(() => save('D'), 400); // D, at 600ms
```

It also passes along `this` and every argument, while the first version passes along a single event.

## The short version with a timestamp

You'll often see this answer. It remembers when it last ran and skips anything that comes too soon.

```javascript
function throttle(func, wait) {
  let lastRun = -Infinity;

  return function (...args) {
    const now = Date.now();
    if (now - lastRun >= wait) {
      lastRun = now;
      func.apply(this, args);
    }
  };
}
```

It's easy to write, and it's a fine first answer. The problem is that it drops the last call. If someone scrolls for 1,050ms with a 300ms throttle, the function last runs at about 900ms, and it never hears about the final position. Say that out loud, then offer the version with a timer.

## Throttle with requestAnimationFrame

If the callback draws something, a fixed delay isn't the best choice. The browser can tell you when it's about to paint, so run once per frame.

```js
function throttleToFrame(func) {
  let frame = null;
  let lastArgs;

  return function (...args) {
    lastArgs = args;
    if (frame !== null) return;

    frame = requestAnimationFrame(() => {
      frame = null;
      func.apply(this, lastArgs);
    });
  };
}

const onScroll = throttleToFrame(() => moveHeader(window.scrollY));
window.addEventListener('scroll', onScroll);
```

This works for moving or resizing things on the screen. For network requests, use a timer, since 60 requests a second is still far too many.

If you only want to know when an element comes into view, you don't need a scroll handler at all. Use an `IntersectionObserver`.

## Throttle in React

Create the throttled function once. If you call `throttle(...)` during every render, each render gets its own timer and nothing is limited.

```jsx
function ScrollProgress() {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    const onScroll = throttle(() => setPosition(window.scrollY), 100);
    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      onScroll.cancel();
    };
  }, []);

  return <p>{position}px</p>;
}
```

Creating it inside the effect keeps setup and cleanup together. This uses the version with `cancel`, so a waiting call doesn't run after the component is gone.

## Common mistakes

- **Losing the last call.** Without a trailing run, the page can stop one step behind where the user did.
- **Restarting the timer on every call.** That's a debounce. A throttle leaves the running timer alone.
- **Checking the stored argument to see whether a call is waiting.** `if (storedEvent)` misses `0`, `false`, an empty string, and calls with no argument. That's why the lesson keeps `hasStoredEvent` separately.
- **Making a new throttle for every event.** Call `throttle` once and pass the function it returns to `addEventListener`. You need that same function later to remove the listener.
- **Expecting exact times.** Timers can be late when the page is busy. Two runs can be more than `wait` apart.

## Questions people ask

### When should you use throttle instead of debounce?

Use throttle when you want updates while something is still happening, such as scrolling, dragging, or a progress bar. Use debounce when you only want the final result, such as the text in a search box. [Debounce vs. throttle](/guides/debounce-vs-throttle) compares them side by side.

### What is a good throttle delay?

It depends on what the function does. Around 100ms feels responsive for updating something on the page as you scroll. If each run sends a request, wait longer. For animation, use `requestAnimationFrame` instead of picking a number.

### Does throttle drop calls?

Yes, on purpose. It keeps the first call and the latest one in each window, and the calls in between never run. If you need every call to run, just more slowly, you want a queue.

### Why does Chrome slow down timers in background tabs?

To save battery and processor time. Browsers limit how often timers run in a tab you can't see, usually to about once a second, and Chrome can go down to once a minute after a tab has been hidden for a while. That has nothing to do with your `throttle` function, but it does mean its timer can end much later than you asked.

### Is throttle a LeetCode problem?

Yes, LeetCode 2676, Throttle, though you need a paid account to open it. It asks for the version with both a leading and a trailing run.

## What to practice next

1. Write the timer version from an empty file, and trace the calls A, B, C, and D through it.
2. Add `cancel`, then the `leading` and `trailing` options.
3. [Debounce](/course/debounce): the same ingredients with a different rule.
4. [Retry with a growing delay](/guides/javascript-exponential-backoff) and [limiting promises](/guides/javascript-concurrency-limit): two more ways to go easy on a server.
5. [JavaScript interview questions](/course/javascript-interview-questions): closures, timers, and the event loop.
