## A full doubly linked list, with insert and delete

The lesson's doubly linked list starts with one item and adds more at either end. A complete one also starts out empty, inserts anywhere, removes nodes, and walks in both directions.

The empty list is what makes this fiddly. The first node has nothing before it, the last has nothing after it, and an empty list has neither, so every method fills up with `if` statements. There's a trick that removes all of them: keep two **dummy nodes**, one before the first item and one after the last. They hold no data and never go away. Now every real node always has a neighbor on both sides, and two small helpers do all the work.

Inserting sets four pointers. Set the new node's own two first, while the old links are still in place.

<Steps title="Inserting 5 between 2 and 9" frames={[
  { text: '2 and 9 point to each other. The new node 5 points to nothing yet.', rows: [{ label: 'node', cells: [2, 5, 9], on: [1] }, { label: 'next', cells: ['9', 'null', 'null'] }, { label: 'prev', cells: ['null', 'null', '2'] }] },
  { text: 'Set the two pointers inside the new node: its prev is 2 and its next is 9. The list itself has not changed yet, so nothing can get lost.', rows: [{ label: 'node', cells: [2, 5, 9] }, { label: 'next', cells: ['9', '9', 'null'], on: [1] }, { label: 'prev', cells: ['null', '2', '2'], on: [1] }] },
  { text: 'Point the next of 2 at 5. Walking forward now gives 2, 5, 9.', rows: [{ label: 'node', cells: [2, 5, 9] }, { label: 'next', cells: ['5', '9', 'null'], on: [0] }, { label: 'prev', cells: ['null', '2', '2'] }] },
  { text: 'Point the prev of 9 at 5. Walking backward gives 9, 5, 2, so both directions agree and the insert is done.', rows: [{ label: 'node', cells: [2, 5, 9], done: [0, 1, 2] }, { label: 'next', cells: ['5', '9', 'null'] }, { label: 'prev', cells: ['null', '2', '5'], on: [2] }] }
]} />

Removing is shorter. The node already knows both of its neighbors, so point them at each other.

<Steps title="Removing 5 from the list" frames={[
  { text: 'You are holding the node 5. Its prev is 2 and its next is 9.', rows: [{ label: 'node', cells: [2, 5, 9], on: [1] }, { label: 'next', cells: ['5', '9', 'null'] }, { label: 'prev', cells: ['null', '2', '5'] }] },
  { text: 'Point the next of 2 at 9. Walking forward skips the 5.', rows: [{ label: 'node', cells: [2, 5, 9], off: [1] }, { label: 'next', cells: ['9', '9', 'null'], on: [0], off: [1] }, { label: 'prev', cells: ['null', '2', '5'], off: [1] }] },
  { text: 'Point the prev of 9 at 2. Nothing in the list leads to 5 any more, so it is gone. That took two changes, however long the list is.', rows: [{ label: 'node', cells: [2, 5, 9], off: [1], done: [0, 2] }, { label: 'next', cells: ['9', '9', 'null'], off: [1] }, { label: 'prev', cells: ['null', '2', '2'], on: [2], off: [1] }] }
]} />

The [linked list visualizer](/tools/linked-list-visualizer) steps through every insert and delete on a list you type in, singly or doubly linked.

