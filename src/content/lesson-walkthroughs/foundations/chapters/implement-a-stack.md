## The linked list stack step by step

The newest node is drawn on the left, because its `prev` link leads to the older one next to it. `last` always points at the top of the stack.

<Steps title="Push 4 and 9, then pop both" frames={[
  { text: 'The stack starts empty, so last is null.', list: { nodes: ['null'], pointers: { last: 0 }, off: [0] } },
  { text: 'Push 4. Its prev is the old last, which is null. Then last moves to the 4.', list: { nodes: [4, 'null'], pointers: { last: 0 }, on: [0] } },
  { text: 'Push 9. Its prev is the 4 that used to be on top, and last moves to the 9. The 4 was not touched.', list: { nodes: [9, 4, 'null'], pointers: { last: 0 }, on: [0] } },
  { text: 'Pop. Save the 9, move last along its prev link to the 4, and return the 9.', list: { nodes: [9, 4, 'null'], pointers: { last: 1 }, off: [0] }, values: { returned: 9 } },
  { text: 'Pop again. last follows the link from 4 to null, so the stack is empty. No special case was needed for the final item.', list: { nodes: [9, 4, 'null'], pointers: { last: 2 }, off: [0, 1] }, values: { returned: 4 } }
]} />

You can push and pop your own values in the [stack visualizer](/tools/stack-and-queue-visualizer).

All the action happens at one end, so a stack needs only one pointer. A [queue](/course/implement-a-queue) works at both ends and needs two.

## Linked list or array?

<table>
  <thead><tr><th></th><th>Linked list</th><th>Dynamic array</th></tr></thead>
  <tbody>
    <tr><td>Push</td><td>Always O(1)</td><td>O(1) on average, O(n) when the array has to grow</td></tr>
    <tr><td>Pop</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Peek</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Memory</td><td>An extra pointer for every item</td><td>Some empty slots at the end</td></tr>
    <tr><td>Speed in practice</td><td>Slower, because every push creates a node</td><td>Faster, because the items sit side by side</td></tr>
  </tbody>
</table>

Use an array for real work and for most interview problems, where the stack is only a tool. Use a linked list when the question asks for one, or when no single push may ever be slow.

## Stack using queues

This is [Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/) (LeetCode 225). A queue gives you the oldest item, and you want the newest. So every time you add an item, send all the older ones to the back of the line behind it.

<Steps title="Keeping the newest item at the front of a queue" frames={[
  { text: 'Push 1. It is alone, so it is already at the front.', rows: [{ label: 'queue', cells: [1], pointers: { front: 0 }, on: [0] }] },
  { text: 'Push 2. It joins at the back, behind the 1.', rows: [{ label: 'queue', cells: [1, 2], pointers: { front: 0 }, on: [1] }] },
  { text: 'One item is older than the 2. Take it from the front and add it to the back. Now 2 is at the front.', rows: [{ label: 'queue', cells: [2, 1], pointers: { front: 0 }, on: [0] }] },
  { text: 'Push 3. It joins at the back again.', rows: [{ label: 'queue', cells: [2, 1, 3], pointers: { front: 0 }, on: [2] }] },
  { text: 'Two items are older, so move two from the front to the back: first the 2, then the 1. The queue now runs from newest to oldest, and pop just takes the front.', rows: [{ label: 'queue', cells: [3, 2, 1], pointers: { front: 0 }, on: [0] }] }
]} />

<CodeTabs name="one-queue">

```python
class MyStack:
    def __init__(self):
        self.queue = deque()

    def push(self, x: int) -> None:
        self.queue.append(x)
        for _ in range(len(self.queue) - 1):
            self.queue.append(self.queue.popleft())

    def pop(self) -> int:
        return self.queue.popleft()

    def top(self) -> int:
        return self.queue[0]

    def empty(self) -> bool:
        return not self.queue
```

