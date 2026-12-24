import { hashTableCode } from 'components/pages/Resources/tools/hashTableCode';
import {
  emptyTable,
  hashKey,
  hashMethods,
  HashOperation,
  HashSettings,
  hashTableRun,
  hashTableSteps,
  HashTable,
} from '../hashTableSteps';
import { itWithCpp, itWithJava, lineNames, plain, runCpp, runJava, runPython } from './runCode';

// Two anagrams, two words with the same letter sum, and numbers that share a remainder.
const pool = ['listen', 'silent', 'skilled', 'covered', '7', '15', '23', '47', 'Cat'];
/** A fixed shuffle of inserts, searches and deletes, so every run is the same. */
const operations = Array.from({ length: 90 }, (_, at): [HashOperation, string] => [
  (['insert', 'search', 'insert', 'delete', 'insert'] as const)[at % 5],
  pool[(at * at * 3 + at * 5 + 1) % pool.length],
]).concat(pool.map((key) => ['insert', key]));

const settings: HashSettings[] = hashMethods.flatMap((method) =>
  (['sum', 'times31'] as const).flatMap((hash) =>
    [
      { size: 8, limit: 0.75 },
      { size: 5, limit: 0.5 },
      { size: 7, limit: null },
    ].map((rest) => ({ method, hash, ...rest })),
  ),
);
/** The table in one line, with every bucket in its place. */
const layout = ({ buckets, settings: { method } }: HashTable) =>
  buckets
    .map(({ keys, isDeleted }) =>
      method !== 'chaining' && isDeleted ? '<deleted>' : keys.join(','),
    )
    .join('|');

describe.each(settings)('$method, $hash, $size buckets, limit $limit', (setting) => {
  it('finds exactly the keys that are in it', () => {
    const model = new Set<string>();
    let table = emptyTable(setting);
    for (const [operation, key] of operations) {
      const { steps, after } = hashTableSteps(table, operation, key);
      const last = steps[steps.length - 1];
      if (operation === 'search') expect(last.line === 'found').toBe(model.has(key));
      if (operation === 'insert') model.add(key);
      if (operation === 'delete') model.delete(key);
      expect(after.keys).toHaveLength(model.size);
      expect(new Set(after.buckets.flatMap(({ keys }) => keys))).toEqual(model);
      expect(last.buckets).toEqual(after.buckets);
      expect(last.count).toBe(model.size);
      if (setting.limit)
        expect(model.size / after.buckets.length).toBeLessThanOrEqual(setting.limit);
      if (setting.method === 'chaining') {
        after.buckets.forEach(({ keys }, at) =>
          keys.forEach((held) =>
            expect(hashKey(held, setting.hash).total % after.buckets.length).toBe(at),
          ),
        );
      }
      table = after;
    }
  });

  it('highlights a line that every code panel has', () => {
    let table = emptyTable(setting);
    for (const [operation, key] of operations) {
      const { steps, after } = hashTableSteps(table, operation, key);
      for (const { line, old } of steps) {
        const isGrowing = !!old;
        for (const language of ['python', 'java', 'cpp', 'javascript'] as const) {
          const code = [
            hashTableCode(setting.method, setting.hash, 'hash'),
            hashTableCode(setting.method, setting.hash, isGrowing ? 'grow' : operation),
          ];
          expect(code.flatMap((piece) => lineNames(piece[language]))).toContain(line);
        }
      }
      table = after;
    }
  });
});

it('walks past a deleted key, and uses its place again', () => {
  const start = emptyTable({ method: 'linear-probing', hash: 'sum', size: 8, limit: 0.75 });
  const { after } = hashTableRun(start, [
    ['insert', '1'],
    ['insert', '9'],
    ['insert', '17'],
    ['delete', '9'],
  ]);
  expect(layout(after)).toBe('|1|<deleted>|17||||');
  expect(hashTableSteps(after, 'search', '17').steps.pop()!.tried).toEqual([1, 2, 3]);
  expect(layout(hashTableSteps(after, 'insert', '25').after)).toBe('|1|25|17||||');
});

