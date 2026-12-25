## Pub-sub vs. observer vs. event emitter

<table>
<thead><tr><th>Pattern</th><th>Who knows about whom</th><th>Example</th></tr></thead>
<tbody>
<tr><td>Observer</td><td>An object keeps a list of its own observers and calls them when it changes</td><td>A Redux store and its <code>subscribe</code> method</td></tr>
<tr><td>Event emitter</td><td>The same, but one object can have many named events</td><td>A Node.js stream with <code>data</code> and <code>end</code></td></tr>
<tr><td>Pub-sub</td><td>Publishers and subscribers only know the channel in the middle, not each other</td><td>One event bus shared by a whole app</td></tr>
</tbody>
</table>

The code is nearly the same for all three, and people mix up the names. What changes is where the list of callbacks lives.

## Event emitter in JavaScript

An event emitter is the same idea with the names Node.js uses: `on` to subscribe, `off` to unsubscribe, and `emit` to publish. Interviewers often ask for this version, usually with `once` added.

```javascript
class EventEmitter {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, callback) {
    const callbacks = this.listeners.get(eventName) ?? [];
    this.listeners.set(eventName, [...callbacks, callback]);
    return () => this.off(eventName, callback);
  }

  off(eventName, callback) {
    const callbacks = this.listeners.get(eventName) ?? [];
    this.listeners.set(
      eventName,
      callbacks.filter((cb) => cb !== callback),
    );
  }

  once(eventName, callback) {
    let hasRun = false;
    const remove = this.on(eventName, (...args) => {
      if (hasRun) return;
      hasRun = true;
      remove();
      callback(...args);
    });
    return remove;
  }

  emit(eventName, ...args) {
    const callbacks = this.listeners.get(eventName) ?? [];
    callbacks.forEach((callback) => callback(...args));
    return callbacks.length > 0;
  }
}

const cart = new EventEmitter();

const stop = cart.on('add', (item, price) => console.log(`${item}: $${price}`));
cart.once('add', () => console.log('First item!'));

cart.emit('add', 'Book', 12);
// Book: $12
// First item!

cart.emit('add', 'Pen', 3);
// Pen: $3

stop();
console.log(cart.emit('add', 'Mug', 9)); // false (nobody is listening)
```

It does four things that the first `PubSub` class doesn't:

- **`on` returns a function that unsubscribes.** You don't have to keep the event name and the callback around to clean up later.
- **`once` wraps your callback** in a function that removes itself before it calls you. To cancel it early, call the function that `once` returned.
- **`emit` passes along any number of arguments**, not only one.
- **It uses a `Map`** instead of an object, so an event can have any name, even one like `toString` that every object already has.

## Unsubscribing while an event is running

This is a good follow-up question, because the bug is easy to write. A callback removes itself while the emitter is still looping over the callbacks. If the array changes during the loop, somebody gets skipped.

<Steps title="Why changing the array during the loop skips a callback" frames={[
  { text: 'Three callbacks are waiting for the same event. The first one removes itself when it runs, using splice on the array we are looping over.', rows: [{ label: 'Array', cells: ['one', 'two', 'three'], indexes: true }], values: { 'has run': 'none' } },
  { text: 'The loop starts at index 0 and calls one.', rows: [{ label: 'Array', cells: ['one', 'two', 'three'], indexes: true, on: [0] }], values: { 'has run': 'one' } },
  { text: 'one removes itself, so the others move over. Now two is at index 0, which the loop has already passed.', rows: [{ label: 'Array', cells: ['two', 'three'], indexes: true, on: [0] }], values: { 'has run': 'one' } },
  { text: 'The loop goes on to index 1 and calls three. Nobody called two.', rows: [{ label: 'Array', cells: ['two', 'three'], indexes: true, on: [1] }], values: { 'has run': 'one, three' } },
  { text: 'The fix is to never change that array. filter makes a new one for next time, and the loop keeps going over the old one. All three run.', rows: [{ label: 'Loop', cells: ['one', 'two', 'three'], indexes: true, done: [0, 1, 2] }, { label: 'Next time', cells: ['two', 'three'], indexes: true }], values: { 'has run': 'one, two, three' } },
]} />

