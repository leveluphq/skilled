import { parse } from 'acorn';
import { snippets } from 'components/pages/Resources/tools/eventLoopSnippets';
import { eventLoopSteps, MAX_STEPS } from '../eventLoop/eventLoopSteps';

const steps = (code: string) => eventLoopSteps(code, parse);
const printed = (code: string) =>
  steps(code)
    .pop()!
    .output.map(({ text }) => text);

/** Runs code for real, in this Node process. */
const real = async (code: string) => {
  const output: string[] = [];
  const log = (...values: unknown[]) => {
    output.push(values.join(' '));
  };
  // eslint-disable-next-line no-new-func
  new Function('console', code)({ log });
  await new Promise((resolve) => setTimeout(resolve, 300));
  return output;
};

// Checked in Chromium, because Node has no page and stops at an error nobody catches.
const needsBrowser = ['missing-await', 'animation-frame', 'click', 'click-from-code'];

describe('the snippets', () => {
  it.each(snippets.map((snippet) => [snippet.id, snippet] as const))('%s', async (id, snippet) => {
    expect(printed(snippet.code)).toEqual(snippet.prints);
    if (!needsBrowser.includes(id)) expect(await real(snippet.code)).toEqual(snippet.prints);
  });
});

// Each of these prints something else when one promise job is missing or out of order.
const programs = [
  `async function f() { return Promise.resolve('f'); }
   f().then(console.log);
   let p = Promise.resolve();
   for (let i = 0; i < 6; i++) p = p.then(() => console.log(i));`,
  `Promise.reject(new Error('a')).then(() => console.log('no')).catch((e) => { console.log(e.message); return 'b'; })
     .finally(() => console.log('c')).then((v) => console.log(v));
   let p = Promise.resolve();
   for (let i = 0; i < 9; i++) p = p.then(() => console.log(i));`,
  `Promise.resolve().finally(() => Promise.reject(new Error('from finally'))).catch((e) => console.log(e.message));
   Promise.resolve('kept').finally(() => 'ignored').then((v) => console.log(v));
   let p = Promise.resolve();
   for (let i = 0; i < 6; i++) p = p.then(() => console.log(i));`,
  `const wait = (ms, v) => new Promise((resolve) => setTimeout(resolve, ms, v));
   Promise.all([1, Promise.resolve(2), wait(30, 3)]).then((v) => console.log(v.join()));
   Promise.race([wait(60, 'slow'), wait(10, 'fast')]).then((v) => console.log(v));
   Promise.allSettled([Promise.reject(new Error('x')), 1]).then((r) => console.log(r[0].status, r[1].value));
   Promise.any([Promise.reject(1), Promise.resolve(2)]).then((v) => console.log(v));
   Promise.any([]).catch((e) => console.log(e.name, e.message));`,
  `async function load() {
     try { await Promise.reject(new Error('bad')); console.log('no'); }
     catch (e) { console.log('caught', e.message); }
     finally { console.log('finally'); }
     return 7;
   }
   load().then((v) => console.log(v));
   console.log('sync');`,
  `[1, 2].forEach(async (n) => { console.log('in', n); await null; console.log('out', n); });
   (async () => { for (const n of [1, 2, 3]) { await n; console.log(n); } })();`,
  `const id = setInterval(() => { n++; console.log('tick', n); if (n === 3) clearInterval(id); }, 20);
   let n = 0;
   clearTimeout(setTimeout(() => console.log('never'), 20));`,
  `new Promise((resolve, reject) => { resolve(1); reject(2); throw new Error('ignored'); }).then((v) => console.log(v));
   new Promise(() => { throw new TypeError('early'); }).catch((e) => console.log(e.name));
   let same; const loop = new Promise((r) => { same = r; }); same(loop); loop.catch((e) => console.log(e.message));`,
  `const [a, { b = 2, c: [d] }, ...rest] = [1, { c: [3] }, 4, 5];
   console.log(a, b, d, rest.join());
   try { late; } catch (e) { console.log(e.name, e.message); }
   let late = 1; const fixed = 1;
   try { fixed = 2; } catch (e) { console.log(e.message); }
   console.log(typeof nothing, typeof null, 1 + '2', 0 || 'e', null ?? 'f', 7 % 4, \`\${a}!\`);
   const list = [1, 2, 3]; list[0] += 5; list[1]++; console.log(list.map((x) => x * 2).filter((x) => x > 6).join('-'));`,
];

it.each(programs)('matches Node: %s', async (code) => {
  expect(printed(code)).toEqual(await real(code));
});

it('always empties the microtask queue before the next task', () => {
  for (const { code } of snippets) {
    const all = steps(code);
    all.forEach((step, i) => {
      if (/^Take one task/.test(step.text)) expect(all[i - 1].microtasks).toEqual([]);
    });
  }
});

it('prints errors that nobody catches and carries on', () => {
  expect(printed(`setTimeout(() => console.log('later'), 0); missing();`)).toEqual([
    'Uncaught ReferenceError: missing is not defined',
    'later',
  ]);
  expect(printed(`null.name;`)[0]).toBe(
    "Uncaught TypeError: Cannot read properties of null (reading 'name')",
  );
});

it('stops code that never ends', () => {
  const endless = steps('function again() { queueMicrotask(again); } again();');
  expect(endless).toHaveLength(MAX_STEPS + 1);
  expect(endless.pop()!.text).toMatch(/keeps going/);
  expect(steps('while (true) {}').pop()!.text).toMatch(/never lets go/);
});

it.each([
  ['class A {}', "Line 1: this tool can't run classes."],
  ["\nfetch('/user');", 'Line 2: fetch needs a real server.'],
  ['process.nextTick(() => {});', 'Line 1: process only exists in Node.js'],
  ['const map = new Map();', "Line 1: this tool can't run code that uses Map."],
  ['[3, 1].sort();', "Line 1: this tool can't run .sort on this array."],
  ['await 1;', 'Line 1: await outside a function'],
  ['let a = ;', 'Line 1: unexpected token.'],
  ["import a from './a';", "Line 1: this tool can't load other files"],
  // Nothing gets out to the real page.
  ["[].constructor.constructor('return this')();", "this tool can't run .constructor"],
  ['({}).constructor;', "this tool can't run .constructor"],
])('refuses %s', (code, message) => {
  expect(() => steps(code)).toThrow(message);
});