it('grows when quadratic probing runs out of places to look, and says so', () => {
  const start = emptyTable({ method: 'quadratic-probing', hash: 'sum', size: 8, limit: null });
  // From bucket 0 of 8, the jumps only ever reach 0, 1 and 4.
  const { after } = hashTableRun(start, [
    ['insert', '8'],
    ['insert', '16'],
    ['insert', '24'],
  ]);
  expect(layout(after)).toBe('8|16|||24|||');
  const { steps, after: grown } = hashTableSteps(after, 'insert', '32');
  expect(steps.some(({ line, text }) => line === 'full' && text.includes('has some'))).toBe(true);
  expect(grown.buckets).toHaveLength(16);
});

it('stops before a table is too big to draw', () => {
  const start = emptyTable({ method: 'chaining', hash: 'sum', size: 16, limit: 0.5 });
  const keys = Array.from({ length: 17 }, (_, at) => String(at));
  expect(() =>
    hashTableRun(
      start,
      keys.map((key) => ['insert', key]),
    ),
  ).toThrow('64 buckets');
});

/** What the code of every panel should leave behind, one line for each group of settings. */
const expected = settings.map((setting) =>
  layout(hashTableRun(emptyTable(setting), operations).after),
);
const groups = settings.filter(({ size }) => size === 8);
const source = (
  { method, hash }: HashSettings,
  language: 'python' | 'java' | 'cpp' | 'javascript',
) =>
  (['hash', 'insert', 'delete', 'grow'] as const)
    .map((piece) => plain(hashTableCode(method, hash, piece)[language]))
    .concat(method === 'chaining' ? plain(hashTableCode(method, hash, 'search')[language]) : [])
    .join('\n\n');
const sizesOf = (group: HashSettings) =>
  settings.filter(({ method, hash }) => method === group.method && hash === group.hash);
const check = (output: string) => expect(output.trim().split('\n')).toEqual(expected);

it('shows JavaScript that works', () => {
  const lines = groups.flatMap((group) => {
    // eslint-disable-next-line no-new-func
    const run = new Function(
      'operations',
      'size',
      'maxLoad',
      `const EMPTY = null, DELETED = '<deleted>';
      ${source(group, 'javascript')}
      const table = { count: 0, maxLoad, ${
        group.method === 'chaining'
          ? 'buckets: Array.from({ length: size }, () => [])'
          : 'slots: Array(size).fill(EMPTY)'
      } };
      for (const [operation, key] of operations) ({ insert, search, delete: remove })[operation](table, key);
      return (table.buckets || table.slots).map(String).map((item) => item === 'null' ? '' : item).join('|');`,
    );
    return sizesOf(group).map(({ size, limit }) => run(operations, size, limit ?? Infinity));
  });
  expect(lines).toEqual(expected);
});

it('shows Python that works', () => {
  const programs = groups.map(
    (group) => `
${source(group, 'python')}
for size, max_load in [${sizesOf(group).map(({ size, limit }) => `(${size}, ${limit ?? 'float("inf")'})`)}]:
    table = Table()
    table.count, table.max_load = 0, max_load
    ${
      group.method === 'chaining'
        ? 'table.buckets = [[] for _ in range(size)]'
        : 'table.slots = [EMPTY] * size'
    }
    for operation, key in operations:
        {"insert": insert, "search": search, "delete": delete}[operation](table, key)
    print("|".join(${
      group.method === 'chaining'
        ? '",".join(bucket) for bucket in table.buckets'
        : 'slot or "" for slot in table.slots'
    }))`,
  );
  check(
    runPython(`EMPTY, DELETED = None, "<deleted>"
class Table: pass
operations = ${JSON.stringify(operations)}
${programs.join('\n')}`),
  );
});

