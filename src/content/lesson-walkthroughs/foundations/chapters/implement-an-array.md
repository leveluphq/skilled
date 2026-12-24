## Dynamic array with a fixed block of memory

An object can take a new key whenever we like. Real memory can't do that. An array gets a block with a set number of slots, and when they're full it has to ask for a bigger block and copy everything across.

So a real dynamic array tracks two numbers: the **size**, which is how many items it holds, and the **capacity**, which is how many slots it has. This version starts with 2 slots and doubles.

<CodeTabs name="dynamic-array">

```python
class DynamicArray:
    def __init__(self):
        self.slots = [None] * 2  # treat this list as a block that can't grow
        self.count = 0

    def size(self):
        return self.count

    def capacity(self):
        return len(self.slots)

    def get(self, index):
        self._check(index, self.count - 1)
        return self.slots[index]

    def set(self, index, item):
        self._check(index, self.count - 1)
        self.slots[index] = item

    def push(self, item):
        self.insert(self.count, item)

    def pop(self):
        return self.remove(self.count - 1)

    def insert(self, index, item):
        self._check(index, self.count)
        if self.count == len(self.slots):
            self._grow()
        for i in range(self.count, index, -1):
            self.slots[i] = self.slots[i - 1]
        self.slots[index] = item
        self.count += 1

    def remove(self, index):
        self._check(index, self.count - 1)
        item = self.slots[index]
        for i in range(index, self.count - 1):
            self.slots[i] = self.slots[i + 1]
        self.count -= 1
        self.slots[self.count] = None
        return item

    def _grow(self):
        bigger = [None] * (2 * len(self.slots))
        for i in range(self.count):
            bigger[i] = self.slots[i]
        self.slots = bigger

    def _check(self, index, last):
        if index < 0 or index > last:
            raise IndexError(f"Index {index} is out of range")
```

```java
class DynamicArray<T> {
    private T[] slots = newBlock(2);
    private int count = 0;

    public int size() {
        return count;
    }

    public int capacity() {
        return slots.length;
    }

    public T get(int index) {
        check(index, count - 1);
        return slots[index];
    }

    public void set(int index, T item) {
        check(index, count - 1);
        slots[index] = item;
    }

    public void push(T item) {
        insert(count, item);
    }

    public T pop() {
        return remove(count - 1);
    }

    public void insert(int index, T item) {
        check(index, count);
        if (count == slots.length) {
            grow();
        }
        for (int i = count; i > index; i--) {
            slots[i] = slots[i - 1];
        }
        slots[index] = item;
        count++;
    }

    public T remove(int index) {
        check(index, count - 1);
        T item = slots[index];
        for (int i = index; i < count - 1; i++) {
            slots[i] = slots[i + 1];
        }
        count--;
        slots[count] = null;
        return item;
    }

    private void grow() {
        T[] bigger = newBlock(2 * slots.length);
        for (int i = 0; i < count; i++) {
            bigger[i] = slots[i];
        }
        slots = bigger;
    }

    // Java can't create a T[] directly, so make an Object[] and cast it.
    @SuppressWarnings("unchecked")
    private T[] newBlock(int length) {
        return (T[]) new Object[length];
    }

    private void check(int index, int last) {
        if (index < 0 || index > last) {
            throw new IndexOutOfBoundsException("Index " + index + " is out of range");
        }
    }
}
```

```cpp
#include <memory>

class DynamicArray {
public:
    int size() const { return count; }
    int capacity() const { return slotCount; }

    int get(int index) const {
        check(index, count - 1);
        return slots[index];
    }

    void set(int index, int item) {
        check(index, count - 1);
        slots[index] = item;
    }

    void push(int item) { insert(count, item); }
    int pop() { return remove(count - 1); }

    void insert(int index, int item) {
        check(index, count);
        if (count == slotCount) {
            grow();
        }
        for (int i = count; i > index; i--) {
            slots[i] = slots[i - 1];
        }
        slots[index] = item;
        count++;
    }

    int remove(int index) {
        check(index, count - 1);
        int item = slots[index];
        for (int i = index; i < count - 1; i++) {
            slots[i] = slots[i + 1];
        }
        count--;
        return item;
    }

private:
    int count = 0;
    int slotCount = 2;
    // unique_ptr frees the block for us, so there is no delete[] to forget.
    unique_ptr<int[]> slots = make_unique<int[]>(2);

    void grow() {
        auto bigger = make_unique<int[]>(2 * slotCount);
        for (int i = 0; i < count; i++) {
            bigger[i] = slots[i];
        }
        slots = std::move(bigger);
        slotCount *= 2;
    }

    void check(int index, int last) const {
        if (index < 0 || index > last) {
            throw out_of_range("Index " + to_string(index) + " is out of range");
        }
    }
};
```

