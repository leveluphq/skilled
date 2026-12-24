import { doublyLinkedListCode } from 'components/pages/Resources/tools/doublyLinkedListCode';
import { singlyLinkedListCode } from 'components/pages/Resources/tools/linkedListCode';
import {
  linkedListSteps,
  ListItem,
  ListOperation,
  listOperations,
  ListOptions,
} from '../linkedListSteps';
import { itWithCpp, itWithJava, lineNames, plain, runCpp, runJava, runPython } from './runCode';

interface Case {
  operation: ListOperation;
  values: number[];
  options: { value?: number; index?: number; n?: number; second?: number[] };
}
const lists = [[], [7], [3, 8], [2, 2, 2], [3, 8, 5, 1, 9], [4, 4, 6, 7, 9, 12]];
const every = (length: number, from = 0) => Array.from({ length }, (_, at) => at + from);
const cases = lists.flatMap((values): Case[] => {
  const { length } = values;
  const add = (operation: ListOperation, options: Case['options'] = {}) => ({
    operation,
    values,
    options,
  });
  return [
    ...(['insert-head', 'insert-tail', 'delete-value', 'search'] as const).flatMap((operation) =>
      [2, 5, 7, 9, 12].map((value) => add(operation, { value })),
    ),
    ...every(length + 1).map((index) => add('insert-index', { index, value: 6 })),
    ...every(length).map((index) => add('delete-index', { index })),
    ...every(length, 1).map((n) => add('nth-from-end', { n })),
    ...every(length + 1, -1).map((index) => add('cycle', { index })),
    ...(['delete-head', 'delete-tail', 'reverse', 'middle'] as const).map((operation) =>
      add(operation),
    ),
    ...[[], [1], [4, 5, 10], [20, 30]].map((second) => ({
      operation: 'merge' as const,
      values: [...values].sort((a, b) => a - b),
      options: { second },
    })),
  ];
});

/** The right answer, worked out on a plain array: the new list, or a position in it. */
const answer = ({ operation, values, options }: Case): number[] | number => {
  const { value = 0, index = 0, n = 1, second = [] } = options;
  const without = (at: number) => values.filter((_, i) => i !== at);
  switch (operation) {
    case 'insert-head':
      return [value, ...values];
    case 'insert-tail':
      return [...values, value];
    case 'insert-index':
      return [...values.slice(0, index), value, ...values.slice(index)];
    case 'delete-head':
      return values.slice(1);
    case 'delete-tail':
      return values.slice(0, -1);
    case 'delete-value':
      return without(values.indexOf(value));
    case 'delete-index':
      return without(index);
    case 'nth-from-end':
      return without(values.length - n);
    case 'reverse':
      return [...values].reverse();
    case 'merge':
      return [...values, ...second].sort((a, b) => a - b);
    case 'search':
      return values.indexOf(value);
    case 'middle':
      return values.length ? Math.floor(values.length / 2) : -1;
    case 'cycle':
      return index;
  }
};
const expected = cases.map(answer);

const items = (values: number[], from = 0): ListItem[] =>
  values.map((value, at) => ({ id: from + at, value }));
