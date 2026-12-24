import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const guides = [
  'debounce-vs-throttle',
  'implement-promise-all',
  'javascript-event-loop',
  'javascript-queue',
  'javascript-closures',
  'javascript-exponential-backoff',
  'javascript-concurrency-limit',
];
const read = (slug: string) =>
  fs.readFileSync(path.join(process.cwd(), 'src/content/resources/guides', `${slug}.mdx`), 'utf8');

/** The functions, classes and simple constants a page has defined so far, which later examples use. */
const definitions = (code: string, seen: Set<string>) => {
  const file = ts.createSourceFile('example.js', code, ts.ScriptTarget.Latest, true);
  return file.statements
    .filter((node) => {
      const declared = ts.isVariableStatement(node) ? node.declarationList.declarations[0] : null;
      const name = declared
        ? declared.name.getText(file)
        : ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)
          ? node.name?.text
          : undefined;
      const value = declared?.initializer;
      if (!name || seen.has(name)) return false;
      if (value && !ts.isArrowFunction(value) && !ts.isNewExpression(value)) return false;
      seen.add(name);
      return true;
    })
    .map((node) => node.getText(file))
    .join('\n');
};

const defined: Record<string, string> = {};
const examples = guides.flatMap((slug) => {
  const seen = new Set<string>();
  defined[slug] = '';
  return [
    ...read(slug).matchAll(
      /```javascript\n([\s\S]*?)```(?:\n\nOutput:\n\n```text\n([\s\S]*?)```)?/g,
    ),
  ].map(([, code, output], index) => {
    const before = defined[slug];
    defined[slug] += `\n${definitions(code, seen)}`;
    return { name: `${slug} example ${index + 1}`, before, code, output };
  });
});

// Some examples print rounded times, which a very busy machine can push over the edge.
jest.retryTimes(2);

it.each(examples.filter((example) => example.output !== undefined))(
  'prints what the page says: $name',
  ({ before, code, output }) => {
    const run = spawnSync(process.execPath, ['-e', `${before}\n{\n${code}\n}`], {
      encoding: 'utf8',
      timeout: 20000,
    });
    expect(run.stderr).toBe('');
    expect(run.stdout.trim()).toBe(output.trim());
  },
);

/** Defines everything a page's examples define, and returns the parts asked for. */
const load = (slug: string, names: string) =>
  new Function(`${defined[slug]}\nreturn { ${names} };`)();
const later = (ms: number, value: unknown) => new Promise((yes) => setTimeout(yes, ms, value));
const failing = (ms: number, reason: unknown) => new Promise((_, no) => setTimeout(no, ms, reason));

it('settles like the built-in promise methods', async () => {
  const page = load(
    'implement-promise-all',
    'promiseAll, promiseAllAwait, promiseAllSettled, promiseRace, promiseAny',
  );
  const inputs: Record<string, () => unknown> = {
    order: () => [later(30, 'a'), later(10, 'b'), later(20, 'c')],
    empty: () => [],
    plain: () => [1, false, undefined],
    set: () => new Set([1, later(5, 2)]),
    hole: () => [, 1],
    rejects: () => [later(30, 'a'), failing(10, 'late'), failing(5, 'early')],
    allReject: () => [failing(10, 'x'), failing(5, 'y')],
    notIterable: () => 42,
    thenable: () => [{ then: (yes: (value: number) => void) => (yes(7), yes(8)) }],
  };
  const outcome = async (start: () => Promise<unknown>) => {
    try {
      return { value: await Promise.race([start(), later(80, 'still pending')]) };
    } catch (error: any) {
      return { error: error?.name ?? error, errors: error?.errors };
    }
  };
  for (const [mine, native] of [
    ['promiseAll', 'all'],
    ['promiseAllAwait', 'all'],
    ['promiseAllSettled', 'allSettled'],
    ['promiseRace', 'race'],
    ['promiseAny', 'any'],
  ])
    for (const input of Object.values(inputs))
      expect(await outcome(() => page[mine](input()))).toEqual(
        await outcome(() => (Promise as any)[native](input())),
      );
});

