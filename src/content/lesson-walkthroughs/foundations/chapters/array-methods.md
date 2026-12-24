## Implement map, filter, and reduce

"Write your own `map`" is one of the most common JavaScript coding questions. You'll also see it called a polyfill. All three have the same shape: a `for` loop that calls your callback on each item. What changes is what you do with the result.

Start with a plain function, where that's easy to see.

```javascript
function map(array, callback) {
  const result = [];
  for (let i = 0; i < array.length; i++) {
    result.push(callback(array[i], i, array));
  }
  return result;
}

console.log(map([1, 2, 3], (num) => num * 2)); // [ 2, 4, 6 ]
```

The interviewer will usually ask for a method you can call on any array, such as `[1, 2, 3].myMap(...)`. To do that, put the function on `Array.prototype`. The array is no longer a parameter. It's `this`, because it's the object before the dot.

### map polyfill

```javascript
Array.prototype.myMap = function (callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(`${callback} is not a function`);
  }

  const length = this.length;
  const result = new Array(length);

  for (let i = 0; i < length; i++) {
    if (i in this) {
      result[i] = callback.call(thisArg, this[i], i, this);
    }
  }
  return result;
};

console.log([1, 2, 3].myMap((num) => num * 2)); // [ 2, 4, 6 ]
```

Four details separate this from the plain version, and they're what the follow-up questions are about:

- The callback gets three arguments: the item, its index, and the whole array.
- `thisArg` is an optional second argument. `callback.call` uses it as `this` inside the callback.
- `length` is saved before the loop, so items that the callback adds to the array aren't visited.
- `i in this` skips holes. In `[1, , 3]` there's no item at index 1, so the callback doesn't run for it.

Use a regular `function` here. An arrow function wouldn't get the array as `this`.

### filter polyfill

Keep the item itself when the callback returns something truthy.

```javascript
Array.prototype.myFilter = function (callback, thisArg) {
  if (typeof callback !== 'function') {
    throw new TypeError(`${callback} is not a function`);
  }

  const length = this.length;
  const result = [];

  for (let i = 0; i < length; i++) {
    if (i in this) {
      const item = this[i];
      if (callback.call(thisArg, item, i, this)) {
        result.push(item);
      }
    }
  }
  return result;
};

console.log([1, 2, 3, 4].myFilter((num) => num % 2 === 0)); // [ 2, 4 ]
```

### reduce polyfill

`reduce` carries one value through the whole array. Whatever your callback returns becomes the value for the next item.