const run = ({ operation, values, options }: Case, isDoubly: boolean) => {
  const second = options.second && items(options.second, 100);
  return linkedListSteps(items(values), operation, { ...options, second, isDoubly } as ListOptions);
};
const nameOf = (code: string, language: string) =>
  (language === 'python' ? /def (\w+)/ : /(\w+)\(/).exec(code)![1];

const kinds = [
  ['singly', singlyLinkedListCode],
  ['doubly', doublyLinkedListCode],
] as const;

describe.each(kinds)('a %s linked list', (kind, code) => {
  const isDoubly = kind === 'doubly';

  it('ends every operation with the right list or node', () => {
    cases.forEach((item, at) => {
      const { steps, after } = run(item, isDoubly);
      const last = steps[steps.length - 1];
      const right = expected[at];
      if (Array.isArray(right)) {
        expect(after.map(({ value }) => value)).toEqual(right);
        const { nodes } = last.rows[0];
        expect(nodes.map(({ value }) => value)).toEqual(right);
        nodes.forEach((node, i) => {
          expect(node.next).toBe(nodes[i + 1]?.id ?? null);
          expect(node.prev).toBe(isDoubly && i ? nodes[i - 1].id : null);
        });
        expect(last.pointers.head).toBe(nodes[0]?.id ?? null);
        if (isDoubly) expect(last.pointers.tail).toBe(nodes[nodes.length - 1]?.id ?? null);
      } else {
        expect(after.map(({ value }) => value)).toEqual(item.values);
        expect(last.done).toEqual(right < 0 ? [] : [right]);
      }
    });
  });

  it('only points at nodes that are drawn, one change at a time', () => {
    for (const item of cases) {
      const { steps } = run(item, isDoubly);
      steps.forEach((step, at) => {
        const nodes = step.rows.flatMap((row) => row.nodes);
        const ids: (number | null)[] = nodes.map(({ id }) => id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of [
          ...Object.values(step.pointers),
          ...nodes.flatMap(({ next, prev }) => [next, prev]),
          ...step.active,
          ...step.changed,
          ...step.done,
        ])
          if (id !== null) expect(ids).toContain(id);
        expect(step.moves).toBeGreaterThanOrEqual(at && steps[at - 1].moves);
        expect(step.writes).toBeGreaterThanOrEqual(at && steps[at - 1].writes);
      });
    }
  });

  it('highlights a line that every code panel has', () => {
    for (const operation of listOperations) {
      const used = new Set(
        cases
          .filter((item) => item.operation === operation)
          .flatMap((item) => run(item, isDoubly).steps.map(({ line }) => line)),
      );
      for (const source of Object.values(code[operation]))
        expect(lineNames(source)).toEqual(expect.arrayContaining([...used]));
    }
  });

  /** Calls the panel's function the way each operation needs, with every value written out. */
  const call = ({ operation, options }: Case, language: string, list: string, second: string) => {
    const { value, index, n } = options;
    const input = !isDoubly || operation === 'merge' ? `${list}.head` : list;
    const reads = ['search', 'middle', 'cycle'].includes(operation) ? `${list}.head` : input;
    const args = [reads, operation === 'cycle' ? undefined : index, value, n].filter(
      (arg) => arg !== undefined,
    );
    if (operation === 'merge') args.push(`${second}.head`);
    return `${nameOf(code[operation][language], language)}(${args.join(', ')})`;
  };
  const functions = (language: string) =>
    listOperations.map((operation) => plain(code[operation][language])).join('\n');
  /** Every case as a few statements. `print` writes a list or a position on its own line. */
  const program = (language: string, declare: (name: string, values: string) => string) =>
    cases.flatMap((item, at) => {
      const { operation, values, options } = item;
      const [list, second] = [`list${at}`, `other${at}`];
      const called = call(item, language, list, second);
      const end = language === 'python' ? '' : ';';
      const cyclic = operation === 'cycle' && options.index! >= 0;
      const lines = [declare(list, values.join(', '))];
      if (operation === 'merge') lines.push(declare(second, options.second!.join(', ')));
      if (cyclic) lines.push(`close(${list}, ${options.index})${end}`);
      if (operation === 'search') lines.push(`show(${called})${end}`);
      else if (operation === 'middle' || operation === 'cycle')
        lines.push(`where(${list}, ${called})${end}`);
      else if (operation === 'merge') lines.push(`print_head(${called})${end}`);
      else if (isDoubly) lines.push(`${called}${end}`, `print_list(${list})${end}`);
      else lines.push(`print_head(${called})${end}`);
      return lines;
    });
  const check = (output: string) =>
    expect(
      output
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line)),
    ).toEqual(expected);

  it('shows JavaScript that works', () => {
    const output: unknown[] = [];
    // eslint-disable-next-line no-new-func
    new Function(
      'show',
      `class Node { constructor(data, next = null) { this.data = data; this.next = next; this.prev = null; } }
      function build(values) {
        const list = { head: null, tail: null };
        for (const value of values) {
          const node = new Node(value);
          ${isDoubly ? 'node.prev = list.tail;' : ''}
          if (list.tail) list.tail.next = node; else list.head = node;
          list.tail = node;
        }
        return list;
      }
      function nodes(head) { const all = []; for (let node = head; node && !all.includes(node); node = node.next) all.push(node); return all; }
      function close(list, index) { list.tail.next = nodes(list.head)[index]; }
      function where(list, node) { show(nodes(list.head).indexOf(node)); }
      function print_head(head) {
        const all = nodes(head);
        ${isDoubly ? "all.forEach((node, at) => { if (node.prev !== (all[at - 1] || null)) throw new Error('prev'); });" : ''}
        show(all.map((node) => node.data));
      }
      function print_list(list) { print_head(list.head); if (list.tail !== (nodes(list.head).pop() || null)) throw new Error('tail'); }
      ${functions('javascript')}
      ${program('javascript', (name, values) => `const ${name} = build([${values}]);`).join('\n')}`,
    )((value: unknown) => output.push(value));
    expect(output).toEqual(expected);
  });

  it('shows Python that works', () => {
    const source = `
class Node:
    def __init__(self, data, next=None):
        self.data, self.next, self.prev = data, next, None
class List:
    head = tail = None
def build(*values):
    lst = List()
    for value in values:
        node = Node(value)
        ${isDoubly ? 'node.prev = lst.tail' : 'pass'}
        if lst.tail: lst.tail.next = node
        else: lst.head = node
        lst.tail = node
    return lst
def nodes(head):
    found = []
    while head and head not in found:
        found.append(head)
        head = head.next
    return found
def close(lst, index): lst.tail.next = nodes(lst.head)[index]
def show(value): print(value)
def where(lst, node): show(nodes(lst.head).index(node) if node else -1)
def print_head(head):
    found = nodes(head)
    ${isDoubly ? 'assert [node.prev for node in found] == ([None] + found)[:len(found)]' : 'pass'}
    show([node.data for node in found])
def print_list(lst):
    print_head(lst.head)
    assert lst.tail is (nodes(lst.head) or [None])[-1]
${functions('python')}
${program('python', (name, values) => `${name} = build(${values})`).join('\n')}`;
    check(runPython(source));
  });

  itWithJava(
    'shows Java that works',
    () => {
      const source = `import java.util.*;
class Node { int data; Node next, prev; Node(int data) { this.data = data; } Node(int data, Node next) { this(data); this.next = next; } }
class LinkedList { Node head, tail; }
class Main {
  static LinkedList build(int... values) {
    LinkedList list = new LinkedList();
    for (int value : values) {
      Node node = new Node(value);
      ${isDoubly ? 'node.prev = list.tail;' : ''}
      if (list.tail != null) list.tail.next = node; else list.head = node;
      list.tail = node;
    }
    return list;
  }
  static List<Node> nodes(Node head) { List<Node> all = new ArrayList<>(); for (Node node = head; node != null && !all.contains(node); node = node.next) all.add(node); return all; }
  static void close(LinkedList list, int index) { list.tail.next = nodes(list.head).get(index); }
  static void show(int value) { System.out.println(value); }
  static void where(LinkedList list, Node node) { show(nodes(list.head).indexOf(node)); }
  static void print_head(Node head) {
    List<Node> all = nodes(head);
    List<Integer> values = new ArrayList<>();
    Node before = null;
    for (Node node : all) { ${isDoubly ? 'if (node.prev != before) throw new RuntimeException("prev");' : ''} before = node; values.add(node.data); }
    System.out.println(values);
  }
  static void print_list(LinkedList list) { print_head(list.head); List<Node> all = nodes(list.head); if (list.tail != (all.isEmpty() ? null : all.get(all.size() - 1))) throw new RuntimeException("tail"); }
  ${functions('java').replace(/^(?=\w)/gm, 'static ')}
  public static void main(String[] args) {
    ${program('java', (name, values) => `LinkedList ${name} = build(${values});`).join('\n    ')}
  }
}`;
      check(runJava(source));
    },
    60000,
  );

  itWithCpp(
    'shows C++ that works',
    () => {
      const source = `#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
struct Node { int data; Node* next; Node* prev = nullptr; Node(int data, Node* next = nullptr) : data(data), next(next) {} };
struct LinkedList { Node* head = nullptr; Node* tail = nullptr; };
LinkedList build(std::vector<int> values) {
  LinkedList list;
  for (int value : values) {
    Node* node = new Node(value);
    ${isDoubly ? 'node->prev = list.tail;' : ''}
    if (list.tail) list.tail->next = node; else list.head = node;
    list.tail = node;
  }
  return list;
}
std::vector<Node*> nodes(Node* head) { std::vector<Node*> all; for (Node* node = head; node && std::find(all.begin(), all.end(), node) == all.end(); node = node->next) all.push_back(node); return all; }
void close(LinkedList& list, int index) { list.tail->next = nodes(list.head)[index]; }
void show(int value) { std::cout << value << "\\n"; }
void where(LinkedList& list, Node* node) { auto all = nodes(list.head); auto at = std::find(all.begin(), all.end(), node); show(at == all.end() ? -1 : at - all.begin()); }
void print_head(Node* head) {
  Node* before = nullptr;
  std::cout << "[";
  for (Node* node : nodes(head)) { ${isDoubly ? 'if (node->prev != before) throw std::runtime_error("prev");' : ''} std::cout << (before ? "," : "") << node->data; before = node; }
  std::cout << "]\\n";
}
void print_list(LinkedList& list) { print_head(list.head); auto all = nodes(list.head); if (list.tail != (all.empty() ? nullptr : all.back())) throw std::runtime_error("tail"); }
${functions('cpp')}
int main() {
  ${program('cpp', (name, values) => `LinkedList ${name} = build({${values}});`).join('\n  ')}
}`;
      check(runCpp(source));
    },
    60000,
  );
});

it('gives the head and tail of a doubly linked list the same cost', () => {
  const values = items(every(10));
  const moves = (operation: ListOperation, isDoubly: boolean) =>
    linkedListSteps(values, operation, { isDoubly, value: 1 }).steps.pop()!.moves;
  expect(moves('insert-tail', false)).toBe(9);
  expect(moves('insert-tail', true)).toBe(0);
  expect(moves('delete-tail', false)).toBe(8);
  expect(moves('delete-tail', true)).toBe(0);
});
