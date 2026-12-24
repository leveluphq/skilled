## The linked list queue step by step

Follow `first` and `last` as items come and go. The arrows are the `prev` links in the lesson's code. Each one leads to the item behind it in line, which is the next to be served.

<Steps title="Enqueue 4 and 9, then empty the queue" frames={[
  { text: 'The queue starts empty, so first and last are both null.', list: { nodes: ['null'], pointers: { first: 0, last: 0 }, off: [0] } },
  { text: 'Enqueue 4. It is the only item, so it is both first and last.', list: { nodes: [4, 'null'], pointers: { first: 0, last: 0 }, on: [0] } },
  { text: 'Enqueue 9. Link the old last item, 4, to it, then move last to the 9. first stays where it is.', list: { nodes: [4, 9, 'null'], pointers: { first: 0, last: 1 }, on: [1] } },
  { text: 'Dequeue. Save the 4, move first along its link to the 9, and return the 4. Nothing else has to move.', list: { nodes: [4, 9, 'null'], pointers: { first: 1, last: 1 }, off: [0] }, values: { returned: 4 } },
  { text: 'Dequeue again. first and last are the same node, so this is the final item. Set last to null, and first follows the link to null too. The queue is properly empty.', list: { nodes: [4, 9, 'null'], pointers: { first: 2, last: 2 }, off: [0, 1] }, values: { returned: 9 } }
]} />

The last step is the one people miss. If `last` still pointed at the removed 9, the next enqueue would attach the new item to a node that isn't in the queue any more, and that item would be lost.

## Queue using an array: the circular buffer

A plain array is slow at the front, because removing the first item shifts all the others. So don't shift anything. Leave the items where they are and move the *front* forward.

That leaves unused slots at the start. When you reach the end of the array, wrap around and use them again. This is called a circular queue, circular buffer or ring buffer. All you store is the array, the index of the front, and how many items there are. The next free slot is `(front + count) % capacity`.

<Steps title="A circular queue with room for 3 items" frames={[
  { text: 'A, B and C fill the array. The front is at index 0 and the count is 3.', rows: [{ cells: ['A', 'B', 'C'], indexes: true, pointers: { front: 0 } }], values: { front: 0, count: 3 } },
  { text: 'Dequeue returns A. Nothing shifts. front moves to index 1, and slot 0 is free to use again.', rows: [{ cells: ['A', 'B', 'C'], indexes: true, pointers: { front: 1 }, off: [0] }], values: { front: 1, count: 2 } },
  { text: 'Enqueue D. The next free slot is (1 + 2) % 3, which is 0. D wraps around and goes where A used to be.', rows: [{ cells: ['D', 'B', 'C'], indexes: true, pointers: { front: 1 }, on: [0] }], values: { front: 1, count: 3 } },
  { text: 'Dequeue returns B, and front moves to index 2.', rows: [{ cells: ['D', 'B', 'C'], indexes: true, pointers: { front: 2 }, off: [1] }], values: { front: 2, count: 2 } },
  { text: 'Dequeue returns C. front was at the last index, so it wraps around to (2 + 1) % 3, which is 0. D is next, and the order was still A, B, C, D.', rows: [{ cells: ['D', 'B', 'C'], indexes: true, pointers: { front: 0 }, off: [1, 2] }], values: { front: 0, count: 1 } }
]} />