```javascript
class DynamicArray {
  constructor() {
    this.slots = new Array(2); // treat this array as a block that can't grow
    this.count = 0;
  }

  size() {
    return this.count;
  }

  capacity() {
    return this.slots.length;
  }

  get(index) {
    this.check(index, this.count - 1);
    return this.slots[index];
  }

  set(index, item) {
    this.check(index, this.count - 1);
    this.slots[index] = item;
  }

  push(item) {
    this.insert(this.count, item);
  }

  pop() {
    return this.remove(this.count - 1);
  }

  insert(index, item) {
    this.check(index, this.count);
    if (this.count === this.slots.length) {
      this.grow();
    }
    for (let i = this.count; i > index; i--) {
      this.slots[i] = this.slots[i - 1];
    }
    this.slots[index] = item;
    this.count++;
  }

  remove(index) {
    this.check(index, this.count - 1);
    const item = this.slots[index];
    for (let i = index; i < this.count - 1; i++) {
      this.slots[i] = this.slots[i + 1];
    }
    this.count--;
    this.slots[this.count] = undefined;
    return item;
  }

  grow() {
    const bigger = new Array(2 * this.slots.length);
    for (let i = 0; i < this.count; i++) {
      bigger[i] = this.slots[i];
    }
    this.slots = bigger;
  }

  check(index, last) {
    if (index < 0 || index > last) {
      throw new RangeError(`Index ${index} is out of range`);
    }
  }
}
```

</CodeTabs>

Unlike the first version, this `insert` also accepts the spot right after the last item. That lets `push` and `pop` be `insert` and `remove` at the end of the array. Nothing comes after that position, so the shifting loop doesn't run and they stay fast.

## How a dynamic array grows

<Steps title="Pushing 7, 3, 9, 1 and 5 into an array with 2 slots" frames={[
  { text: 'The array starts with 2 empty slots.', rows: [{ cells: ['', ''], indexes: true }], values: { size: 0, capacity: 2, copied: 0 } },
  { text: 'Push 7. There is a free slot, so it goes straight in.', rows: [{ cells: [7, ''], indexes: true, on: [0] }], values: { size: 1, capacity: 2, copied: 0 } },
  { text: 'Push 3. It takes the last slot, and now the array is full.', rows: [{ cells: [7, 3], indexes: true, on: [1] }], values: { size: 2, capacity: 2, copied: 0 } },
  { text: 'Push 9. There is no room, so get a new block with twice as many slots.', rows: [{ label: 'old', cells: [7, 3] }, { label: 'new', cells: ['', '', '', ''] }], values: { size: 2, capacity: 4, copied: 0 } },
  { text: 'Copy the 2 old items into the new block. This is the slow part, because it touches every item.', rows: [{ label: 'old', cells: [7, 3], off: [0, 1] }, { label: 'new', cells: [7, 3, '', ''], on: [0, 1] }], values: { size: 2, capacity: 4, copied: 2 } },
  { text: 'Now 9 fits. The old block is thrown away.', rows: [{ cells: [7, 3, 9, ''], indexes: true, on: [2] }], values: { size: 3, capacity: 4, copied: 2 } },
  { text: 'Push 1. There is a free slot, so nothing is copied. The array is full again.', rows: [{ cells: [7, 3, 9, 1], indexes: true, on: [3] }], values: { size: 4, capacity: 4, copied: 2 } },
  { text: 'Push 5. The array is full, so it doubles from 4 slots to 8 and copies 4 items.', rows: [{ cells: [7, 3, 9, 1, '', '', '', ''], indexes: true, on: [0, 1, 2, 3] }], values: { size: 4, capacity: 8, copied: 6 } },
  { text: 'Then 5 goes in. We made 5 pushes and copied 6 items in total. The next 3 pushes won\'t copy anything.', rows: [{ cells: [7, 3, 9, 1, 5, '', '', ''], indexes: true, on: [4] }], values: { size: 5, capacity: 8, copied: 6 } }
]} />

## Why push is O(1) on average

One push can be slow. When the array is full, it copies all `n` items. But doubling means the slow pushes get further and further apart, and all the copying added together stays under 2 × n. Spread that over n pushes and each one costs about the same small amount, however big the array gets. This is called **amortized** O(1).

It only works because the array grows by multiplying. If it grew by a fixed number of slots, it would run out of room just as often when it's huge, and every copy would be bigger than the last.

