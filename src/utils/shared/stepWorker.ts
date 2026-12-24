/**
 * The script of the Web Worker that measures a function. It is text because a
 * worker made from a data: address runs apart from this site: pasted code can't
 * read our cookies or storage.
 *
 * It receives { code, names, inputs, args } from countSteps and stepInputs, and
 * sends one message for each measured point, then { done: true }.
 */
export const stepWorker = String.raw`
'use strict';
// The code under test uses the changed built-ins below. This file keeps the originals.
const { apply, getPrototypeOf } = Reflect;
const slice = Array.prototype.slice;
const indexOf = Array.prototype.indexOf;
const now = performance.now.bind(performance);
const originalNext = getPrototypeOf([][Symbol.iterator]()).next;

const MAX_STEPS = 3e6;
const MAX_TIME = 1000;
const tooManySteps = { toString: () => 'Too many steps' };
let steps = 0;
const add = (count) => {
  steps += count;
  if (steps > MAX_STEPS) throw tooManySteps;
};
self.__step = () => add(1);
self.__keys = (object) => {
  let count = 0;
  for (const key in object) count += 1;
  add(count);
  return object;
};

const change = (owner, names, wrap) => {
  for (let i = 0; i < names.length; i += 1) {
    const original = owner[names[i]];
    if (original) Object.defineProperty(owner, names[i], { value: wrap(original, names[i]), writable: true, configurable: true });
  }
};
// One step for each time a built-in calls the function it was given. This needs
// strict mode, where a new arguments[0] leaves the callback itself alone.
const countCalls = (original) => function (callback) {
  if (typeof callback === 'function')
    arguments[0] = function () {
      add(1);
      return apply(callback, this, arguments);
    };
  return apply(original, this, arguments);
};
// One step for each item or letter of the thing it works on.
const countAll = (original) => function () {
  add(this.length || 0);
  return apply(original, this, arguments);
};
// One step for each item or letter of what it returns.
const countResult = (original) => function () {
  const result = apply(original, this, arguments);
  add(result.length || 0);
  return result;
};
// A search takes one step for each item up to the one it finds.
const countSearch = (original, name) => function () {
  const result = apply(original, this, arguments);
  const at = result === true && typeof this !== 'string' ? apply(indexOf, this, arguments) : result;
  add(typeof at === 'number' && at >= 0 ? (name === 'lastIndexOf' ? this.length - at : at + 1) : this.length || 0);
  return result;
};
// Sorting compares items, and it joins the parts that are already in order two at
// a time, moving every item each time. One sorted or reversed run needs no joining.
const countSort = (original) => function (compare) {
  const isText = !this.BYTES_PER_ELEMENT;
  const order = typeof compare === 'function' ? compare : (a, b) => {
    const x = isText ? String(a) : a;
    const y = isText ? String(b) : b;
    return x < y ? -1 : x > y ? 1 : 0;
  };
  let runs = 1;
  for (let i = 1; i < this.length; i += 1)
    if (this[i - 1] !== undefined && this[i] !== undefined && order(this[i - 1], this[i]) > 0) runs += 1;
  if (runs < this.length) add(Math.round(this.length * Math.log2(runs)));
  return apply(original, this, [(a, b) => { add(1); return order(a, b); }]);
};

const lists = [Array.prototype, getPrototypeOf(Int8Array.prototype)];
for (let i = 0; i < 2; i += 1) {
  change(lists[i], ['map', 'forEach', 'filter', 'reduce', 'reduceRight', 'some', 'every', 'find', 'findIndex', 'findLast', 'findLastIndex', 'flatMap'], countCalls);
  change(lists[i], ['reverse', 'join', 'fill', 'shift', 'unshift', 'copyWithin', 'toReversed', 'toSpliced', 'with', 'set'], countAll);
  change(lists[i], ['slice', 'concat', 'flat'], countResult);
  change(lists[i], ['includes', 'indexOf', 'lastIndexOf'], countSearch);
  change(lists[i], ['sort', 'toSorted'], countSort);
}
// Everything after the cut moves over.
change(Array.prototype, ['splice'], (original) => function (start) {
  const from = start < 0 ? this.length + start : start;
  add(Math.max(1, this.length - (from || 0)));
  return apply(original, this, arguments);
});
change(String.prototype, ['slice', 'substring', 'substr', 'repeat', 'padStart', 'padEnd', 'concat'], countResult);
change(String.prototype, ['split', 'toLowerCase', 'toUpperCase', 'trim', 'trimStart', 'trimEnd', 'replace', 'replaceAll', 'match', 'matchAll', 'search', 'normalize'], countAll);
change(String.prototype, ['includes', 'indexOf', 'lastIndexOf'], countSearch);
change(Map.prototype, ['forEach'], countCalls);
change(Set.prototype, ['forEach'], countCalls);
change(Object, ['keys', 'values', 'entries'], countResult);
change(Array, ['from'], countResult);
change(JSON, ['stringify'], countResult);
change(JSON, ['parse'], (original) => function (text) {
  add(String(text).length);
  return apply(original, this, arguments);
});
// for...of, [...items], new Set(items) and Math.max(...items) all ask an iterator for the next item.
const iterators = [[], new Map(), new Set(), ''];
for (let i = 0; i < 4; i += 1)
  change(getPrototypeOf(iterators[i][Symbol.iterator]()), ['next'], (original) => function () {
    add(1);
    return apply(original, this, []);
  });

// The same "random" numbers every time, so that the same code gets the same answer.
let seed;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Math.random = random;

const upTo = (n) => {
  const values = [];
  for (let i = 1; i <= n; i += 1) values[i - 1] = i;
  return values;
};
const makers = {
  shuffled: (n) => {
    const values = upTo(n);
    for (let i = n - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const kept = values[i];
      values[i] = values[j];
      values[j] = kept;
    }
    return values;
  },
  sorted: upTo,
  reversed: (n) => {
    const values = [];
    for (let i = 0; i < n; i += 1) values[i] = n - i;
    return values;
  },
  letters: (n) => {
    let text = '';
    for (let i = 0; i < n; i += 1) text += String.fromCharCode(97 + Math.floor(random() * 26));
    return text;
  },
  repeated: (n) => {
    let text = '';
    for (let i = 0; i < n; i += 1) text += 'a';
    return text;
  },
  // A prime from 13 up, so that a search for factors can't stop early.
  number: (n) => {
    const isPrime = (value) => {
      for (let i = 2; i * i <= value; i += 1) if (value % i === 0) return false;
      return true;
    };
    while (n > 12 && !isPrime(n)) n -= 1;
    return n;
  },
};

const makeFunction = (code, names) => {
  if (!names.length) return new Function('return (' + code.trim().replace(/;$/, '') + '\n)')();
  let list = '';
  for (let i = 0; i < names.length; i += 1) list += 'typeof ' + names[i] + ' === "function" ? ' + names[i] + ' : ';
  return new Function(code + '\nreturn ' + list + 'undefined;')();
};

self.onmessage = ({ data: { code, names, inputs, args } }) => {
  const send = (message) => postMessage(message);
  let run;
  let extras;
  try {
    steps = 0;
    run = makeFunction(code, names);
    if (typeof run !== 'function') throw new Error('We could not find a function in this code.');
    extras = args && new Function('n', 'input', 'return [' + args + '\n]');
  } catch (error) {
    send({ error: String(error) });
    return;
  }
  for (let i = 0; i < inputs.length; i += 1) {
    const { kind, sizes, extra } = inputs[i];
    const start = now();
    let stopped = '';
    let last;
    for (let j = 0; j < sizes.length && !stopped; j += 1) {
      seed = 7;
      steps = 0;
      const input = makers[kind](sizes[j]);
      const n = kind === 'number' ? input : sizes[j];
      // Two sizes can lead to the same prime.
      if (n === last) continue;
      last = n;
      let threw = '';
      try {
        let all = [input];
        if (extras) all = extras(n, input);
        else for (let k = 1; k < run.length; k += 1) all[k] = extra === 'input' ? input : extra;
        steps = 0;
        if (apply(run, undefined, all) instanceof Promise) {
          send({ error: 'This function is async, and we can only count steps that run right away.', n });
          return;
        }
      } catch (error) {
        if (error === tooManySteps) stopped = 'steps';
        // Chrome and Safari say "call stack", and Firefox says "too much recursion".
        else if (error && /call stack|recursion/i.test(error.message)) stopped = 'stack';
        else {
          threw = String(error);
          // A function may end by throwing its own error, but a TypeError is a mistake.
          if (error instanceof TypeError || error instanceof ReferenceError || error instanceof RangeError) {
            send({ error: threw, n });
            return;
          }
        }
      }
      if (!stopped) send({ kind, n, steps, threw });
      if (now() - start > MAX_TIME) stopped = 'time';
    }
    send({ kind, stopped, extraArguments: extras ? 0 : Math.max(0, run.length - 1) });
  }
  send({ done: true });
};
`;
