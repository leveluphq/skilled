## How a debounce works, step by step

Someone types "cat" into a search box, and the wait is 300ms. They press `c` at 0ms, `a` at 100ms, and `t` at 250ms.

<Steps title="Typing cat with a 300ms debounce" frames={[
  { text: 'At 0ms they press c. We start a timer that will end at 300ms. Nothing is searched yet.', rows: [{ label: 'Typed', cells: ['c'], on: [0] }], values: { time: '0ms', 'timer ends': '300ms', searches: 'none' } },
  { text: 'At 100ms they press a. We cancel the first timer and start a new one, which will end at 400ms.', rows: [{ label: 'Typed', cells: ['c', 'a'], on: [1] }], values: { time: '100ms', 'timer ends': '400ms', searches: 'none' } },
  { text: 'At 250ms they press t. We cancel that timer too, and the new one will end at 550ms.', rows: [{ label: 'Typed', cells: ['c', 'a', 't'], on: [2] }], values: { time: '250ms', 'timer ends': '550ms', searches: 'none' } },
  { text: 'At 300ms nothing happens. The timer that would have ended now was canceled at 100ms.', rows: [{ label: 'Typed', cells: ['c', 'a', 't'] }], values: { time: '300ms', 'timer ends': '550ms', searches: 'none' } },
  { text: 'At 550ms, 300ms have passed without a key press. The timer ends and we search once, for cat.', rows: [{ label: 'Typed', cells: ['c', 'a', 't'], done: [0, 1, 2] }], values: { time: '550ms', 'timer ends': 'none', searches: 'cat' } },
]} />

Three key presses, one search. To try your own timing, use the [debounce and throttle timeline](/tools/debounce-throttle-visualizer).

## Leading and trailing debounce

The debounce above is a **trailing** one. It runs at the end, after things go quiet. A **leading** debounce runs on the first call, then ignores the rest until things go quiet.

For the same three key presses, this is what each setting does:

<table>
<thead><tr><th>Options</th><th>Runs at</th><th>Good for</th></tr></thead>
<tbody>
<tr><td>Trailing only (the default)</td><td>550ms, with <code>cat</code></td><td>Search boxes, saving a draft, resizing</td></tr>
<tr><td>Leading only</td><td>0ms, with <code>c</code></td><td>A submit button that people double-click</td></tr>
<tr><td>Both</td><td>0ms with <code>c</code>, then 550ms with <code>cat</code></td><td>Showing something right away, then the final result</td></tr>
</tbody>
</table>

If the interviewer asks for options, this handles all three. It also passes along `this`, which the short version doesn't do.

```javascript
function debounce(func, wait, { leading = false, trailing = true } = {}) {
  let timeout = null;
  let lastCall = null;

  return function (...args) {
    const isFirstCall = timeout === null;
    clearTimeout(timeout);

    if (leading && isFirstCall) {
      func.apply(this, args);
    } else {
      lastCall = { self: this, args };
    }

    timeout = setTimeout(() => {
      timeout = null;
      const call = lastCall;
      lastCall = null;
      if (trailing && call) {
        func.apply(call.self, call.args);
      }
    }, wait);
  };
}

const search = debounce((text) => console.log(`Searching for ${text}`), 300);
search('c');
search('ca');
search('cat');
// 300ms later: Searching for cat
```

The timer doubles as the memory of whether we're in the middle of a burst. When `timeout` is `null`, this is the first call. With both options on, a single call only runs once, because there's nothing saved when the timer ends.

## Debounce in React

A component runs its whole function again on every render. If you call `debounce(...)` in the middle of it, every render makes a new debounced function with its own timer, and nothing gets canceled.

For a search box, it's easiest to debounce the **value**. Put this hook in your project:

```javascript
function useDebouncedValue(value, wait) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), wait);
    return () => clearTimeout(timeout);
  }, [value, wait]);

  return debouncedValue;
}
```

The effect's cleanup does the job of `clearTimeout`. When `value` changes, React runs the cleanup for the old value before it starts a timer for the new one. It also clears the timer when the component goes away.

```jsx
function Search() {
  const [text, setText] = useState('');
  const query = useDebouncedValue(text, 300);

  useEffect(() => {
    if (query) fetchResults(query);
  }, [query]);

  return <input value={text} onChange={(event) => setText(event.target.value)} />;
}
```

To debounce a **function** instead, such as saving a draft, create it once with `useMemo` and cancel it on the way out. This uses the version with `cancel`:

```jsx
const save = useMemo(() => debounce(saveDraft, 500), []);
useEffect(() => () => save.cancel(), [save]);
```

If typing feels slow because rendering a long list is slow, look at React's `useDeferredValue` first. It doesn't reduce the number of network requests, so you still want a debounce for those.

## Common mistakes

- **Making a new debounced function on every event.** `input.oninput = () => debounce(search, 300)()` starts a separate timer for each key press, so every search still runs. Call `debounce` once, then use what it returns.
- **Losing `this`.** If you debounce a method, the timer has to call it with the right object. Save `this` in a regular function and use `func.apply(this, args)`.
- **Expecting a return value.** The debounced function returns before your function has run, so there's nothing to give back. Do the work inside the callback.
- **Forgetting about slow responses.** A debounce doesn't put responses in order. The answer for "ca" can still arrive after the one for "cat" if they typed slowly. Cancel the old request with an `AbortController`, or ignore any result that isn't for the latest text.
- **Sharing one debounce between different things.** If two rows in a table use the same debounced `save`, editing the second row cancels saving the first. Make one per row.

## Questions people ask

### What does debounce mean?

The word comes from electronics. When you press a physical button, the metal contacts bounce and make several signals instead of one. "Debouncing" means waiting until the bouncing stops and counting it as one press. In code, a burst of calls is counted as one.

### What is the difference between debounce and throttle?

Debounce waits until the calls stop. Throttle keeps running at a steady rate while they continue. Use debounce for the final result and throttle for updates along the way. [Debounce vs. throttle](/guides/debounce-vs-throttle) compares them side by side.

### How long should the wait be?

There's no single right number. For a search box, start near 300ms and try it. If it's too short, you'll search in the middle of a word. If it's too long, the page feels slow. Saving a draft can wait longer, since nobody is watching for it.

### What if the calls never stop?

Then a trailing debounce never runs. If that could happen, set a longest wait. Lodash calls this option `maxWait`: the function runs at least that often, even during a long burst. If you want regular runs anyway, use a throttle.

### Is debounce a LeetCode problem?

Yes, it's LeetCode 2627, Debounce. The solution in this lesson works there. LeetCode passes the arguments as `fn` and `t`.

## What to practice next

1. Write the basic version from an empty file. It's about eight lines.
2. Add `cancel`, then `flush`, which runs the waiting call right now.
3. Add the `leading` option.
4. [Throttle](/course/throttle): the same ingredients with a different rule.
5. [Fix this](/course/fix-this), if passing on `this` was the hard part.
6. [Design an autocomplete](/guides/autocomplete-system-design), where debounce is one piece of a bigger answer.