`insert` and `remove` return false when the index is out of range. `get` returns -1, which is what [Design Linked List](https://leetcode.com/problems/design-linked-list/) (LeetCode 707) asks for. That problem wants this same class with longer method names, such as `addAtHead` for `prepend`.

<CodeTabs name="doubly-linked-list">

```python
class Node:
    def __init__(self, value=None):
        self.value = value
        self.prev = None
        self.next = None

class DoublyLinkedList:
    def __init__(self):
        # Two dummy nodes that are always there, with the real nodes between them.
        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head
        self.length = 0

    # O(1)
    def _insert_after(self, before, value):
        node = Node(value)
        after = before.next
        node.prev = before
        node.next = after
        before.next = node
        after.prev = node
        self.length += 1

    # O(1)
    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev
        self.length -= 1

    # O(n), starting from whichever end is closer
    def _node_at(self, index):
        if index < self.length // 2:
            node = self.head.next
            for _ in range(index):
                node = node.next
        else:
            node = self.tail.prev
            for _ in range(self.length - 1 - index):
                node = node.prev
        return node

    def prepend(self, value):
        self._insert_after(self.head, value)

    def append(self, value):
        self._insert_after(self.tail.prev, value)

    def get(self, index):
        if index < 0 or index >= self.length:
            return -1
        return self._node_at(index).value

    def insert(self, index, value):
        if index < 0 or index > self.length:
            return False
        before = self.tail.prev if index == self.length else self._node_at(index).prev
        self._insert_after(before, value)
        return True

    def remove(self, index):
        if index < 0 or index >= self.length:
            return False
        self._unlink(self._node_at(index))
        return True

    def values(self):
        found = []
        node = self.head.next
        while node is not self.tail:
            found.append(node.value)
            node = node.next
        return found

    def reversed(self):
        found = []
        node = self.tail.prev
        while node is not self.head:
            found.append(node.value)
            node = node.prev
        return found
```

```java
class DoublyLinkedList {
    private static class Node {
        int value;
        Node prev;
        Node next;

        Node(int value) {
            this.value = value;
        }
    }

    // Two dummy nodes that are always there, with the real nodes between them.
    private final Node head = new Node(0);
    private final Node tail = new Node(0);
    private int length = 0;

    public DoublyLinkedList() {
        head.next = tail;
        tail.prev = head;
    }

    // O(1)
    private void insertAfter(Node before, int value) {
        Node node = new Node(value);
        Node after = before.next;
        node.prev = before;
        node.next = after;
        before.next = node;
        after.prev = node;
        length++;
    }

    // O(1)
    private void unlink(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        length--;
    }

    // O(n), starting from whichever end is closer
    private Node nodeAt(int index) {
        Node node;
        if (index < length / 2) {
            node = head.next;
            for (int i = 0; i < index; i++) {
                node = node.next;
            }
        } else {
            node = tail.prev;
            for (int i = length - 1; i > index; i--) {
                node = node.prev;
            }
        }
        return node;
    }

    public void prepend(int value) {
        insertAfter(head, value);
    }

    public void append(int value) {
        insertAfter(tail.prev, value);
    }

    public int get(int index) {
        if (index < 0 || index >= length) {
            return -1;
        }
        return nodeAt(index).value;
    }

    public boolean insert(int index, int value) {
        if (index < 0 || index > length) {
            return false;
        }
        insertAfter(index == length ? tail.prev : nodeAt(index).prev, value);
        return true;
    }

    public boolean remove(int index) {
        if (index < 0 || index >= length) {
            return false;
        }
        unlink(nodeAt(index));
        return true;
    }

    public List<Integer> values() {
        List<Integer> found = new ArrayList<>();
        for (Node node = head.next; node != tail; node = node.next) {
            found.add(node.value);
        }
        return found;
    }

    public List<Integer> reversed() {
        List<Integer> found = new ArrayList<>();
        for (Node node = tail.prev; node != head; node = node.prev) {
            found.add(node.value);
        }
        return found;
    }
}
```

```cpp
class DoublyLinkedList {
    struct Node {
        int value = 0;
        Node* prev = nullptr;
        Node* next = nullptr;
    };

    // Two dummy nodes that are always there, with the real nodes between them.
    Node head;
    Node tail;
    int length = 0;

    // O(1)
    void insertAfter(Node* before, int value) {
        Node* after = before->next;
        Node* node = new Node{value, before, after};
        before->next = node;
        after->prev = node;
        length++;
    }

    // O(1)
    void unlink(Node* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
        delete node;
        length--;
    }

    // O(n), starting from whichever end is closer
    Node* nodeAt(int index) {
        Node* node;
        if (index < length / 2) {
            node = head.next;
            for (int i = 0; i < index; i++) {
                node = node->next;
            }
        } else {
            node = tail.prev;
            for (int i = length - 1; i > index; i--) {
                node = node->prev;
            }
        }
        return node;
    }

public:
    DoublyLinkedList() {
        head.next = &tail;
        tail.prev = &head;
    }

    // A copy would share our nodes and delete them twice, so don't allow one.
    DoublyLinkedList(const DoublyLinkedList&) = delete;
    DoublyLinkedList& operator=(const DoublyLinkedList&) = delete;

    ~DoublyLinkedList() {
        while (length > 0) {
            unlink(head.next);
        }
    }

    void prepend(int value) {
        insertAfter(&head, value);
    }

    void append(int value) {
        insertAfter(tail.prev, value);
    }

    int get(int index) {
        if (index < 0 || index >= length) {
            return -1;
        }
        return nodeAt(index)->value;
    }

    bool insert(int index, int value) {
        if (index < 0 || index > length) {
            return false;
        }
        insertAfter(index == length ? tail.prev : nodeAt(index)->prev, value);
        return true;
    }

    bool remove(int index) {
        if (index < 0 || index >= length) {
            return false;
        }
        unlink(nodeAt(index));
        return true;
    }

    vector<int> values() {
        vector<int> found;
        for (Node* node = head.next; node != &tail; node = node->next) {
            found.push_back(node->value);
        }
        return found;
    }

    vector<int> reversed() {
        vector<int> found;
        for (Node* node = tail.prev; node != &head; node = node->prev) {
            found.push_back(node->value);
        }
        return found;
    }
};
```

```javascript
class Node {
  constructor(value) {
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedList {
  constructor() {
    // Two dummy nodes that are always there, with the real nodes between them.
    this.head = new Node();
    this.tail = new Node();
    this.head.next = this.tail;
    this.tail.prev = this.head;
    this.length = 0;
  }

  // O(1)
  #insertAfter(before, value) {
    const node = new Node(value);
    const after = before.next;
    node.prev = before;
    node.next = after;
    before.next = node;
    after.prev = node;
    this.length++;
  }

  // O(1)
  #unlink(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
    this.length--;
  }

  // O(n), starting from whichever end is closer
  #nodeAt(index) {
    let node;
    if (index < this.length / 2) {
      node = this.head.next;
      for (let i = 0; i < index; i++) node = node.next;
    } else {
      node = this.tail.prev;
      for (let i = this.length - 1; i > index; i--) node = node.prev;
    }
    return node;
  }

  prepend(value) {
    this.#insertAfter(this.head, value);
  }

  append(value) {
    this.#insertAfter(this.tail.prev, value);
  }

  get(index) {
    if (index < 0 || index >= this.length) return -1;
    return this.#nodeAt(index).value;
  }

  insert(index, value) {
    if (index < 0 || index > this.length) return false;
    const before = index === this.length ? this.tail.prev : this.#nodeAt(index).prev;
    this.#insertAfter(before, value);
    return true;
  }

  remove(index) {
    if (index < 0 || index >= this.length) return false;
    this.#unlink(this.#nodeAt(index));
    return true;
  }

  values() {
    const found = [];
    for (let node = this.head.next; node !== this.tail; node = node.next) {
      found.push(node.value);
    }
    return found;
  }

  reversed() {
    const found = [];
    for (let node = this.tail.prev; node !== this.head; node = node.prev) {
      found.push(node.value);
    }
    return found;
  }
}
```

</CodeTabs>

## Doubly linked list in C

This version leaves out the dummy nodes, so you can see the special cases they save you from. Every place where a neighbor might be missing needs an `if`, and that's where `head` or `tail` changes instead.

```c
#include <stdlib.h>

struct Node {
    int data;
    struct Node* prev;
    struct Node* next;
};

struct List {
    struct Node* head;
    struct Node* tail;
};

// Returns the new node, or NULL if there's no memory left.
struct Node* append(struct List* list, int data) {
    struct Node* node = malloc(sizeof *node);
    if (node == NULL) {
        return NULL;
    }
    node->data = data;
    node->prev = list->tail;
    node->next = NULL;
    if (list->tail == NULL) {
        list->head = node;
    } else {
        list->tail->next = node;
    }
    list->tail = node;
    return node;
}

struct Node* prepend(struct List* list, int data) {
    struct Node* node = malloc(sizeof *node);
    if (node == NULL) {
        return NULL;
    }
    node->data = data;
    node->prev = NULL;
    node->next = list->head;
    if (list->head == NULL) {
        list->tail = node;
    } else {
        list->head->prev = node;
    }
    list->head = node;
    return node;
}

void remove_node(struct List* list, struct Node* node) {
    if (node->prev == NULL) {
        list->head = node->next;
    } else {
        node->prev->next = node->next;
    }
    if (node->next == NULL) {
        list->tail = node->prev;
    } else {
        node->next->prev = node->prev;
    }
    free(node);
}
```

Start with an empty list, `struct List list = {NULL, NULL};`, and call `append(&list, 5)`.

## Time complexity of linked list operations

<table>
  <thead><tr><th>Operation</th><th>Singly linked, head only</th><th>Doubly linked, head and tail</th></tr></thead>
  <tbody>
    <tr><td>Add to the front</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Add to the end</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Remove the first node</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Remove the last node</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Insert or remove at an index</td><td>O(n)</td><td>O(n)</td></tr>
    <tr><td>Remove a node you already hold</td><td>O(n) to find the node before it</td><td>O(1)</td></tr>
    <tr><td>Read the item at an index</td><td>O(n)</td><td>O(n), at most half the list</td></tr>
  </tbody>
</table>

Both kinds use O(n) space for n items. The doubly linked list pays for one more pointer per node.

## Common mistakes

- **Updating one direction only.** After an insert or a remove, `next` and `prev` both have to agree. A list with a wrong `prev` still looks perfect when you print it forward.
- **Overwriting a link you still need.** If you set `before.next = node` before you've saved the old `before.next`, the rest of the list is lost.
- **Appending to an empty list.** The lesson's `append(head, data)` reads `head.next`, so it fails when `head` is null. If that can happen, return the new node as the head.
- **Going one node too far.** To insert or delete at index i in a singly linked list, stop at the node before it. That's i - 1 steps from the head.
- **Forgetting the tail.** Without dummy nodes, removing the last item also means moving `tail` back, and removing the only item means clearing both `head` and `tail`.
- **Walking a long list with recursion.** Every call waits on the call stack, so it uses O(n) space. Python stops at about 1,000 nested calls by default. Use a loop for long lists.

To test your class, print the list forward and backward after every change. One should always be the reverse of the other. Try it on an empty list, one item, and both ends.

## Questions people ask

### What is a doubly linked list used for?

Mostly for keeping things in order when any of them can leave at any time. An LRU cache is the classic example, and [LRU Cache](https://leetcode.com/problems/lru-cache/) (LeetCode 146) is worth trying once this class makes sense. A hash table finds the node, then this list unlinks it and puts it back at the front, all in O(1).

### How do I turn this into a circular doubly linked list?

Use one dummy node in place of two. Its `next` is the first item and its `prev` is the last, and in an empty list both point to the dummy itself. `insertAfter` and `unlink` don't change at all. You've walked the whole list when you're back at the dummy.

### Why is a doubly linked list harder in Rust?

Rust wants every value to have one owner, but each node here is pointed to from both sides. The usual safe answer is `Rc<RefCell<Node>>` for `next` and a `Weak` pointer for `prev`, which is what the Rust code on this page does. `Weak` matters because two nodes that own each other would never be freed.

### Do I have to write a linked list class in an interview?

Usually not. Most linked list problems give you the node class and a head, and you write one function. You need the full class for design problems like the two above, where the list is part of a bigger structure.

## What to practice next

1. [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) changes every pointer in the list.
2. [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) builds one list out of two.
3. [Remove Nth Node From End of List](/course/mirror-delete/walkthrough) is a delete where you have to find the spot first.
4. [Implement a queue](/course/implement-a-queue) and [implement a stack](/course/implement-a-stack) both use the same nodes.