Both `PubSub` and `EventEmitter` are safe, because `unsubscribe` and `off` use `filter` instead of `splice`. If you do want to use `splice`, copy the array before you loop: `[...callbacks].forEach(...)`.

Two more follow-ups have the same answer. A callback added during an `emit` waits for the next one. A callback that gets removed during an `emit` might still run one last time.

`once` needs a little more care. If a callback emits the same event again, the inner `emit` can use up the `once` callback while the outer loop still has it in its list. The `hasRun` variable makes sure it only runs one time.

## Events that are already built in

In an application, you often don't have to write your own.

**In the browser**, `EventTarget` is the class behind `addEventListener`, and you can make one yourself. It works in Node too.

```javascript
const target = new EventTarget();

target.addEventListener('saved', (event) => console.log(event.detail.id));
target.dispatchEvent(new CustomEvent('saved', { detail: { id: 7 } })); // 7
```

**In Node.js**, use `EventEmitter` from `node:events`. It behaves like the one above, with a few differences worth knowing:

- An event named `'error'` is special. If nobody is listening for it, `emit` throws the error.
- If you add the same callback twice, `off` removes one of them. Ours removes both.
- It prints a warning when one event has more than 10 listeners, since that's often a leak.

## Cleaning up

An emitter holds on to every callback you give it, and each callback holds on to the variables it uses. If a popup subscribes when it opens and never unsubscribes, the closed popup stays in memory and its callback keeps running. Open it five times and the callback runs five times for each event.

Unsubscribe in the same place you subscribed. In React, return the function from the effect:

```jsx
useEffect(() => {
  return cart.on('add', () => setCount((count) => count + 1));
}, []);
```

React calls the returned function when the component goes away.

## Common mistakes

- **Unsubscribing with a new function.** `off('add', () => save())` removes nothing, because that arrow function was only just created. Pass the same function you subscribed with, or use the one `on` returned.
- **Subscribing with a method and losing `this`.** `cart.on('add', view.update)` calls `update` without `view`. Pass `(item) => view.update(item)` instead. [Fix this](/course/fix-this) explains why.
- **Expecting `emit` to wait.** Callbacks run one after another, right away, before `emit` returns. If a callback is `async`, `emit` doesn't wait for it or catch its errors.
- **Forgetting that an error stops the rest.** If the first callback throws, the ones after it don't run, and the error comes out of `emit`. If they shouldn't affect each other, put a `try`/`catch` around each call.
- **Using events for everything.** When one function needs an answer from another, call it. Events make it harder to see what runs next.

## Questions people ask

### How do you emit a custom event in JavaScript?

In the browser, call `element.dispatchEvent(new CustomEvent('saved', { detail: data }))` and listen with `element.addEventListener('saved', ...)`. The data is on `event.detail`. Add `bubbles: true` if a parent element should hear it.

### What is the difference between a pub-sub and a message queue?

A pub-sub sends each message to every subscriber. A basic queue gives each message to one worker, and keeps the message until a worker takes it.

### Is Redis pub/sub the same thing?

It's the same pattern between programs instead of inside one. Redis passes a message to everyone who is connected at that moment and doesn't save it, so a subscriber that's offline misses it.

### What is the time complexity?

With n callbacks on an event, `emit` is O(n) plus the time the callbacks take. In the emitter above, `on` and `off` are O(n) too, because they build a new array. That's fine when events fire more often than people subscribe.

## What to practice next

1. Write the emitter from an empty file with `on`, `off`, and `emit`. Then add `once`.
2. Add a `clear(eventName)` method that removes every callback for one event.
3. [Event delegation](/guides/javascript-event-delegation): how events travel through the page.
4. [Build a promise](/course/build-a-javascript-promise): it stores callbacks too, but calls each one only once.
5. [Debounce](/course/debounce): for a callback that's called too often.
