## Stack vs. queue

Both hold items in the order you added them. The only difference is which one comes out next. A queue gives you the oldest item, and a [stack](/course/stacks) gives you the newest.

<Steps title="The same steps on a queue and a stack" frames={[
  { text: 'Add A, then B, then C to both. So far they look the same.', rows: [{ label: 'queue', cells: ['A', 'B', 'C'], pointers: { front: 0, back: 2 } }, { label: 'stack', cells: ['A', 'B', 'C'], pointers: { top: 2 } }] },
  { text: 'Remove one from each. The queue gives back A, the oldest. The stack gives back C, the newest.', rows: [{ label: 'queue', cells: ['B', 'C'], pointers: { front: 0, back: 1 } }, { label: 'stack', cells: ['A', 'B'], pointers: { top: 1 } }], values: { 'from the queue': 'A', 'from the stack': 'C' } },
  { text: 'Add D to both. It joins the back of the queue and the top of the stack.', rows: [{ label: 'queue', cells: ['B', 'C', 'D'], pointers: { front: 0, back: 2 }, on: [2] }, { label: 'stack', cells: ['A', 'B', 'D'], pointers: { top: 2 }, on: [2] }], values: { 'from the queue': 'A', 'from the stack': 'C' } },
  { text: 'Remove one more. In the queue, D has to wait behind B and C, so B comes out. In the stack, D just arrived, so it leaves first.', rows: [{ label: 'queue', cells: ['C', 'D'], pointers: { front: 0, back: 1 } }, { label: 'stack', cells: ['A', 'B'], pointers: { top: 1 } }], values: { 'from the queue': 'A B', 'from the stack': 'C D' } },
  { text: 'Remove everything that is left. The queue gave the items back in the order they arrived. The stack did not.', rows: [{ label: 'queue', cells: [''] }, { label: 'stack', cells: [''] }], values: { 'from the queue': 'A B C D', 'from the stack': 'C D B A' } }
]} />