```java
class MyStack {
    private final Queue<Integer> queue = new ArrayDeque<>();

    public void push(int x) {
        queue.add(x);
        for (int older = queue.size() - 1; older > 0; older--) {
            queue.add(queue.remove());
        }
    }

    public int pop() {
        return queue.remove();
    }

    public int top() {
        return queue.peek();
    }

    public boolean empty() {
        return queue.isEmpty();
    }
}
```

```cpp
class MyStack {
    queue<int> items;

public:
    void push(int x) {
        items.push(x);
        for (int older = (int)items.size() - 1; older > 0; older--) {
            items.push(items.front());
            items.pop();
        }
    }

    int pop() {
        int top = items.front();
        items.pop();
        return top;
    }

    int top() {
        return items.front();
    }

    bool empty() {
        return items.empty();
    }
};
```

```javascript
class MyStack {
  constructor() {
    this.queue = []; // Only push and shift are used, so it acts as a queue.
  }

  push(x) {
    this.queue.push(x);
    for (let older = this.queue.length - 1; older > 0; older--) {
      this.queue.push(this.queue.shift());
    }
  }

  pop() {
    return this.queue.shift();
  }

  top() {
    return this.queue[0];
  }

  empty() {
    return this.queue.length === 0;
  }
}
```

</CodeTabs>

With a real queue, push takes O(n), and pop, top and empty take O(1). You'd never do this outside an interview. The question is there to check that you know how both structures behave.

## Stack using a linked list in C

In C, the stack is a pointer to the top node. This version returns values and frees each node when it's popped. The link is called `next` here, which is the usual name in C.

```c
#include <stdbool.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node* next;
};

struct Stack {
    struct Node* top;
};

// Returns false if there's no memory left.
bool push(struct Stack* stack, int data) {
    struct Node* node = malloc(sizeof *node);
    if (node == NULL) {
        return false;
    }
    node->data = data;
    node->next = stack->top;
    stack->top = node;
    return true;
}

// Returns false if the stack is empty. Otherwise it puts the top item in *data.
bool pop(struct Stack* stack, int* data) {
    struct Node* removed = stack->top;
    if (removed == NULL) {
        return false;
    }
    *data = removed->data;
    stack->top = removed->next;
    free(removed);
    return true;
}
```

Start with an empty stack, `struct Stack stack = {NULL};`, and call `push(&stack, 4)`.

## Common mistakes

- **Losing the old top.** Point the new node's `prev` at the old `last` before you forget where it was. The lesson's code saves it in `previousLastItem` first.
- **Adding to the far end of the list.** If you push at the end of a singly linked list, pop has to walk the whole list to find the node before the last. Push and pop at the head, where both are O(1).
- **Not deciding what an empty stack does.** The lesson's two versions differ here. The linked list returns null. The array version throws an error in Python and Java, and returns `undefined` in JavaScript. Pick one behavior and say so.
- **Treating the returned node as the value.** In most languages here, the linked list's `peek` and `pop` return the node, so read its `data`. The array version returns the item itself, and so does the Rust linked list.

## Questions people ask

### How do you implement a stack with a fixed-size array?

Keep the array and the number of items in it. Push writes to `items[count]` and adds 1 to the count. Pop subtracts 1 and returns `items[count]`. If the count equals the size of the array, the stack is full, and a push has to fail. That's a stack overflow, the same thing that happens to the call stack.

### What is the time complexity of a stack using a linked list?

Push, pop and peek all take O(1), because each one only touches the top node. The stack uses O(n) space for n items. Finding an item that isn't on top takes O(n).

### How do I get the minimum item in O(1)?

Store the smallest value so far next to every item. When you pop, the minimum goes back to what it was before. That problem is [Min Stack](/course/max-min-stack/walkthrough).

## What to practice next

1. [Valid Parentheses](/course/valid-brackets/walkthrough) is the most common first use of a stack.
2. [Min Stack](/course/max-min-stack/walkthrough) adds one feature to the class you just built.
3. [Implement a queue](/course/implement-a-queue) covers the reverse question, a queue made from two stacks.
4. [Depth-first search](/course/depth-first-search) uses a stack to explore a graph.
