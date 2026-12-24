## JavaScript output questions

These give you a few lines of code and ask what prints. Cover the answer, work it out one line at a time, then check.

### A promise, a timer, and an async function

```javascript
console.log('A');

setTimeout(() => console.log('B'), 0);

Promise.resolve().then(() => console.log('C'));

async function run() {
  console.log('D');
  await null;
  console.log('E');
}
run();

console.log('F');
```

It prints `A D F C E B`, one letter per line. Normal code runs first, then promise callbacks, then timers.

<Steps title="Why it prints A D F C E B" frames={[
  { text: 'Keep three lists: promise callbacks waiting to run, timers waiting to run, and what has printed so far. They all start empty.', rows: [{ label: 'Promises', cells: [] }, { label: 'Timers', cells: [] }, { label: 'Printed', cells: [] }] },
  { text: 'The first line is normal code, so A prints right away.', rows: [{ label: 'Promises', cells: [] }, { label: 'Timers', cells: [] }, { label: 'Printed', cells: ['A'], on: [0] }] },
  { text: 'setTimeout puts its callback in the timer list. A delay of 0 still means later.', rows: [{ label: 'Promises', cells: [] }, { label: 'Timers', cells: ['B'], on: [0] }, { label: 'Printed', cells: ['A'] }] },
  { text: 'The promise is already fulfilled, but its callback still has to wait. It goes in the promise list.', rows: [{ label: 'Promises', cells: ['C'], on: [0] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A'] }] },
  { text: 'run() is called. An async function runs like normal code until its first await, so D prints now.', rows: [{ label: 'Promises', cells: ['C'] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A', 'D'], on: [1] }] },
  { text: 'await pauses the function. The rest of it, which prints E, joins the back of the promise list.', rows: [{ label: 'Promises', cells: ['C', 'E'], on: [1] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A', 'D'] }] },
  { text: 'We are back outside the function. The last line prints F, and the normal code is finished.', rows: [{ label: 'Promises', cells: ['C', 'E'] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A', 'D', 'F'], on: [2] }] },
  { text: 'Now the promise list runs from the front. C prints.', rows: [{ label: 'Promises', cells: ['E'] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A', 'D', 'F', 'C'], on: [3] }] },
  { text: 'E prints, and the promise list is empty.', rows: [{ label: 'Promises', cells: [] }, { label: 'Timers', cells: ['B'] }, { label: 'Printed', cells: ['A', 'D', 'F', 'C', 'E'], on: [4] }] },
  { text: 'Only now does the timer get a turn. B prints last.', rows: [{ label: 'Promises', cells: [] }, { label: 'Timers', cells: [] }, { label: 'Printed', cells: ['A', 'D', 'F', 'C', 'E', 'B'], on: [5] }] },
]} />

### A local variable with the same name

```javascript
var city = 'Austin';

function show() {
  console.log(city);
  var city = 'Denver';
}
show();
```

It prints `undefined`. The `var city` inside the function is hoisted, so the function has its own `city` from the start, and it has no value yet on the line that logs it. Change the inner `var` to `let` and you get a `ReferenceError` instead.

### Two counters from one function

```javascript
function makeCounter() {
  let count = 0;
  return () => ++count;
}

const first = makeCounter();
const second = makeCounter();
first();
first();
console.log(first(), second());
```

It prints `3 1`. Each call to `makeCounter` creates a new `count`, and each returned function keeps its own.

### A method saved in a variable

```javascript
'use strict';

const user = {
  name: 'Jeni',
  getName() {
    return this?.name;
  },
};

const getName = user.getName;
console.log(user.getName(), getName());
```

It prints `Jeni undefined`. The first call has `user` before the dot, so `this` is `user`. The second call has nothing before it, so `this` is `undefined`. Without the `?.` it would throw a `TypeError`.

### Objects used as keys

```javascript
const scores = {};
const jeni = { id: 1 };
const bob = { id: 2 };

scores[jeni] = 10;
scores[bob] = 20;
console.log(scores[jeni]);
```

It prints `20`. An object's keys can't be objects, so both are turned into the string `'[object Object]'` and the second score replaces the first. A `Map` would keep them apart.

### Sorting numbers

```javascript
console.log([10, 9, 1].sort());
```

It prints `[ 1, 10, 9 ]`. Without a compare function, `sort` turns the items into strings, and `'10'` comes before `'9'`. Use `sort((a, b) => a - b)` for numbers.

### map with parseInt

```javascript
console.log(['1', '2', '3'].map(parseInt));
```

It prints `[ 1, NaN, NaN ]`. `map` passes the item and its index, and `parseInt` reads the second argument as the number base. So the calls are `parseInt('1', 0)`, `parseInt('2', 1)`, and `parseInt('3', 2)`. Base 0 is treated as the default, base 1 doesn't exist, and 3 isn't a digit in base 2. Use `map(Number)`.

### Adding decimals

```javascript
console.log(0.1 + 0.2 === 0.3);
```

It prints `false`. The sum is `0.30000000000000004`, because 0.1 and 0.2 can't be stored exactly in binary. Work in whole cents for money, or check that the difference is tiny.

### return with finally

```javascript
function save() {
  try {
    return 'saved';
  } finally {
    console.log('cleanup');
  }
}
console.log(save());
```

It prints `cleanup`, then `saved`. The `finally` block always runs before the function hands back its result.

The [JavaScript output quiz](/tools/javascript-output-questions) has twelve snippets to try, with the reason for each answer.

## JavaScript coding questions

These ask you to write something small that you'd normally import. Most of them test closures, `this`, or promises, so the short questions above are what you need to solve them.

<table>
<thead><tr><th>You're asked to write</th><th>What it tests</th><th>Practice</th></tr></thead>
<tbody>
<tr><td>Debounce</td><td>Closures, timers, passing on <code>this</code></td><td><a href="/course/debounce">Debounce</a></td></tr>
<tr><td>Throttle</td><td>Closures, timers, keeping the last call</td><td><a href="/course/throttle">Throttle</a></td></tr>
<tr><td><code>map</code>, <code>filter</code>, <code>reduce</code></td><td>Callbacks, prototypes, edge cases</td><td><a href="/course/array-methods">Array methods</a></td></tr>
<tr><td>An event emitter</td><td>Storing callbacks, cleaning up</td><td><a href="/course/pub-sub-and-event-driven-programming">Pub-Sub</a></td></tr>
<tr><td>A promise</td><td>State, chaining, microtasks</td><td><a href="/course/build-a-javascript-promise">Build a promise</a></td></tr>
<tr><td><code>Promise.all</code></td><td>Order of results, rejection</td><td><a href="/guides/implement-promise-all">Promise.all</a></td></tr>
<tr><td>Retry with a delay</td><td><code>async</code>/<code>await</code>, errors</td><td><a href="/guides/javascript-exponential-backoff">Retry with backoff</a></td></tr>
<tr><td>Run tasks a few at a time</td><td>Promises as signals</td><td><a href="/guides/javascript-concurrency-limit">Concurrency limit</a></td></tr>
<tr><td>Flatten a nested array</td><td>Recursion</td><td><a href="/guides/javascript-flatten-arrays">Flatten an array</a></td></tr>
<tr><td>Deep clone</td><td>Recursion, types, references</td><td><a href="/guides/javascript-deep-clone">Deep clone</a></td></tr>
<tr><td>Memoize</td><td>Closures, <code>Map</code> keys</td><td><a href="/guides/javascript-memoization">Memoize</a></td></tr>
<tr><td>Curry</td><td>Closures, a function's <code>length</code></td><td><a href="/guides/javascript-currying">Currying</a></td></tr>
<tr><td>A fix for broken code</td><td><code>this</code>, <code>var</code> in a loop</td><td><a href="/course/fix-this">Fix this</a></td></tr>
</tbody>
</table>

## Questions by experience level

There's no official list for each level. The topics are mostly the same, and the follow-up questions go further.

- **Freshers and juniors:** types, `==` and `===`, truthy and falsy, `var`, `let`, and `const`, hoisting, arrow functions, `map` and `filter`, and handling a click. Be ready to write a short function, such as one that removes duplicates.
- **Around 3 to 5 years:** closures, `this`, prototypes, the event loop, promise errors, and event delegation. Be ready to write debounce, `Promise.all`, or an event emitter.
- **Senior, 5 to 10 years or more:** all of that, plus memory leaks, slow pages, where to render (CSR, SSR, or SSG), where to keep a login token, and how you'd cancel or retry requests. Expect to be asked why you'd choose one over the other.

## How to answer a JavaScript question

Say what it is in one sentence, show the smallest example, then say where you'd use it or what goes wrong. For "What is a closure?" that could sound like this:

> A closure is a function that remembers the variables around it, even after the outer function has finished. If `makeCounter` has a `count` variable and returns a function that adds one to it, that returned function can keep changing `count`, and nothing else can touch it. Debounce uses a closure to remember its timer between calls. A bug to watch for is a `var` loop, where every callback shares the same variable.

It takes about half a minute to say, and it gives the interviewer something to ask about next.

## Common mistakes

These answers sound right, and an interviewer will follow up on them.

- **"`let` and `const` aren't hoisted."** They are, but you can't use them before the line that declares them. That's why the error says "before initialization".
- **"Objects are passed by reference."** The reference is copied. A function can change your object, but it can't make your variable point to another one.
- **"`const` means it can't change."** The variable can't be reassigned. The object or array inside it can still change.
- **"`setTimeout(fn, 0)` runs right away."** It runs after the current code and after every waiting promise callback.
- **"`async` makes a function run in the background."** It runs on the same thread as everything else until it reaches an `await`. A slow loop inside it still freezes the page.
- **"An arrow function is just a shorter function."** It also has no `this` or `arguments` of its own, and you can't call it with `new`.

## Questions people ask

### Which JavaScript questions come up the most?

The same ones keep appearing on published question lists: `==` and `===`; `var`, `let`, and `const`; hoisting; closures; `this`; the event loop; promises; prototypes; and event delegation. Get comfortable with those nine before you spend time on anything rare.

### How do I prepare for a JavaScript interview?

Answer the short questions out loud until you can explain each one with an example. Then write debounce, `map`, and an event emitter from an empty file. If the job also has an algorithm round, practice that in JavaScript too, so you're used to `Map`, `Set`, and sorting numbers. [What to study for a JavaScript interview](/course/why-does-javascript-get-its-own-topic) puts it in order.

### Do JavaScript interviews include data structures and algorithms?

Many do, often in a separate round. Arrays, strings, hash maps, and trees are a good place to start, since a web page is itself a tree. The [JavaScript preparation guide](/interview-prep/javascript) covers the parts of the language you need for them.

### Do I need TypeScript for a JavaScript interview?

Only if the job asks for it. TypeScript's types are removed before the code runs, so every answer here is still true in a TypeScript project.

## What to practice next

1. [Fix this](/course/fix-this): two short bugs, one with `this` and one with a closure.
2. [Array methods](/course/array-methods): use them, then write your own.
3. [Debounce](/course/debounce) and [throttle](/course/throttle): closures and timers together.
4. [Pub-Sub](/course/pub-sub-and-event-driven-programming): an event emitter in about 20 lines.
5. [Build a promise](/course/build-a-javascript-promise): the hardest of the group, and the best way to understand `then`.
6. [JavaScript output quiz](/tools/javascript-output-questions): a quick check before the interview.