const text = (values: string[]) => values.map((value) => JSON.stringify(value)).join(', ');
itWithJava(
  'shows Java that works',
  () => {
    const classes = groups.map(
      (group, at) => `class Group${at} {
  static ${source(group, 'java').replace(/\n(?=(?:long|int|void|boolean) )/g, '\nstatic ')}
  static void run(int size, double maxLoad) {
    Table table = new Table();
    table.maxLoad = maxLoad;
    table.slots = new String[size];
    for (int i = 0; i < size; i++) table.buckets.add(new ArrayList<>());
    for (int i = 0; i < Main.names.length; i++) {
      if (Main.names[i].equals("insert")) insert(table, Main.keys[i]);
      if (Main.names[i].equals("search")) search(table, Main.keys[i]);
      if (Main.names[i].equals("delete")) delete(table, Main.keys[i]);
    }
    List<String> line = new ArrayList<>();
    ${
      group.method === 'chaining'
        ? 'for (List<String> bucket : table.buckets) line.add(String.join(",", bucket));'
        : 'for (String slot : table.slots) line.add(slot == null ? "" : slot);'
    }
    System.out.println(String.join("|", line));
  }
  static final String EMPTY = null, DELETED = "<deleted>";
}`,
    );
    check(
      runJava(`import java.util.*;
class Table { List<List<String>> buckets = new ArrayList<>(); String[] slots; int count = 0; double maxLoad; }
${classes.join('\n')}
class Main {
  static String[] names = { ${text(operations.map(([name]) => name))} };
  static String[] keys = { ${text(operations.map(([, key]) => key))} };
  public static void main(String[] args) {
    ${groups
      .flatMap((group, at) =>
        sizesOf(group).map(
          ({ size, limit }) => `Group${at}.run(${size}, ${limit ?? 'Double.POSITIVE_INFINITY'});`,
        ),
      )
      .join('\n    ')}
  }
}`),
    );
  },
  60000,
);

itWithCpp(
  'shows C++ that works',
  () => {
    const spaces = groups.map(
      (group, at) => `namespace group${at} {
void grow(Table& table);
${source(group, 'cpp')}
void run(int size, double maxLoad) {
  Table table;
  table.maxLoad = maxLoad;
  table.buckets.resize(size);
  table.slots.assign(size, EMPTY);
  for (int i = 0; i < (int) names.size(); i++) {
    if (names[i] == "insert") insert(table, keys[i]);
    if (names[i] == "search") search(table, keys[i]);
    if (names[i] == "delete") remove(table, keys[i]);
  }
  ${
    group.method === 'chaining'
      ? `for (int i = 0; i < (int) table.buckets.size(); i++) {
    if (i) std::cout << "|";
    for (int j = 0; j < (int) table.buckets[i].size(); j++) std::cout << (j ? "," : "") << table.buckets[i][j];
  }`
      : 'for (int i = 0; i < (int) table.slots.size(); i++) std::cout << (i ? "|" : "") << table.slots[i];'
  }
  std::cout << "\\n";
}
}`,
    );
    check(
      runCpp(`#include <cctype>
#include <iostream>
#include <limits>
#include <string>
#include <vector>
const std::string EMPTY = "", DELETED = "<deleted>";
struct Table { std::vector<std::vector<std::string>> buckets; std::vector<std::string> slots; int count = 0; double maxLoad; };
std::vector<std::string> names = { ${text(operations.map(([name]) => name))} };
std::vector<std::string> keys = { ${text(operations.map(([, key]) => key))} };
${spaces.join('\n')}
int main() {
  ${groups
    .flatMap((group, at) =>
      sizesOf(group).map(
        ({ size, limit }) =>
          `group${at}::run(${size}, ${limit ?? 'std::numeric_limits<double>::infinity()'});`,
      ),
    )
    .join('\n  ')}
}`),
    );
  },
  60000,
);
