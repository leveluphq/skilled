## Promise polyfill with then, catch, and finally

The two versions so far leave out the most important part of a promise: every `then` returns a **new** promise. That new promise takes on whatever your callback does.

- Your callback returns a value, so the new promise is fulfilled with it.
- Your callback throws, so the new promise is rejected with the error.
- Your callback returns another promise, so the new one waits for it and copies its result.

Once you have that, chaining works by itself, and `catch` is only `then` with the first argument left out.

<Steps title="Following a value down a chain" frames={[
  { text: 'p1 is a promise that will get the value 2 in a moment. p2 = p1.then(n => n * 10), and p3 = p2.then(n => n + 1). All three exist right away, and all three are pending.', rows: [{ cells: ['p1: pending', 'p2: pending', 'p3: pending'] }] },
  { text: 'p1 isn\'t settled yet, so each then stores its callback on the promise it was called on. p1 holds the first callback, and p2 holds the second.', rows: [{ cells: ['p1: pending', 'p2: pending', 'p3: pending'], on: [0, 1] }, { label: 'Waiting', cells: ['n * 10', 'n + 1'] }] },
  { text: 'resolve(2) is called. p1 is now fulfilled with 2, and it puts its waiting callback in the microtask queue.', rows: [{ cells: ['p1: 2', 'p2: pending', 'p3: pending'], on: [0] }, { label: 'Queue', cells: ['n * 10'] }] },
  { text: 'The callback runs with 2 and returns 20. That fulfills p2, which queues the callback it was holding.', rows: [{ cells: ['p1: 2', 'p2: 20', 'p3: pending'], done: [0], on: [1] }, { label: 'Queue', cells: ['n + 1'] }] },
  { text: 'The second callback runs with 20 and returns 21. That fulfills p3, and the chain is done.', rows: [{ cells: ['p1: 2', 'p2: 20', 'p3: 21'], done: [0, 1], on: [2] }] },
]} />

To see when each callback runs, paste a few promises into the [JavaScript event loop visualizer](/tools/javascript-event-loop-visualizer).

Here's the whole thing.

```javascript
class MyPromise {
  constructor(executor) {
    this.state = 'pending';
    this.value = undefined;
    this.waiting = [];

    const { resolve, reject } = this.createSettlers();
    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error);
    }
  }

  // Makes one resolve/reject pair. Only the first call to either one counts.
  createSettlers() {
    let called = false;
    const once = (fn) => (value) => {
      if (called) return;
      called = true;
      fn(value);
    };
    return {
      resolve: once((value) => this.follow(value)),
      reject: once((reason) => this.settle('rejected', reason)),
    };
  }

  // Resolving with another promise means waiting for that promise.
  follow(value) {
    if (value === this) {
      this.settle('rejected', new TypeError('A promise cannot wait for itself'));
      return;
    }
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
      this.settle('fulfilled', value);
      return;
    }

    const { resolve, reject } = this.createSettlers();
    try {
      const then = value.then;
      if (typeof then === 'function') {
        then.call(value, resolve, reject);
      } else {
        this.settle('fulfilled', value);
      }
    } catch (error) {
      reject(error);
    }
  }

  settle(state, value) {
    this.state = state;
    this.value = value;
    this.waiting.forEach((run) => queueMicrotask(run));
    this.waiting = [];
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      const run = () => {
        const handler = this.state === 'fulfilled' ? onFulfilled : onRejected;
        if (typeof handler !== 'function') {
          // No handler for this outcome, so pass it along the chain
          if (this.state === 'fulfilled') resolve(this.value);
          else reject(this.value);
          return;
        }
        try {
          resolve(handler(this.value));
        } catch (error) {
          reject(error);
        }
      };

      if (this.state === 'pending') {
        this.waiting.push(run);
      } else {
        queueMicrotask(run);
      }
    });
  }

  catch(onRejected) {
    return this.then(undefined, onRejected);
  }

  finally(callback) {
    return this.then(
      (value) => MyPromise.resolve(callback()).then(() => value),
      (reason) =>
        MyPromise.resolve(callback()).then(() => {
          throw reason;
        }),
    );
  }

  static resolve(value) {
    return value instanceof MyPromise ? value : new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((resolve, reject) => reject(reason));
  }
}

new MyPromise((resolve) => setTimeout(() => resolve(2), 100))
  .then((n) => n * 10)
  .then((n) => MyPromise.resolve(n + 1)) // returns a promise, so the chain waits
  .then((n) => {
    throw new Error(`Got ${n}`);
  })
  .catch((error) => error.message)
  .finally(() => console.log('done'))
  .then((message) => console.log(message));
// done
// Got 21
```