<Steps title="Adding up [4, 1, 3] with reduce" frames={[
  { text: 'We call reduce((total, num) => total + num, 0). The second argument is the starting value, so total begins at 0.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true }], values: { total: 0 } },
  { text: 'The callback runs with total 0 and num 4. It returns 4, and that becomes the new total.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true, on: [0] }], values: { total: '0 + 4 = 4' } },
  { text: 'Next, total is 4 and num is 1. The callback returns 5.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true, on: [1], done: [0] }], values: { total: '4 + 1 = 5' } },
  { text: 'Then total is 5 and num is 3. The callback returns 8.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true, on: [2], done: [0, 1] }], values: { total: '5 + 3 = 8' } },
  { text: 'There are no items left, so reduce returns the last total, 8.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true, done: [0, 1, 2] }], values: { total: 8 } },
  { text: 'Without a starting value, the first item is the starting value and the loop begins at index 1. The answer is still 8, but the callback only runs twice.', rows: [{ label: 'Array', cells: [4, 1, 3], indexes: true, on: [0] }], values: { total: 4, 'next index': 1 } },
]} />

That last step is the part people forget. You have to tell "no starting value" apart from a starting value of `undefined`, so count the arguments instead of checking the value.

```javascript
Array.prototype.myReduce = function (callback, ...initial) {
  if (typeof callback !== 'function') {
    throw new TypeError(`${callback} is not a function`);
  }

  const length = this.length;
  let i = 0;
  let total;

  if (initial.length > 0) {
    total = initial[0];
  } else {
    // No starting value, so use the first item in the array
    while (i < length && !(i in this)) i++;
    if (i === length) {
      throw new TypeError('Reduce of empty array with no initial value');
    }
    total = this[i];
    i++;
  }

  for (; i < length; i++) {
    if (i in this) {
      total = callback(total, this[i], i, this);
    }
  }
  return total;
};

console.log([4, 1, 3].myReduce((total, num) => total + num, 0)); // 8
console.log([4, 1, 3].myReduce((total, num) => total + num)); // 8
```

### find, some, and every

These three stop as soon as they know the answer, so they `return` from inside the loop.

```javascript
function find(array, callback) {
  for (let i = 0; i < array.length; i++) {
    if (callback(array[i], i, array)) return array[i];
  }
  return undefined;
}

function some(array, callback) {
  for (let i = 0; i < array.length; i++) {
    if (callback(array[i], i, array)) return true;
  }
  return false;
}

function every(array, callback) {
  for (let i = 0; i < array.length; i++) {
    if (!callback(array[i], i, array)) return false;
  }
  return true;
}

const isEven = (num) => num % 2 === 0;
console.log(find([3, 6, 8], isEven)); // 6
console.log(some([3, 6, 8], isEven)); // true
console.log(every([3, 6, 8], isEven)); // false
console.log(some([], isEven), every([], isEven)); // false true
```

On an empty array, `some` is `false` because nothing passed, and `every` is `true` because nothing failed.

## JavaScript array methods cheat sheet

<table>
<thead><tr><th>Method</th><th>What you get back</th><th>Changes the array</th></tr></thead>
<tbody>
<tr><td><code>map(fn)</code></td><td>A new array of the same length, holding each result</td><td>No</td></tr>
<tr><td><code>filter(fn)</code></td><td>A new array of the items that passed</td><td>No</td></tr>
<tr><td><code>reduce(fn, start)</code></td><td>One value</td><td>No</td></tr>
<tr><td><code>forEach(fn)</code></td><td><code>undefined</code></td><td>No</td></tr>
<tr><td><code>find(fn)</code></td><td>The first item that passed, or <code>undefined</code></td><td>No</td></tr>
<tr><td><code>findIndex(fn)</code></td><td>Its index, or <code>-1</code></td><td>No</td></tr>
<tr><td><code>some(fn)</code>, <code>every(fn)</code></td><td><code>true</code> or <code>false</code></td><td>No</td></tr>
<tr><td><code>includes(item)</code></td><td><code>true</code> or <code>false</code></td><td>No</td></tr>
<tr><td><code>indexOf(item)</code></td><td>Its index, or <code>-1</code></td><td>No</td></tr>
<tr><td><code>slice(start, end)</code></td><td>A copy of part of the array, without the item at <code>end</code></td><td>No</td></tr>
<tr><td><code>concat(other)</code></td><td>A new array with both joined</td><td>No</td></tr>
<tr><td><code>flat(depth)</code></td><td>A new array with nested arrays opened up, one level by default</td><td>No</td></tr>
<tr><td><code>join(text)</code></td><td>A string</td><td>No</td></tr>
<tr><td><code>push(item)</code>, <code>unshift(item)</code></td><td>The new length</td><td>Yes, adds to the end or the start</td></tr>
<tr><td><code>pop()</code>, <code>shift()</code></td><td>The removed item</td><td>Yes, removes the last or the first</td></tr>
<tr><td><code>splice(start, count, ...items)</code></td><td>An array of the removed items</td><td>Yes</td></tr>
<tr><td><code>sort(fn)</code>, <code>reverse()</code></td><td>The same array</td><td>Yes</td></tr>
<tr><td><code>toSorted(fn)</code>, <code>toReversed()</code></td><td>A new array</td><td>No</td></tr>
</tbody>
</table>

"Changes the array" is about the method itself. Your callback can still change things. If the items are objects, `map` and `filter` give you the same objects, not copies of them.

`map`, `filter`, and `reduce` each visit every item, so they take O(n) time plus whatever your callback does. Calling `filter` and then `map` is two passes, which is still O(n).

## Common mistakes

- **Forgetting `return`.** `nums.map((num) => { num * 2; })` gives you an array of `undefined`. Once you add braces, you have to write `return`.
- **Calling `reduce` on an empty array with no starting value.** It throws a `TypeError`. Pass a starting value unless you're sure there's at least one item.
- **Using `map` when you don't want the new array.** If you only want something to happen for each item, use `forEach` or `for...of`.
- **Sorting numbers without a compare function.** `[10, 9, 1].sort()` gives `[1, 10, 9]`, because items are compared as text. Use `sort((a, b) => a - b)`.
- **Passing an `async` callback to `filter`, `some`, `every`, or `find`.** It returns a promise, and a promise is always truthy, so every item passes the test.
- **Looking for an object with `includes`.** It checks for the very same object. Use `some((user) => user.id === 3)` to compare a field.

## Questions people ask

### What is the difference between map, filter, and reduce?

`map` changes every item and keeps the same number of them. `filter` keeps some of the items and doesn't change them. `reduce` combines them all into one value, such as a total or an object. You could write the other two with `reduce`, but `map` and `filter` tell the reader what you mean.

### Can you break out of forEach or map?

No. `return` only ends the callback for that one item. Use a `for...of` loop with `break`, or `some` or `find`, which stop when your callback returns something truthy.

### Is map faster than a for loop?

Usually not. `map` calls a function for each item, and a plain loop doesn't have to. Both are O(n), and the difference rarely matters, so pick the one that's easier to read. Measure it if you're working in a slow part of your app.

### Should you add your own methods to Array.prototype?

Only in an interview or in a real polyfill that first checks whether the method is missing. If two libraries add a method with the same name, one breaks the other. A custom method also shows up in every `for...in` loop over an array.

### How do you handle holes in an array?

Most people never need to. If you're asked, know that `map`, `filter`, `reduce`, `forEach`, `some`, and `every` skip holes, while `find` and `includes` treat them as `undefined`.

## What to practice next

1. Write `myMap`, `myFilter`, and `myReduce` again from an empty file.
2. Write `map` and `filter` using only `reduce`.
3. [Flatten a nested array](/guides/javascript-flatten-arrays) without using `flat`.
4. [Fix this](/course/fix-this), if using `this` as the array felt strange.
5. [Implement `Promise.all`](/guides/implement-promise-all), the same loop with promises.
6. [Array interview questions](/topics/arrays) for the algorithm side.