To see the two indexes wrap around, use the [circular queue in the queue visualizer](/tools/stack-and-queue-visualizer#circular-queue).

This is [Design Circular Queue](https://leetcode.com/problems/design-circular-queue/) (LeetCode 622), and the code is in its format. Every method is O(1).

<CodeTabs name="circular-queue">

```python
class MyCircularQueue:
    def __init__(self, k: int):
        self.items = [0] * k
        self.front = 0
        self.count = 0

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.items[(self.front + self.count) % len(self.items)] = value
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.front = (self.front + 1) % len(self.items)
        self.count -= 1
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.items[self.front]

    def Rear(self) -> int:
        if self.isEmpty():
            return -1
        return self.items[(self.front + self.count - 1) % len(self.items)]

    def isEmpty(self) -> bool:
        return self.count == 0

    def isFull(self) -> bool:
        return self.count == len(self.items)
```

```java
class MyCircularQueue {
    private final int[] items;
    private int front = 0;
    private int count = 0;

    public MyCircularQueue(int k) {
        items = new int[k];
    }

    public boolean enQueue(int value) {
        if (isFull()) {
            return false;
        }
        items[(front + count) % items.length] = value;
        count++;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) {
            return false;
        }
        front = (front + 1) % items.length;
        count--;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : items[front];
    }

    public int Rear() {
        return isEmpty() ? -1 : items[(front + count - 1) % items.length];
    }

    public boolean isEmpty() {
        return count == 0;
    }

    public boolean isFull() {
        return count == items.length;
    }
}
```

```cpp
class MyCircularQueue {
    vector<int> items;
    int front = 0;
    int count = 0;

public:
    MyCircularQueue(int k) : items(k) {}

    bool enQueue(int value) {
        if (isFull()) {
            return false;
        }
        items[(front + count) % items.size()] = value;
        count++;
        return true;
    }

    bool deQueue() {
        if (isEmpty()) {
            return false;
        }
        front = (front + 1) % items.size();
        count--;
        return true;
    }

    int Front() {
        return isEmpty() ? -1 : items[front];
    }

    int Rear() {
        return isEmpty() ? -1 : items[(front + count - 1) % items.size()];
    }

    bool isEmpty() {
        return count == 0;
    }

    bool isFull() {
        return count == (int)items.size();
    }
};
```

```javascript
class MyCircularQueue {
  constructor(k) {
    this.items = new Array(k);
    this.front = 0;
    this.count = 0;
  }

  enQueue(value) {
    if (this.isFull()) return false;
    this.items[(this.front + this.count) % this.items.length] = value;
    this.count++;
    return true;
  }

  deQueue() {
    if (this.isEmpty()) return false;
    this.front = (this.front + 1) % this.items.length;
    this.count--;
    return true;
  }

  Front() {
    return this.isEmpty() ? -1 : this.items[this.front];
  }

  Rear() {
    if (this.isEmpty()) return -1;
    return this.items[(this.front + this.count - 1) % this.items.length];
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.items.length;
  }
}
```

</CodeTabs>

This version refuses new items when it's full. To let it grow, make an array twice the size and copy the items over in queue order, starting from the front. That copy is rare enough that adding an item is still O(1) on average.

## Queue using two stacks

This is a popular interview question, and [LeetCode 232](https://leetcode.com/problems/implement-queue-using-stacks/). A stack gives you the newest item and you want the oldest, so you need to turn the order around. Pouring one stack into another does exactly that.

Push new items onto a stack called `incoming`. When you need the front, take it from a second stack called `outgoing`. If `outgoing` is empty, pour everything from `incoming` into it first.

<Steps title="Turning the order around with two stacks" frames={[
  { text: 'Push 1, 2 and 3. They all go on the incoming stack, so the oldest item, 1, is stuck at the bottom.', rows: [{ label: 'incoming', cells: [1, 2, 3], pointers: { top: 2 } }, { label: 'outgoing', cells: [''] }] },
  { text: 'Now pop. outgoing is empty, so move everything over one at a time: 3, then 2, then 1. The order is reversed, and 1 is on top.', rows: [{ label: 'incoming', cells: [''] }, { label: 'outgoing', cells: [3, 2, 1], pointers: { top: 2 }, on: [2] }] },
  { text: 'Take 1 off the top of outgoing and return it.', rows: [{ label: 'incoming', cells: [''] }, { label: 'outgoing', cells: [3, 2], pointers: { top: 1 } }], values: { returned: '1' } },
  { text: 'Push 4. It goes on incoming, as always.', rows: [{ label: 'incoming', cells: [4], pointers: { top: 0 }, on: [0] }, { label: 'outgoing', cells: [3, 2], pointers: { top: 1 } }], values: { returned: '1' } },
  { text: 'Pop again. outgoing still has items, so just take the 2. Do not pour the 4 in yet, because it would land on top and jump the line.', rows: [{ label: 'incoming', cells: [4], pointers: { top: 0 } }, { label: 'outgoing', cells: [3], pointers: { top: 0 } }], values: { returned: '1, 2' } }
]} />

<CodeTabs name="two-stacks">

```python
class MyQueue:
    def __init__(self):
        self.incoming = []
        self.outgoing = []

    def push(self, x: int) -> None:
        self.incoming.append(x)

    def pop(self) -> int:
        self.peek()  # Makes sure the front item is on top of outgoing.
        return self.outgoing.pop()

    def peek(self) -> int:
        if not self.outgoing:
            while self.incoming:
                self.outgoing.append(self.incoming.pop())
        return self.outgoing[-1]

    def empty(self) -> bool:
        return not self.incoming and not self.outgoing
```

```java
class MyQueue {
    private final Deque<Integer> incoming = new ArrayDeque<>();
    private final Deque<Integer> outgoing = new ArrayDeque<>();

    public void push(int x) {
        incoming.push(x);
    }

    public int pop() {
        peek(); // Makes sure the front item is on top of outgoing.
        return outgoing.pop();
    }

    public int peek() {
        if (outgoing.isEmpty()) {
            while (!incoming.isEmpty()) {
                outgoing.push(incoming.pop());
            }
        }
        return outgoing.peek();
    }

    public boolean empty() {
        return incoming.isEmpty() && outgoing.isEmpty();
    }
}
```

```cpp
class MyQueue {
    stack<int> incoming;
    stack<int> outgoing;

public:
    void push(int x) {
        incoming.push(x);
    }

    int pop() {
        int front = peek(); // Makes sure the front item is on top of outgoing.
        outgoing.pop();
        return front;
    }

    int peek() {
        if (outgoing.empty()) {
            while (!incoming.empty()) {
                outgoing.push(incoming.top());
                incoming.pop();
            }
        }
        return outgoing.top();
    }

    bool empty() {
        return incoming.empty() && outgoing.empty();
    }
};
```

```javascript
class MyQueue {
  constructor() {
    this.incoming = [];
    this.outgoing = [];
  }

  push(x) {
    this.incoming.push(x);
  }

  pop() {
    this.peek(); // Makes sure the front item is on top of outgoing.
    return this.outgoing.pop();
  }

  peek() {
    if (this.outgoing.length === 0) {
      while (this.incoming.length > 0) {
        this.outgoing.push(this.incoming.pop());
      }
    }
    return this.outgoing[this.outgoing.length - 1];
  }

  empty() {
    return this.incoming.length === 0 && this.outgoing.length === 0;
  }
}
```

</CodeTabs>

One pop can take O(n) if it has to pour. But each item is poured only once in its life, so over many operations the average is O(1). Expect to be asked about this, and use the word **amortized**.

## Which implementation should you use?

<table>
  <thead><tr><th>Built with</th><th>Enqueue</th><th>Dequeue</th><th>Good to know</th></tr></thead>
  <tbody>
    <tr><td>Linked list with `first` and `last`</td><td>O(1)</td><td>O(1)</td><td>Never full, but uses an extra pointer for each item</td></tr>
    <tr><td>Circular array</td><td>O(1), if it's a fixed size</td><td>O(1)</td><td>Uses the least memory, and is usually the fastest in practice</td></tr>
    <tr><td>Two stacks</td><td>O(1)</td><td>O(1) amortized, O(n) at worst</td><td>Mostly an interview exercise</td></tr>
    <tr><td>Plain array, removing index 0</td><td>O(1) on average</td><td>O(n)</td><td>Fine for a handful of items, too slow for many</td></tr>
  </tbody>
</table>

All of them use O(n) space. Outside of an interview, use the queue your language comes with. [How to use a queue in each language](/course/queues) lists them.

## Queue using a linked list in C

C has no classes, so the queue is a struct and each function takes a pointer to it. This version returns values and frees each node as it leaves. The link is called `next` here, which is the usual name in C.

```c
#include <stdbool.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node* next;
};

struct Queue {
    struct Node* first;
    struct Node* last;
};

// Returns false if there's no memory left.
bool enqueue(struct Queue* queue, int data) {
    struct Node* node = malloc(sizeof *node);
    if (node == NULL) {
        return false;
    }
    node->data = data;
    node->next = NULL;
    if (queue->last == NULL) {
        queue->first = node;
    } else {
        queue->last->next = node;
    }
    queue->last = node;
    return true;
}

// Returns false if the queue is empty. Otherwise it puts the front item in *data.
bool dequeue(struct Queue* queue, int* data) {
    struct Node* removed = queue->first;
    if (removed == NULL) {
        return false;
    }
    *data = removed->data;
    queue->first = removed->next;
    if (queue->first == NULL) {
        queue->last = NULL;
    }
    free(removed);
    return true;
}
```

Start with an empty queue, `struct Queue queue = {NULL, NULL};`, and call `enqueue(&queue, 4)`.

## Common mistakes

- **Leaving `last` behind.** When the final item leaves, clear `last` as well as `first`. Test it: enqueue, dequeue, enqueue again, then dequeue again.
- **Adding at the front and removing at the back.** In a singly linked list, removing the last node means walking the whole list to find the one before it. Add at the back and remove from the front.
- **Mixing up full and empty in a circular queue.** If you store only a front and a back index, they can be equal in both cases. Keeping a count avoids it.
- **Pouring too early with two stacks.** Only refill `outgoing` when it's completely empty.
- **Treating the returned node as the value.** In most languages here, the lesson's `peek` and `dequeue` return the node, so read its `data`. The Rust version returns the value.

## Questions people ask

### Why is a linked list a good fit for a queue?

A queue only touches its two ends, and a linked list with a pointer to each end can change either one in O(1). It never has to shift items or run out of room.

### Can you implement a queue with only one pointer?

Yes, but one operation gets slow. With only `first`, every enqueue has to walk to the end, which is O(n). A common trick is a circular linked list that keeps only `last`, because `last.next` is then the first item.

### Is a circular queue the same as a deque?

No. A circular queue is a way to store a queue. A deque is a queue you can add to and remove from at both ends. Many deques are stored in a circular array, including Java's `ArrayDeque` and Rust's `VecDeque`.

## What to practice next

1. [Implement a stack](/course/implement-a-stack) includes the reverse question, a stack made from a queue.
2. [Breadth-first search](/course/breadth-first-search) puts your queue to work.
3. [Implement a linked list](/course/implement-a-linked-list) covers inserting and deleting anywhere.