The [stack and queue visualizer](/tools/stack-and-queue-visualizer#queue) lets you add and remove your own values, on a plain queue or a circular one.

<table>
  <thead><tr><th></th><th>Queue</th><th>Stack</th></tr></thead>
  <tbody>
    <tr><td>Order</td><td>First in, first out (FIFO)</td><td>Last in, first out (LIFO)</td></tr>
    <tr><td>Add an item</td><td>Enqueue, at the back</td><td>Push, on the top</td></tr>
    <tr><td>Remove an item</td><td>Dequeue, from the front</td><td>Pop, from the top</td></tr>
    <tr><td>Ends in use</td><td>Two</td><td>One</td></tr>
    <tr><td>Think of</td><td>A line at a store</td><td>A pile of dishes</td></tr>
    <tr><td>Used for</td><td>Breadth-first search, task scheduling, messages</td><td>Depth-first search, undo, matching brackets, function calls</td></tr>
    <tr><td>Simplest way to build it</td><td>A linked list or a circular array</td><td>A dynamic array</td></tr>
  </tbody>
</table>

To choose, ask which item you need next. If it's the one that has waited longest, use a queue. If it's the one you saw last, use a stack.

## Types of queues

<table>
  <thead><tr><th>Type</th><th>What's different</th><th>Where you'll see it</th></tr></thead>
  <tbody>
    <tr><td>Queue</td><td>Add at the back, remove from the front</td><td>Breadth-first search</td></tr>
    <tr><td>Circular queue</td><td>A queue in a fixed-size array that wraps around to reuse the space at the start</td><td>Buffers for audio, video and network data</td></tr>
    <tr><td>Deque (double-ended queue, say "deck")</td><td>Add and remove at both ends</td><td>Sliding window maximum, or as a stack and a queue in one</td></tr>
    <tr><td>Priority queue</td><td>The most important item comes out first, whenever it arrived</td><td>Dijkstra's algorithm, the k largest items</td></tr>
  </tbody>
</table>

A priority queue is a queue in name only. It's usually built with a [heap](/patterns/heaps-and-priority-queues), and adding or removing takes O(log n).

## How to use a queue in each language

<table>
  <thead><tr><th>Language</th><th>Use</th><th>Add</th><th>Remove</th><th>Look at the front</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>`collections.deque`</td><td>`q.append(x)`</td><td>`q.popleft()`</td><td>`q[0]`</td></tr>
    <tr><td>Java</td><td>`ArrayDeque`</td><td>`q.add(x)`</td><td>`q.remove()`</td><td>`q.peek()`</td></tr>
    <tr><td>C++</td><td>`std::queue`</td><td>`q.push(x)`</td><td>`q.pop()`, which returns nothing</td><td>`q.front()`</td></tr>
    <tr><td>JavaScript, TypeScript</td><td>An array and a `head` index</td><td>`q.push(x)`</td><td>`q[head++]`</td><td>`q[head]`</td></tr>
    <tr><td>C#</td><td>`Queue<T>`</td><td>`q.Enqueue(x)`</td><td>`q.Dequeue()`</td><td>`q.Peek()`</td></tr>
    <tr><td>Go</td><td>A slice</td><td>`q = append(q, x)`</td><td>`q = q[1:]`</td><td>`q[0]`</td></tr>
    <tr><td>Kotlin</td><td>`ArrayDeque`</td><td>`q.addLast(x)`</td><td>`q.removeFirst()`</td><td>`q.first()`</td></tr>
    <tr><td>Swift</td><td>An array and a `head` index</td><td>`q.append(x)`</td><td>`q[head]`, then `head += 1`</td><td>`q[head]`</td></tr>
    <tr><td>Rust</td><td>`VecDeque`</td><td>`q.push_back(x)`</td><td>`q.pop_front()`</td><td>`q.front()`</td></tr>
  </tbody>
</table>

JavaScript has no built-in queue. [Our JavaScript queue guide](/guides/javascript-queue) has one you can copy.

## Common mistakes

- **Removing from the front of a plain array.** Python's `list.pop(0)` and JavaScript's `shift()` move every remaining item over by one, so each call can take O(n). Emptying a long queue that way takes O(n²). Use a deque or a moving `head` index.
- **Removing from an empty queue.** Languages disagree about what happens. Python's `popleft()` and Java's `remove()` throw an error, Java's `poll()` returns null, and in C++ calling `pop()` on an empty queue is undefined. Check that it isn't empty first.
- **Using the queue's size while you add to it.** To handle everything that's in the queue right now, such as one level of a tree, save the size before the loop. It changes as you add more.
- **Using a plain queue for weighted paths.** A queue finds the path with the fewest steps. If the steps have different costs, you need a priority queue.

## Questions people ask

### Is a queue FIFO or LIFO?

FIFO, first in, first out. A stack is LIFO, last in, first out. A priority queue is neither, because it goes by importance.

### Why does breadth-first search use a queue?

[Breadth-first search](/course/breadth-first-search) has to finish everything one step away before it looks at anything two steps away. A queue does that by itself, because the nearer items went in first. Swap in a stack and the search runs deep down one path, which makes it depth-first.

### What is the difference between a queue and a deque?

A queue lets you add at one end and remove from the other. A deque lets you do both at both ends, so it can act as either a queue or a stack. In Java, `ArrayDeque` is the usual choice for both.

### Can you look up an item in the middle of a queue?

Not quickly. You'd have to go through the items one by one, which is O(n). If you also need lookups, keep a [hash table](/course/hash-tables) next to the queue.

## What to practice next

1. [Implement a queue](/course/implement-a-queue) with a linked list, a circular array, and two stacks.
2. [Breadth-first search](/course/breadth-first-search) is where you'll use a queue most.
3. [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) depends on the queue's order for its answer.
4. [Number of Islands](/course/count-islands/walkthrough) has a solution that uses a queue.