it('matches an array through random queue histories and drops its used part', () => {
  const { Queue, LinkedQueue } = load('javascript-queue', 'Queue, LinkedQueue');
  let state = 7;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (const Type of [Queue, LinkedQueue])
    for (let trial = 0; trial < 50; trial += 1) {
      const queue = new Type();
      const expected: unknown[] = [];
      for (let step = 0; step < 300; step += 1) {
        if (random() < 0.55) {
          const value = random() < 0.1 ? undefined : step;
          queue.enqueue(value);
          expected.push(value);
        } else expect(queue.dequeue()).toBe(expected.shift());
        expect(queue.size).toBe(expected.length);
        if (queue.items?.length) expect(queue.front * 2).toBeLessThan(queue.items.length);
      }
    }
});

it('never runs more tasks than the limit, keeps their order, and stops after a failure', async () => {
  const { mapLimit, mapLimitSettled, pLimit } = load(
    'javascript-concurrency-limit',
    'mapLimit, mapLimitSettled, pLimit',
  );
  for (const [count, limit] of [
    [0, 2],
    [1, 3],
    [7, 1],
    [12, 3],
    [5, 99],
  ]) {
    const items = Array.from({ length: count }, (_, index) => index);
    let running = 0;
    let most = 0;
    const task = async (item: number) => {
      most = Math.max(most, ++running);
      await later((item * 7) % 5, null);
      running -= 1;
      return item;
    };
    expect(await mapLimit(items, limit, task)).toEqual(items);
    expect(most).toBe(Math.min(count, limit));
    most = 0;
    const limited = pLimit(limit);
    expect(await Promise.all(items.map((item) => limited(task, item)))).toEqual(items);
    expect(most).toBe(Math.min(count, limit));
  }
  const started: number[] = [];
  const failsAtTwo = async (item: number) => {
    started.push(item);
    await later(item * 5, null);
    if (item === 2) throw 'two';
    return item;
  };
  await expect(mapLimit([1, 2, 3, 4, 5, 6], 2, failsAtTwo)).rejects.toBe('two');
  await later(40, null);
  expect(started).toEqual([1, 2, 3]);
  expect(await mapLimitSettled([1, 2], 2, failsAtTwo)).toEqual([
    { status: 'fulfilled', value: 1 },
    { status: 'rejected', reason: 'two' },
  ]);
  await expect(mapLimit([1], 0, failsAtTwo)).rejects.toThrow(/limit/);
});

it('retries temporary failures only, waits for Retry-After, and stops when aborted', async () => {
  const { fetchWithRetry } = load('javascript-exponential-backoff', 'fetchWithRetry');
  const answer = (status: number, retryAfter?: string) => ({
    status,
    headers: { get: () => retryAfter ?? null },
  });
  const original = global.fetch;
  const fake = jest.fn();
  global.fetch = fake as any;
  const quick = { baseMs: 1 };
  try {
    fake.mockResolvedValueOnce(answer(503)).mockRejectedValueOnce(new TypeError('fetch failed'));
    fake.mockResolvedValueOnce(answer(200));
    expect((await fetchWithRetry('/a', {}, quick)).status).toBe(200);
    expect(fake).toHaveBeenCalledTimes(3);

    fake.mockReset().mockResolvedValueOnce(answer(404));
    expect((await fetchWithRetry('/b', {}, quick)).status).toBe(404);
    expect(fake).toHaveBeenCalledTimes(1);

    fake.mockReset().mockResolvedValue(answer(500));
    await expect(fetchWithRetry('/c', {}, quick)).rejects.toThrow('HTTP 500');
    expect(fake).toHaveBeenCalledTimes(4);

    fake.mockReset().mockResolvedValueOnce(answer(429, '0.2')).mockResolvedValueOnce(answer(200));
    const started = Date.now();
    await fetchWithRetry('/d', {}, quick);
    expect(Date.now() - started).toBeGreaterThanOrEqual(190);

    fake.mockReset().mockResolvedValue(answer(503));
    const controller = new AbortController();
    setTimeout(() => controller.abort('enough'), 20);
    await expect(
      fetchWithRetry('/e', { signal: controller.signal }, { baseMs: 60000, maxMs: 60000 }),
    ).rejects.toBe('enough');
    expect(fake).toHaveBeenCalledTimes(1);
  } finally {
    global.fetch = original;
  }
});
