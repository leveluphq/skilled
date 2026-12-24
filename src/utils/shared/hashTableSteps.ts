export const hashMethods = ['chaining', 'linear-probing', 'quadratic-probing'] as const;
export type HashMethod = (typeof hashMethods)[number];
export type HashFunction = 'sum' | 'times31';
export type HashOperation = 'insert' | 'search' | 'delete';

export interface HashSettings {
  method: HashMethod;
  hash: HashFunction;
  /** The number of buckets a new table has. */
  size: number;
  /** The table doubles when its load factor passes this. Null waits until a key has no room. */
  limit: number | null;
}
/** One bucket. With probing it holds one key at most, and remembers that a key was deleted. */
export interface Bucket {
  keys: string[];
  isDeleted: boolean;
}
export interface HashTable {
  settings: HashSettings;
  buckets: Bucket[];
  /** Every key in the order it was inserted, to build the table again with other settings. */
  keys: string[];
}
export interface HashStep {
  operation: HashOperation;
  buckets: Bucket[];
  /** While the table grows: the old buckets, with the keys that haven't moved yet. */
  old: Bucket[] | null;
  /** The key being hashed. */
  key: string;
  /** The buckets this key has tried, in order. */
  tried: number[];
  active: string[];
  changed: string[];
  done: string[];
  count: number;
  text: string;
  line: string;
}
export interface HashRun {
  before: HashTable;
  after: HashTable;
  steps: HashStep[];
}

export const MAX_BUCKETS = 32;
const isNumber = (key: string) => /^\d+$/.test(key);

/** A key's hash, with the running total after each character. */
export function hashKey(key: string, hash: HashFunction) {
  if (isNumber(key)) return { total: Number(key), parts: [] };
  let total = 0;
  const parts = key.split('').map((char) => {
    const code = char.charCodeAt(0);
    total = hash === 'sum' ? total + code : (total * 31 + code) % 2 ** 32;
    return { char, code, total };
  });
  return { total, parts };
}

export const emptyTable = (settings: HashSettings): HashTable => ({
  settings,
  buckets: Array.from({ length: settings.size }, () => ({ keys: [], isDeleted: false })),
  keys: [],
});

const looks = (count: number) => `${count} ${count === 1 ? 'look' : 'looks'}`;

