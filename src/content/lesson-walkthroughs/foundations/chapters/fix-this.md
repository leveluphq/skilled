## How `this` gets its value

Look at the call, not at the function. The same function can have a different `this` every time you call it.

<table>
<thead><tr><th>How you call it</th><th>What <code>this</code> is</th></tr></thead>
<tbody>
<tr><td><code>new User('Jeni')</code></td><td>The new object</td></tr>
<tr><td><code>getName.call(user)</code>, <code>apply</code>, or a function made with <code>bind(user)</code></td><td>The object you pass in, <code>user</code></td></tr>
<tr><td><code>user.getName()</code></td><td>The object before the dot, <code>user</code></td></tr>
<tr><td><code>getName()</code></td><td><code>undefined</code> in strict mode, or the global object otherwise</td></tr>
<tr><td>An arrow function, however you call it</td><td>The <code>this</code> of the code around it</td></tr>
</tbody>
</table>

An arrow function ignores all the other rows. For everything else, when two rows apply, the higher one wins. A function made with `bind(user)` still gets `user` when you call it as `meeting.getName()`.

Code inside a `class` or an ES module is always in strict mode, so there a lost `this` is `undefined`. That's where the error `Cannot read properties of undefined (reading 'name')` comes from.

Here is one function called five ways:

```javascript
'use strict';

function getName() {
  return this?.name;
}

const jeni = { name: 'Jeni', getName };
const bob = { name: 'Bob' };
const boundToBob = getName.bind(bob);

console.log(jeni.getName()); // Jeni
console.log(getName()); // undefined
console.log(getName.call(bob)); // Bob
console.log(boundToBob()); // Bob
console.log({ name: 'Dan', getName: boundToBob }.getName()); // Bob
```

<Steps title="Following this from call to call" frames={[
  { text: 'user.getName() has user before the dot. So this is user, and the call returns Jeni.', rows: [{ label: 'Call', cells: ['user', '.', 'getName()'], on: [0] }], values: { this: 'user' } },
  { text: 'const getName = user.getName copies the function into a variable. There are no parentheses, so nothing is called and there is no this yet.', rows: [{ label: 'Copy', cells: ['getName', '=', 'user.getName'] }], values: { this: 'not decided' } },
  { text: 'getName() has nothing before it. The function doesn\'t remember that it came from user, so this is undefined in strict mode.', rows: [{ label: 'Call', cells: ['getName()'] }], values: { this: 'undefined' } },
  { text: 'This is the bug in the Meeting class. The same function is saved on meeting and called as meeting.getPresenterName(). Now meeting is before the dot, and a meeting has no name.', rows: [{ label: 'Call', cells: ['meeting', '.', 'getPresenterName()'], on: [0] }], values: { this: 'meeting' } },
  { text: 'getName.call(user) runs the function right away and sets this to the object you pass, so it returns Jeni.', rows: [{ label: 'Call', cells: ['getName', '.call(', 'user', ')'], on: [2] }], values: { this: 'user' } },
  { text: 'getName.bind(user) doesn\'t run the function. It returns a new one whose this is always user.', rows: [{ label: 'Create', cells: ['getName', '.bind(', 'user', ')'], on: [2] }], values: { 'this, later': 'user' } },
  { text: 'Save that new function on meeting and call it. meeting is before the dot, but bind wins, so this is user and the call returns Jeni. That is the fix.', rows: [{ label: 'Call', cells: ['meeting', '.', 'getPresenterName()'], off: [0] }], values: { this: 'user' } },
]} />

## Where `this` gets lost

It happens whenever you hand over a method without calling it. Whoever calls it later doesn't have your object before the dot.

```javascript
class Greeter {
  constructor(name) {
    this.name = name;
  }

  greet() {
    console.log(`Hi, ${this.name}`);
  }
}

const greeter = new Greeter('Jeni');

// Loses this, because the timer calls greet without greeter
// setTimeout(greeter.greet, 0);

// Fix 1: call the method yourself, inside an arrow function
setTimeout(() => greeter.greet(), 0); // Hi, Jeni

// Fix 2: bind it
setTimeout(greeter.greet.bind(greeter), 0); // Hi, Jeni
```

The same thing happens with `button.addEventListener('click', greeter.greet)`, with `names.forEach(list.add)`, and when you write `const { greet } = greeter`.

A third fix is to write the method as an arrow function in the class: `greet = () => { ... }`. It can never lose `this`. The cost is that every object gets its own copy of the function instead of sharing the one on the prototype.

## `this` in arrow functions

An arrow function has no `this` of its own. It uses the one from the code around it, the same way it would use any other variable.

That makes it a good callback inside a method, and a bad method on an object.

```javascript
const team = {
  title: 'Design',
  members: ['Jeni', 'Bob'],

  // Good: the arrow uses the this of list()
  list() {
    return this.members.map((member) => `${member} (${this.title})`);
  },

  // Bad: the braces of an object don't create a this
  getTitle: () => this?.title,
};

console.log(team.list()); // [ 'Jeni (Design)', 'Bob (Design)' ]
console.log(team.getTitle()); // undefined
```

