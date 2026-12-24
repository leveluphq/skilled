export interface Snippet {
  id: string;
  title: string;
  group: string;
  code: string;
  /** What a real browser prints. The test runs the code to check it. */
  prints: string[];
}

/** The examples in the event loop visualizer. `/tools/...#async-await` opens that one. */
export const snippets: Snippet[] = [
  {
    id: 'timer-vs-promise',
    title: 'setTimeout 0 vs. a promise',
    group: 'Start here',
    code: `console.log('start');

setTimeout(() => {
  console.log('timer');
}, 0);

Promise.resolve().then(() => {
  console.log('promise');
});

console.log('end');`,
    prints: ['start', 'end', 'promise', 'timer'],
  },
  {
    id: 'async-await',
    title: 'async and await order',
    group: 'Start here',
    code: `async function first() {
  console.log('first start');
  await second();
  console.log('first end');
}

async function second() {
  console.log('second');
}

console.log('script start');
setTimeout(() => console.log('timer'), 0);
first();
Promise.resolve()
  .then(() => console.log('promise'));
console.log('script end');`,
    prints: [
      'script start',
      'first start',
      'second',
      'script end',
      'first end',
      'promise',
      'timer',
    ],
  },
  {
    id: 'new-promise',
    title: 'new Promise runs right away',
    group: 'Start here',
    code: `console.log(1);

const promise = new Promise((resolve) => {
  console.log(2);
  resolve();
  console.log(3);
});

promise.then(() => console.log(4));

console.log(5);`,
    prints: ['1', '2', '3', '5', '4'],
  },
  {
    id: 'var-in-a-loop',
    title: 'Timers in a loop: var vs. let',
    group: 'Start here',
    code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var', i), 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let', j), 0);
}`,
    prints: ['var 3', 'var 3', 'var 3', 'let 0', 'let 1', 'let 2'],
  },
  {
    id: 'nested-microtasks',
    title: 'queueMicrotask inside a promise',
    group: 'Microtasks',
    code: `setTimeout(() => console.log('timer'), 0);

Promise.resolve().then(() => {
  console.log('outer');
  queueMicrotask(() => console.log('inner'));
});

queueMicrotask(() => console.log('second'));`,
    prints: ['outer', 'second', 'inner', 'timer'],
  },
  {
    id: 'promise-chains',
    title: 'Two promise chains take turns',
    group: 'Microtasks',
    code: `Promise.resolve()
  .then(() => console.log('A1'))
  .then(() => console.log('A2'))
  .then(() => console.log('A3'));

Promise.resolve()
  .then(() => console.log('B1'))
  .then(() => console.log('B2'));`,
    prints: ['A1', 'B1', 'A2', 'B2', 'A3'],
  },
  {
    id: 'between-timers',
    title: 'A promise between two timers',
    group: 'Microtasks',
    code: `setTimeout(() => {
  console.log('timer 1');
  Promise.resolve()
    .then(() => console.log('promise'));
}, 0);

setTimeout(() => {
  console.log('timer 2');
}, 0);`,
    prints: ['timer 1', 'promise', 'timer 2'],
  },
  {
    id: 'starvation',
    title: 'Microtasks starve a timer',
    group: 'Microtasks',
    code: `let count = 0;

function again() {
  count++;
  console.log('microtask', count);
  if (count < 4) queueMicrotask(again);
}

setTimeout(() => console.log('timer'), 0);
queueMicrotask(again);`,
    prints: ['microtask 1', 'microtask 2', 'microtask 3', 'microtask 4', 'timer'],
  },
  {
    id: 'return-a-promise',
    title: 'Return a promise from then (hard)',
    group: 'Microtasks',
    code: `Promise.resolve()
  .then(() => {
    console.log(0);
    return Promise.resolve(4);
  })
  .then((value) => console.log(value));

Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2))
  .then(() => console.log(3))
  .then(() => console.log(5));`,
    prints: ['0', '1', '2', '3', '4', '5'],
  },
  {
    id: 'promise-error',
    title: 'An error in a promise chain',
    group: 'Errors',
    code: `Promise.resolve()
  .then(() => {
    throw new Error('oops');
  })
  .then(() => console.log('skipped'))
  .catch((error) => console.log(error.message))
  .then(() => console.log('carry on'));

console.log('end');`,
    prints: ['end', 'oops', 'carry on'],
  },
  {
    id: 'missing-await',
    title: 'try...catch without await',
    group: 'Errors',
    code: `async function load() {
  throw new Error('no network');
}

async function start() {
  try {
    load(); // Add await here and run it again.
    console.log('looks fine');
  } catch (error) {
    console.log('caught', error.message);
  }
}

start();`,
    prints: ['looks fine', 'Uncaught (in promise) Error: no network'],
  },
  {
    id: 'slow-loop',
    title: 'A slow loop makes a timer late',
    group: 'Time',
    code: `const start = Date.now();

setTimeout(() => {
  console.log('timer, set for 10 ms');
}, 10);

while (Date.now() - start < 30) {
  // Keep the call stack busy for 30 ms.
}

console.log('loop done');`,
    prints: ['loop done', 'timer, set for 10 ms'],
  },
  {
    id: 'promise-all',
    title: 'await one by one vs. Promise.all',
    group: 'Time',
    code: `function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function oneByOne() {
  await wait(100);
  await wait(100);
  console.log('one by one');
}

async function together() {
  await Promise.all([wait(100), wait(100)]);
  console.log('together');
}

oneByOne();
together();`,
    prints: ['together', 'one by one'],
  },
  {
    id: 'animation-frame',
    title: 'requestAnimationFrame',
    group: 'In the browser',
    code: `requestAnimationFrame(() => {
  console.log('frame callback 1');
  Promise.resolve()
    .then(() => console.log('microtask'));
});

requestAnimationFrame(() => {
  console.log('frame callback 2');
});

Promise.resolve()
  .then(() => console.log('promise'));
console.log('script');`,
    prints: ['script', 'promise', 'frame callback 1', 'microtask', 'frame callback 2'],
  },
  {
    id: 'click',
    title: 'You click a button with two listeners',
    group: 'In the browser',
    code: `const button = document.querySelector('button');

button.addEventListener('click', () => {
  console.log('listener 1');
  queueMicrotask(() => console.log('micro 1'));
});

button.addEventListener('click', () => {
  console.log('listener 2');
  queueMicrotask(() => console.log('micro 2'));
});`,
    prints: ['listener 1', 'micro 1', 'listener 2', 'micro 2'],
  },
  {
    id: 'click-from-code',
    title: 'button.click() from code',
    group: 'In the browser',
    code: `const button = document.querySelector('button');

button.addEventListener('click', () => {
  console.log('listener 1');
  queueMicrotask(() => console.log('micro 1'));
});

button.addEventListener('click', () => {
  console.log('listener 2');
  queueMicrotask(() => console.log('micro 2'));
});

button.click();
console.log('script end');`,
    prints: ['listener 1', 'listener 2', 'script end', 'micro 1', 'micro 2'],
  },
];