/** Runs one real operation on a hash table and records every bucket it looks at. */
export function hashTableSteps(before: HashTable, operation: HashOperation, key: string): HashRun {
  const { settings } = before;
  const { method, hash, limit } = settings;
  const isChaining = method === 'chaining';
  let buckets = before.buckets.map((bucket) => ({ ...bucket, keys: [...bucket.keys] }));
  let keys = [...before.keys];
  let old: Bucket[] | null = null;
  const steps: HashStep[] = [];

  const copy = (from: Bucket[]) => from.map((bucket) => ({ ...bucket, keys: [...bucket.keys] }));
  const countKeys = () => buckets.reduce((sum, bucket) => sum + bucket.keys.length, 0);
  const record = (
    line: string,
    text: string,
    marks: Partial<Pick<HashStep, 'key' | 'tried' | 'active' | 'changed' | 'done'>> = {},
  ) =>
    steps.push({
      operation,
      buckets: copy(buckets),
      old: old && copy(old),
      key,
      tried: [],
      active: [],
      changed: [],
      done: [],
      ...marks,
      count: countKeys(),
      line,
      text,
    });
  const homeOf = (item: string) => hashKey(item, hash).total % buckets.length;
  /** The bucket a key tries on its i-th go, from 0. */
  const slotAt = (home: number, i: number) =>
    (home + (method === 'quadratic-probing' ? i * i : i)) % buckets.length;
  const jump = (home: number, i: number) =>
    method === 'quadratic-probing'
      ? `(${home} + ${i} × ${i}) % ${buckets.length} = ${slotAt(home, i)}`
      : `(${home} + ${i}) % ${buckets.length} = ${slotAt(home, i)}`;

  const { total, parts } = hashKey(key, hash);
  const start = () => {
    record(
      'hash',
      parts.length
        ? `Turn "${key}" into a number. ${
            hash === 'sum'
              ? 'Add up the codes of its letters'
              : 'For each letter, multiply the total by 31 and add the code of the letter'
          }: ${total}.`
        : `${key} is a number already, so it is its own hash.`,
    );
    const home = homeOf(key);
    record(
      'home',
      `There are ${buckets.length} buckets, so divide by ${buckets.length} and keep the remainder: ${total} % ${buckets.length} = ${home}. ${
        isChaining ? 'The key belongs' : 'Look first'
      } in bucket ${home}.`,
      { tried: [home] },
    );
    return home;
  };

  /** Looks for the key, and returns where it is or the first bucket it could go in. */
  const probe = (home: number) => {
    const tried: number[] = [];
    let free: number | null = null;
    for (let i = 0; i < buckets.length; i++) {
      const at = slotAt(home, i);
      tried.push(at);
      const [held] = buckets[at].keys;
      const sum = i ? `Try again: ${jump(home, i)}. ` : '';
      if (held === key) return { found: at, free, tried, sum };
      if (held !== undefined) {
        record('compare', `${sum}Bucket ${at} holds ${held}, not ${key}. Keep looking.`, {
          tried: [...tried],
          active: [held],
        });
        continue;
      }
      const { isDeleted } = buckets[at];
      const isFirst = free === null;
      if (isFirst) free = at;
      if (!isDeleted) return { found: null, free, tried, sum };
      record(
        operation === 'insert' && isFirst ? 'free' : 'compare',
        `${sum}A key was deleted from bucket ${at}, so ${key} could still be further on. ${
          operation === 'insert' && isFirst ? 'Remember this place and keep' : 'Keep'
        } looking.`,
        { tried: [...tried] },
      );
    }
    return { found: null, free, tried, sum: '' };
  };

  /** The bucket a key goes in when the table grows. A new table has no deleted keys. */
  const placeFor = (item: string) => {
    const home = homeOf(item);
    const tried: number[] = [];
    for (let i = 0; i < buckets.length; i++) {
      const at = slotAt(home, i);
      tried.push(at);
      if (isChaining || !buckets[at].keys.length) return { home, at, tried };
    }
    return null;
  };
  /** Moves every key into a table twice the size. Each one is hashed again. */
  const grow = () => {
    const size = 2 * buckets.length;
    if (size > MAX_BUCKETS)
      throw new Error(
        `The table would need ${size} buckets, and the drawing holds ${MAX_BUCKETS}. Delete some keys or start a new table.`,
      );
    const moving = buckets.flatMap((bucket) => bucket.keys);
    const outer = old;
    old = copy(buckets);
    buckets = Array.from({ length: size }, () => ({ keys: [], isDeleted: false }));
    record(
      'double',
      `Make a new table with ${size} buckets. A different size gives different remainders, so every key has to be placed again.`,
    );
    for (const item of moving) {
      let place = placeFor(item);
      while (!place) {
        grow();
        place = placeFor(item);
      }
      const { home, at, tried } = place;
      buckets[at].keys.push(item);
      old = old.map((bucket) => ({ ...bucket, keys: bucket.keys.filter((held) => held !== item) }));
      record(
        'move',
        `${item}: ${hashKey(item, hash).total} % ${buckets.length} = ${home}. ${
          at === home
            ? `It goes in bucket ${at}.`
            : `Bucket ${home} is taken, so it goes in bucket ${at}.`
        }`,
        { key: item, tried, changed: [item] },
      );
    }
    old = outer;
  };

  if (operation === 'insert') {
    let isPlaced = false;
    while (!isPlaced) {
      const home = start();
      if (isChaining) {
        const chain = buckets[home].keys;
        for (const other of chain) {
          if (other === key) break;
          record('compare', `Bucket ${home} already has ${other}. It isn't ${key}, so move on.`, {
            tried: [home],
            active: [other],
          });
        }
        if (chain.includes(key)) {
          record('exists', `${key} is already in the table, so there is nothing to add.`, {
            tried: [home],
            done: [key],
          });
          return { before, after: before, steps };
        }
        const isCollision = chain.length > 0;
        chain.push(key);
        record(
          'add',
          `${
            isCollision
              ? `That is a collision: two keys in one bucket. Add ${key} to the end of the chain.`
              : `Bucket ${home} is empty, so put ${key} there.`
          }`,
          { tried: [home], changed: [key] },
        );
        isPlaced = true;
      } else {
        const { found, free, tried, sum } = probe(home);
        if (found !== null) {
          record('exists', `${sum}${key} is already in the table, so there is nothing to add.`, {
            tried,
            done: [key],
          });
          return { before, after: before, steps };
        }
        if (free === null) {
          record(
            'full',
            `After ${looks(tried.length)} there is no free bucket this key can reach${
              countKeys() < buckets.length
                ? ', even though the table has some. The jumps keep landing on the same ones'
                : ''
            }. The table has to grow.`,
            { tried },
          );
          grow();
          continue;
        }
        const isReused = buckets[free].isDeleted;
        const last = tried[tried.length - 1];
        const hitsEmpty = !buckets[last].keys.length && !buckets[last].isDeleted;
        buckets[free] = { keys: [key], isDeleted: false };
        record(
          'add',
          `${sum}${
            isReused
              ? `${
                  hitsEmpty ? `Bucket ${last} is empty` : 'There is nowhere else to look'
                }, so ${key} isn't in the table. Reuse bucket ${free}, where a key was deleted.`
              : `Bucket ${free} is empty, so put ${key} there.`
          }`,
          { tried, changed: [key] },
        );
        isPlaced = true;
      }
    }
    keys = [...keys, key];
    const count = countKeys();
    const load = count / buckets.length;
    const isOver = limit !== null && load > limit;
    record(
      'check',
      `Load factor: ${count} ${count === 1 ? 'key' : 'keys'} / ${
        buckets.length
      } buckets = ${load.toFixed(2)}. ${
        limit === null
          ? 'Growing by load factor is turned off.'
          : isOver
            ? `That is over ${limit}, so the table grows.`
            : `That is not over ${limit}, so the table stays this size.`
      }`,
      { done: [key] },
    );
    if (isOver) {
      grow();
      record(
        'done',
        `Every key has been placed again. The load factor is down to ${(
          countKeys() / buckets.length
        ).toFixed(2)}.`,
      );
    }
  } else {
    const home = start();
    let found: number | null = null;
    let tried = [home];
    let count = 0;
    let missing = '';
    if (isChaining) {
      for (const other of buckets[home].keys) {
        count++;
        if (other === key) {
          found = home;
          break;
        }
        record('compare', `${other} isn't ${key}, so move along the chain.`, {
          tried,
          active: [other],
        });
      }
      missing = count ? 'The chain ends here' : `Bucket ${home} is empty`;
    } else {
      const result = probe(home);
      ({ found, tried } = result);
      count = tried.length;
      const last = buckets[tried[count - 1]];
      missing =
        last.keys.length || last.isDeleted
          ? 'We have looked everywhere this key could be'
          : `${result.sum}Bucket ${tried[count - 1]} is empty, and ${key} would have been put there`;
    }
    if (found === null) {
      record(
        'missing',
        `${missing}, so ${key} isn't in the table${
          operation === 'delete' ? ' and there is nothing to delete' : ''
        }.`,
        { tried },
      );
    } else {
      // Deleting from a chain has no line of its own for finding the key.
      const line = isChaining && operation === 'delete' ? 'compare' : 'found';
      record(line, `Found ${key} in bucket ${found}, after ${looks(count)}.`, {
        tried,
        done: [key],
      });
    }
    if (operation === 'delete' && found !== null) {
      const bucket = buckets[found];
      bucket.keys = bucket.keys.filter((held) => held !== key);
      bucket.isDeleted = !isChaining;
      keys = keys.filter((held) => held !== key);
      record(
        'remove',
        isChaining
          ? `Take ${key} out of the chain. The other buckets don't change.`
          : `Mark bucket ${found} as deleted. If it looked empty, a search for a key further on would stop here too early. This mark is called a tombstone.`,
        { tried },
      );
    }
  }
  return { before, after: { settings, buckets, keys }, steps };
}

/** Runs several operations in a row, as one long run. */
export const hashTableRun = (before: HashTable, operations: [HashOperation, string][]): HashRun => {
  let after = before;
  const steps: HashStep[] = [];
  for (const [operation, key] of operations) {
    const run = hashTableSteps(after, operation, key);
    after = run.after;
    steps.push(...run.steps);
  }
  return { before, after, steps };
};