`call`, `apply`, and `bind` can't change the `this` of an arrow function. They still pass along the arguments.

Before arrow functions, people saved `this` in a variable first, with `const self = this`. You'll still see that in older code, and it works for the same reason.

## `bind` vs. `call` vs. `apply`

<table>
<thead><tr><th>Method</th><th>Runs the function</th><th>How you pass arguments</th><th>Returns</th></tr></thead>
<tbody>
<tr><td><code>call</code></td><td>Right away</td><td>One by one: <code>fn.call(user, 1, 2)</code></td><td>The function's result</td></tr>
<tr><td><code>apply</code></td><td>Right away</td><td>In an array: <code>fn.apply(user, [1, 2])</code></td><td>The function's result</td></tr>
<tr><td><code>bind</code></td><td>Later, when you call what it returns</td><td>One by one, now or later: <code>fn.bind(user, 1)</code></td><td>A new function</td></tr>
</tbody>
</table>

Use `bind` when somebody else will call the function. Use `call` when you want to call it now. Since `fn.call(user, ...args)` does the same job as `apply`, you'll mostly see `apply` in older code.

### Write your own `bind`

This is a common follow-up. `bind` returns a function that remembers three things: the original function, the `this` you chose, and any arguments you gave it early.

```javascript
Function.prototype.myBind = function (thisArg, ...firstArgs) {
  const fn = this;

  return function (...laterArgs) {
    return fn.apply(thisArg, [...firstArgs, ...laterArgs]);
  };
};

function greet(greeting, end) {
  return `${greeting}, ${this.name}${end}`;
}

const greetJeni = greet.myBind({ name: 'Jeni' }, 'Hello');
console.log(greetJeni('!')); // Hello, Jeni!
```

Inside `myBind`, `this` is the function before the dot, which is `greet`. The real `bind` also handles being called with `new`, where the new object replaces the `this` you chose. Say so if you leave it out.

## `this` interview questions

Work out what each one prints before you read the answer.

### A regular function inside a method

```javascript
'use strict';

const cart = {
  owner: 'Jeni',
  items: ['book'],
  describe() {
    return this.items.map(function (item) {
      return `${item} for ${this?.owner}`;
    });
  },
};
console.log(cart.describe());
```

It prints `[ 'book for undefined' ]`. `describe` has the right `this`, but `map` calls the inner function on its own. Make the inner function an arrow and it prints `[ 'book for Jeni' ]`.

### A method borrowed by another object

```javascript
const jeni = {
  name: 'Jeni',
  getName() {
    return this.name;
  },
};
const bob = { name: 'Bob', getName: jeni.getName };
console.log(bob.getName());
```

It prints `Bob`. It doesn't matter that the function was written inside `jeni`. The object before the dot is `bob`.

### `bind` called twice

```javascript
function show() {
  return this.name;
}
const bound = show.bind({ name: 'first' }).bind({ name: 'second' });
console.log(bound());
```

It prints `first`. The second `bind` sets the `this` of the bound function, and a bound function ignores that. Once `this` is bound, only `new` can change it.

## Common mistakes

- **Calling the method when you meant to pass it.** `setTimeout(greeter.greet(), 1000)` runs `greet` right now and gives the timer its result. Leave off the parentheses, or wrap the call in an arrow function.
- **Binding again to remove a listener.** Every `bind` returns a new function, so `removeEventListener('click', this.onClick.bind(this))` removes nothing. Bind once, save the result, and use it both times.
- **Making every method an arrow function.** On an object literal, that breaks `this` instead of fixing it.
- **Blaming `this` for a closure bug.** In the question above, `printSeatNumber` never uses `this`. It prints the wrong number because every callback shares one `var i`. Read [how closures work](/guides/javascript-closures) if that half was the harder one.

## Questions people ask

### Why is `this` undefined in my function?

You called the function without an object before the dot, and the code is in strict mode. Usually a method was passed as a callback. Wrap the call in an arrow function, `() => user.getName()`, or pass `user.getName.bind(user)`.

### What is `this` outside of any function?

In a regular browser script, it's `window`. In an ES module, it's `undefined`. In a CommonJS file in Node, it's `module.exports`. To get the global object anywhere, use `globalThis`.

### What is `this` in an event handler?

With `element.addEventListener('click', function () { ... })`, `this` is the element you attached the listener to, the same as `event.currentTarget`. With an arrow function, it's the `this` of the code around it. Using `event.currentTarget` works in both.

### Do I still need to know `this` for React?

Function components with hooks don't use `this`. Class components do, and losing `this` in an event handler is the classic bug there. It also comes up in any code that uses classes, and in interviews.

## What to practice next

1. Fix the `Meeting` class again from memory, and say out loud what `this` is on each call.
2. [Debounce](/course/debounce): the timer calls your function later, so you have to save `this` and pass it on.
3. [Array methods](/course/array-methods): write `map` on `Array.prototype`, where `this` is the array.
4. [Pub-Sub](/course/pub-sub-and-event-driven-programming): a class that calls other people's callbacks.
5. [JavaScript interview questions](/course/javascript-interview-questions): short questions on `this`, closures, and more.