This passes all 872 tests in the [Promises/A+ test suite](https://github.com/promises-aplus/promises-tests), which checks that `then` follows the rules that JavaScript's own promises are based on.

### How it works

**`settle`** moves the promise from pending to fulfilled or rejected, saves the value, and queues every callback that was waiting.

**`createSettlers`** makes the `resolve` and `reject` functions that your code receives. They share one `called` variable, so only the first call to either one counts. That's a [closure](/guides/javascript-closures).

**`follow`** handles `resolve(value)`. A plain value fulfills the promise. If the value has a `then` method, it's a promise (or acts like one), so we call its `then` and wait for the answer.

**`then`** makes the new promise. If this one is still pending, it saves the callback for later. If it's already settled, it queues the callback now. Either way, the callback never runs in the middle of your current code.

**`queueMicrotask`** puts a callback in the same queue that real promises use. The simple version uses `setTimeout`, which also waits, but a timer only runs once every waiting promise callback is done. The [event loop guide](/guides/javascript-event-loop) shows the difference.

### What to write first in an interview

You don't need all of it at once. Say what you're leaving out, and build it up in this order:

1. The three states and a value, with `resolve` and `reject` that only work once.
2. `then` with a list of waiting callbacks. Run them later, never right away.
3. `then` returns a new promise, with `try`/`catch` around the callback.
4. `catch`, which is one line.
5. Waiting when a callback returns another promise.
6. `finally`, `MyPromise.resolve`, and `Promise.all` if there's time.

Getting to step 4 shows you understand promises. Step 5 is where most of the tricky cases are.

## Common mistakes

- **Returning `this` from `then`.** It's fine for the simple version, but then two separate `then` calls on one promise end up in the same chain. With real promises, `p.then(a)` and `p.then(b)` both get the value of `p`.
- **Running callbacks immediately when the promise is already settled.** Then the order of your code depends on whether the result happened to be ready. Always queue them.
- **Checking the value to see if it's settled.** `if (this.value)` breaks for `0`, `false`, and `undefined`, which are all fine as results. Check the state.
- **Forgetting an error thrown in the executor.** `new Promise(() => { throw new Error('no'); })` is a rejected promise. It doesn't throw where you create it.
- **Passing a plain value where a function should go.** `then('hello')` is ignored, and the original value moves on to the next `then`.

## Questions people ask

### What are the three states of a promise?

Pending, fulfilled, and rejected. A promise starts as pending and can change once. "Settled" means it's either fulfilled or rejected.

### What is the difference between resolved and fulfilled?

Fulfilled means the promise has its value. Resolved means its outcome is decided, though it might still be waiting for another promise. If you call `resolve(otherPromise)`, your promise is resolved but stays pending until `otherPromise` settles. In everyday talk, people use the two words for the same thing.

### Is a promise asynchronous?

The function you pass to `new Promise(...)` runs right away, before the next line. Only the callbacks you give to `then`, `catch`, and `finally` wait. A promise doesn't move work to another thread.

### How do you implement Promise.all?

Return a new promise, keep an array of results, and count how many have finished. Save each result at the same index as its promise, resolve when the count reaches the total, and reject on the first failure. There's a tested version in [how to implement Promise.all](/guides/implement-promise-all).

### Do you ever need a promise polyfill?

Not for today's browsers, which have all had promises for years. It's an interview question because it shows whether you understand callbacks, closures, and the order code runs in.

## What to practice next

1. Write steps 1 to 4 from an empty file, then check that a `then` added after the promise settles still runs.
2. [Implement `Promise.all`](/guides/implement-promise-all).
3. [Retry a failed request with a delay](/guides/javascript-exponential-backoff).
4. [Limit how many promises run at once](/guides/javascript-concurrency-limit).
5. [Event emitter](/course/pub-sub-and-event-driven-programming): another class that stores callbacks and calls them later.