<table>
  <thead><tr><th>When it's full</th><th>Items copied for 1,000 pushes</th><th>Items copied for 1,000,000 pushes</th><th>Average cost of a push</th></tr></thead>
  <tbody>
    <tr><td>Double the slots, starting from 2</td><td>1,022</td><td>1,048,574</td><td>O(1)</td></tr>
    <tr><td>Add 10 slots, starting from 10</td><td>49,500</td><td>49,999,500,000</td><td>O(n)</td></tr>
    <tr><td>Add 1 slot, starting from 1</td><td>499,500</td><td>499,999,500,000</td><td>O(n)</td></tr>
  </tbody>
</table>

## Time and space complexity

<table>
  <thead><tr><th>Operation</th><th>Time</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>`get`, `set`</td><td>O(1)</td><td>The index says exactly where the item is</td></tr>
    <tr><td>`push`</td><td>O(1) amortized, O(n) when it grows</td><td>Usually one write, sometimes a full copy</td></tr>
    <tr><td>`pop`</td><td>O(1)</td><td>Nothing comes after the last item</td></tr>
    <tr><td>`insert`, `remove`</td><td>O(n)</td><td>Every item after the index has to move</td></tr>
  </tbody>
</table>

The array uses O(n) space. Right after it doubles, about half of the slots are empty.

## How much real arrays grow by

Doubling is the easiest rule to explain, but it isn't the only one. These are details of today's implementations, and your code shouldn't depend on them.

<table>
  <thead><tr><th>Language</th><th>Growth when full</th></tr></thead>
  <tbody>
    <tr><td>Python `list`</td><td>About 1.125 times, plus a few slots</td></tr>
    <tr><td>Java `ArrayList`</td><td>1.5 times: 10, 15, 22, 33, 49</td></tr>
    <tr><td>C++ `std::vector`</td><td>2 times with GCC and Clang, 1.5 times with Microsoft's compiler</td></tr>
    <tr><td>Go slices</td><td>2 times while small, easing down toward 1.25 times past 256 items</td></tr>
    <tr><td>Rust `Vec`</td><td>2 times</td></tr>
  </tbody>
</table>

A smaller number wastes less memory and copies more often. Any number above 1 still gives you O(1) amortized pushes.

If you already know how many items you'll add, ask for the space up front with `new ArrayList<>(n)` in Java, `reserve(n)` in C++, or `make([]int, 0, n)` in Go. Then nothing gets copied at all.

## Common mistakes

- **Shifting from the wrong end.** When you insert, start at the back. If you start at the index, you copy the same value over everything after it.
- **Checking the index against the capacity.** With 5 items in 8 slots, index 6 exists in memory but not in your array. Compare with the size.
- **Growing by a fixed amount.** `capacity + 10` passes small tests and turns n pushes into O(n²) work.
- **Starting with a capacity of 0 and doubling it.** Two times zero is still zero. Start at 1 or more, or handle zero on its own.
- **Leaving the old item behind after a removal.** If the empty slot still points to an object, the language can't free that object's memory. Clear the slot.
- **Leaking the old block in C++.** With plain `new int[n]`, you have to `delete[]` the old block after copying and write a destructor. Copying the class also needs care, or two arrays will free the same block.

## Questions people ask

### What's the difference between size and capacity?

Size is how many items you've stored. Capacity is how many the current block can hold before it has to grow. In C++ you can see both with `size()` and `capacity()`, and in Go with `len` and `cap`. Python and Java keep the capacity hidden.

### Should a dynamic array shrink when you remove items?

It can, to give memory back. The usual rule is to halve the slots when only a quarter of them are in use. If you halve as soon as the array is half full, then removing and adding one item over and over makes it copy everything each time. Many built-in arrays never shrink on their own: Java's `ArrayList` waits for you to call `trimToSize()`.

### Is a dynamic array the same as a linked list?

No. Both can grow, but a dynamic array keeps its items in one block, so `get(index)` is O(1). A [linked list](/course/linked-lists) has to walk from the start to reach an index, which is O(n).

### How do you make a dynamic array in Python, Java, or C++ without building one?

Use `list` in Python, `ArrayList` in Java, and `std::vector` in C++. In an interview, use those unless you're asked to write your own.

## What to practice next

1. [Product of Array Except Self](/course/product-array/walkthrough) and [Best Time to Buy and Sell Stock](/course/best-time-to-buy-and-sell-stock/walkthrough) use arrays without building one.
2. [Implement a hash table](/course/implement-a-hash-table) grows its array the same way, and has to move every key when it does.
3. [Implement a stack](/course/implement-a-stack) and [implement a queue](/course/implement-a-queue) are the other structures you may be asked to write from scratch.
