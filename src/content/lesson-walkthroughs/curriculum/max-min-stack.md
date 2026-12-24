Build a stack that can also tell you its smallest value. `push`, `pop`, `top` and `getMin` all have to run in O(1) time. After pushing 5, 2 and 7, `getMin` returns 2. Pop twice and it returns 5 again.

The course's version is called MaxMinStack. It tracks the largest value as well as the smallest, and it calls the methods `peek`, `getStackMax` and `getStackMin`. Its `push` and `pop` both return the value. LeetCode's version has only the minimum, so solve that first.

## LeetCode 155 solution

A second stack that remembers the minimums, in LeetCode's format.

<CodeTabs name="two-stacks">

```python
class MinStack:
    def __init__(self):
        self.stack = []
        self.mins = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        if not self.mins or val <= self.mins[-1]:
            self.mins.append(val)

    def pop(self) -> None:
        if self.stack.pop() == self.mins[-1]:
            self.mins.pop()

    def top(self) -> int:
        return self.stack[-1]

    def getMin(self) -> int:
        return self.mins[-1]
```

```java
class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();

    public void push(int val) {
        stack.push(val);
        if (mins.isEmpty() || val <= mins.peek()) {
            mins.push(val);
        }
    }

    public void pop() {
        // An int, so the comparison below is by value.
        int removed = stack.pop();
        if (removed == mins.peek()) {
            mins.pop();
        }
    }

    public int top() {
        return stack.peek();
    }

    public int getMin() {
        return mins.peek();
    }
}
```

```cpp
class MinStack {
public:
    void push(int val) {
        values.push_back(val);
        if (mins.empty() || val <= mins.back()) {
            mins.push_back(val);
        }
    }

    void pop() {
        if (values.back() == mins.back()) {
            mins.pop_back();
        }
        values.pop_back();
    }

    int top() {
        return values.back();
    }

    int getMin() {
        return mins.back();
    }

private:
    vector<int> values;
    vector<int> mins;
};
```

```javascript
class MinStack {
  constructor() {
    this.stack = [];
    this.mins = [];
  }

  push(val) {
    this.stack.push(val);
    if (this.mins.length === 0 || val <= this.getMin()) {
      this.mins.push(val);
    }
  }

  pop() {
    if (this.stack.pop() === this.getMin()) {
      this.mins.pop();
    }
  }

  top() {
    return this.stack[this.stack.length - 1];
  }

  getMin() {
    return this.mins[this.mins.length - 1];
  }
}
```

</CodeTabs>

## How to solve Min Stack

An ordinary stack already does `push`, `pop` and `top` in O(1). The only hard part is the minimum.

The simplest idea is to look through every item whenever someone asks. That's O(n) for each `getMin`, and the problem wants O(1).

The next idea is to keep the smallest value in a variable. Watch what happens:

1. Push 5. The minimum is 5.
2. Push 2. The minimum is 2.
3. Pop the 2. The minimum is... we don't know. We wrote over the 5.

One variable remembers only the latest answer. When you pop, you need the answer from before, so keep a history.

Here is what makes that cheap. A stack only changes at the top. While an item is in the stack, nothing below it can change, so the minimum of everything from the bottom up to that item is fixed the moment you push it. Write that number down next to the item, and it's ready whenever the item is on top.

<Picture src="/images/max-min-stack-intuition.gif" alt="An animation pushing 1, 42, 10, -5, -5, 200 and 100. Beside each item is the minimum and maximum of the stack up to that point. The minimums from the bottom are 1, 1, 1, -5, -5, -5, -5." width={600} height={338} caption="The minimum and maximum written down beside every item." />

Look at the minimum column. It repeats the same number until a smaller one arrives. So you don't need an entry for every item. Add to the history only when the new value is **smaller than or equal to** the current minimum, and remove from it only when you pop a value equal to the current minimum.

<Picture src="/images/optimized-max-min.png" alt="The stack holds 1, 42, 10, -5, -5, 200, 100 from the bottom. The minimum stack holds only 1, -5, -5. The maximum stack holds only 1, 42, 200." width={1928} height={1046} caption="The same stack, storing only new minimums and maximums, with repeats." />

The history grows and shrinks at one end, so it's a stack too. Its top is always the current minimum.

<Steps title="A min stack with a repeated minimum" frames={[
  { text: 'Push 5. The history is empty, so 5 goes on it as well.', rows: [{ label: 'stack', cells: [5], on: [0] }, { label: 'mins', cells: [5], on: [0] }], values: { getMin: 5 } },
  { text: 'Push 2. It is smaller than 5, so it goes on both.', rows: [{ label: 'stack', cells: [5, 2], on: [1] }, { label: 'mins', cells: [5, 2], on: [1] }], values: { getMin: 2 } },
  { text: 'Push 7. It is bigger than 2, so the minimum stays the same and the history does not change.', rows: [{ label: 'stack', cells: [5, 2, 7], on: [2] }, { label: 'mins', cells: [5, 2] }], values: { getMin: 2 } },
  { text: 'Push 2 again. It is equal to the minimum, so it goes on the history too. There are now two 2s in each.', rows: [{ label: 'stack', cells: [5, 2, 7, 2], on: [3] }, { label: 'mins', cells: [5, 2, 2], on: [2] }], values: { getMin: 2 } },
  { text: 'Pop. The 2 equals the minimum, so take it off both. The other 2 is still there, and getMin is still right.', rows: [{ label: 'stack', cells: [5, 2, 7] }, { label: 'mins', cells: [5, 2] }], values: { popped: 2, getMin: 2 } },
  { text: 'Pop. The 7 is not the minimum, so only the main stack changes.', rows: [{ label: 'stack', cells: [5, 2] }, { label: 'mins', cells: [5, 2] }], values: { popped: 7, getMin: 2 } },
  { text: 'Pop. The last 2 comes off both, and the 5 underneath is the minimum again.', rows: [{ label: 'stack', cells: [5] }, { label: 'mins', cells: [5] }], values: { popped: 2, getMin: 5 } }
]} />

### Adding the maximum

The maximum works the same way with the comparison turned around. Keep a third stack, push to it when a value is greater than or equal to the current maximum, and pop it when that value leaves. Check the two histories separately, because one value can be both the minimum and the maximum. The first value you push always is. This is the course's MaxMinStack.

## One stack of pairs

You can also keep the first version of the idea and store the minimum next to every item. Each entry is a pair: the value, and the smallest value in the stack at that point.

This uses a little more memory when the minimum rarely changes. In return, `pop` needs no comparison at all, so there's no way to get the repeated minimums wrong. If you're nervous about edge cases, write this one.

<CodeTabs name="pairs">

```python
class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val: int) -> None:
        smallest = min(val, self.getMin()) if self.stack else val
        self.stack.append((val, smallest))

    def pop(self) -> None:
        self.stack.pop()

    def top(self) -> int:
        return self.stack[-1][0]

    def getMin(self) -> int:
        return self.stack[-1][1]
```

```java
class MinStack {
    // Each entry is {value, smallest value so far}.
    private final Deque<int[]> stack = new ArrayDeque<>();

    public void push(int val) {
        int smallest = stack.isEmpty() ? val : Math.min(val, getMin());
        stack.push(new int[] {val, smallest});
    }

    public void pop() {
        stack.pop();
    }

    public int top() {
        return stack.peek()[0];
    }

    public int getMin() {
        return stack.peek()[1];
    }
}
```

```cpp
class MinStack {
public:
    void push(int val) {
        int smallest = entries.empty() ? val : min(val, getMin());
        entries.push_back({val, smallest});
    }

    void pop() {
        entries.pop_back();
    }

    int top() {
        return entries.back().first;
    }

    int getMin() {
        return entries.back().second;
    }

private:
    // Each entry is {value, smallest value so far}.
    vector<pair<int, int>> entries;
};
```

```javascript
class MinStack {
  constructor() {
    // Each entry is [value, smallest value so far].
    this.stack = [];
  }

  push(val) {
    const smallest = this.stack.length === 0 ? val : Math.min(val, this.getMin());
    this.stack.push([val, smallest]);
  }

  pop() {
    this.stack.pop();
  }

  top() {
    return this.stack[this.stack.length - 1][0];
  }

  getMin() {
    return this.stack[this.stack.length - 1][1];
  }
}
```

</CodeTabs>

## Min stack with O(1) extra space

A common follow-up is to do it without a second stack. The trick is to store how far each value is from the minimum, instead of the value itself, and keep the minimum in one variable.

- **Push:** store `val - min`, using the minimum from before this push. If the result is negative, `val` is the new minimum.
- **Top:** if the stored number is negative, the top is the minimum itself. Otherwise it's `min + stored`.
- **Pop:** if the stored number is negative, the minimum is leaving. The one before it was `min - stored`.

Try it with 5 and then 2. Pushing 5 stores 0, and the minimum is 5. Pushing 2 stores 2 − 5 = −3, and the minimum becomes 2. Popping reads −3, so the old minimum is 2 − (−3) = 5.

<CodeTabs name="differences">

```python
class MinStack:
    def __init__(self):
        self.differences = []
        self.smallest = 0

    def push(self, val: int) -> None:
        if not self.differences:
            self.smallest = val
        difference = val - self.smallest
        self.differences.append(difference)
        if difference < 0:
            self.smallest = val

    def pop(self) -> None:
        difference = self.differences.pop()
        if difference < 0:
            self.smallest -= difference

    def top(self) -> int:
        return self.smallest + max(self.differences[-1], 0)

    def getMin(self) -> int:
        return self.smallest
```

```java
class MinStack {
    private final Deque<Long> differences = new ArrayDeque<>();
    private long smallest;

    public void push(int val) {
        if (differences.isEmpty()) {
            smallest = val;
        }
        long difference = val - smallest;
        differences.push(difference);
        if (difference < 0) {
            smallest = val;
        }
    }

    public void pop() {
        long difference = differences.pop();
        if (difference < 0) {
            smallest -= difference;
        }
    }

    public int top() {
        return (int) (smallest + Math.max(differences.peek(), 0));
    }

    public int getMin() {
        return (int) smallest;
    }
}
```

```cpp
class MinStack {
public:
    void push(int val) {
        if (differences.empty()) {
            smallest = val;
        }
        long long difference = val - smallest;
        differences.push_back(difference);
        if (difference < 0) {
            smallest = val;
        }
    }

    void pop() {
        long long difference = differences.back();
        differences.pop_back();
        if (difference < 0) {
            smallest -= difference;
        }
    }

    int top() {
        return smallest + max(differences.back(), 0LL);
    }

    int getMin() {
        return smallest;
    }

private:
    vector<long long> differences;
    long long smallest = 0;
};
```

```javascript
class MinStack {
  constructor() {
    this.differences = [];
    this.smallest = 0;
  }

  push(val) {
    if (this.differences.length === 0) this.smallest = val;
    const difference = val - this.smallest;
    this.differences.push(difference);
    if (difference < 0) this.smallest = val;
  }

  pop() {
    const difference = this.differences.pop();
    if (difference < 0) this.smallest -= difference;
  }

  top() {
    return this.smallest + Math.max(this.differences[this.differences.length - 1], 0);
  }

  getMin() {
    return this.smallest;
  }
}
```

</CodeTabs>

The difference between two 32-bit numbers may not fit in 32 bits, which is why the Java and C++ versions use 64-bit ones. That also takes away most of the benefit there. One 64-bit number takes the same room as a pair of 32-bit numbers, so in those languages this saves nothing over storing pairs. Say that if you're asked, then write the version that's easier to read.

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>push, pop, top</th><th>getMin</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Search the whole stack</td><td>O(1)</td><td>O(n)</td><td>O(1)</td><td>Only as a starting point</td></tr>
    <tr><td>Two stacks</td><td>O(1)</td><td>O(1)</td><td>O(n) at worst</td><td>You want the usual answer</td></tr>
    <tr><td>One stack of pairs</td><td>O(1)</td><td>O(1)</td><td>O(n)</td><td>You want the simplest code</td></tr>
    <tr><td>Differences from the minimum</td><td>O(1)</td><td>O(1)</td><td>O(1)</td><td>You're asked to drop the second stack</td></tr>
  </tbody>
</table>

"Extra" here means on top of the n values the stack has to hold anyway.

Every operation touches only the end of an array, so it takes the same time however full the stack is. Once in a while an array runs out of room and has to be copied to a bigger one, so one push can be slow. Averaged over many pushes, each is still O(1).

With two stacks, the worst case is values that keep getting smaller, or are all the same. Then every value goes on both stacks. If the values keep getting bigger, the second stack holds just one number.

## Common mistakes

- **Using `<` instead of `<=` when pushing.** Push 5, then 2, then 2 again. With `<` the history holds only one 2. The first pop removes it, and `getMin` says 5 while a 2 is still in the stack.
- **Popping the history every time.** With two stacks, remove from the history only when the popped value equals its top. Popping both every time is right only if you also push to both every time.
- **Comparing `Integer` objects with `==` in Java.** `stack.pop() == mins.peek()` compares two objects, not two numbers. By default it happens to work from −128 to 127 and fails on bigger numbers, so small tests pass. Store the popped value in an `int` first, or use `equals`.
- **Overflowing in the difference version.** LeetCode uses the full 32-bit range. In Java and C++, do the subtraction with 64-bit numbers.
- **Sorting, or using a heap.** Those find the minimum, but keeping them up to date costs more than O(1) for each push.

## Questions people ask

### Why does Min Stack need a second stack?

A single variable forgets the previous minimum when a smaller value arrives, and you need it back after a pop. The second stack holds every earlier minimum in the order you'll need them. The other two versions keep the same history inside the main stack.

### How is Max Stack different?

If you only need to read the maximum, it's the same solution with the comparison flipped. LeetCode 716, Max Stack, also has `popMax`, which removes the largest value from anywhere in the stack. A history stack can't do that. The usual answer is a doubly linked list for the stack order plus a sorted map from each value to its nodes, which makes `popMax` O(log n).

### How would you build a queue that returns its minimum?

Build the queue from two min stacks. Push onto the first, and pop from the second. When the second is empty, move everything across. The queue's minimum is the smaller of the two stacks' minimums. Each item moves across once, so the operations are O(1) on average.

### What should happen when the stack is empty?

LeetCode and the course never call `pop`, `top` or `getMin` on an empty stack, so the code here doesn't check. In an interview, ask. Throwing an error is the usual choice, because a made-up number would hide a bug.

## What to practice next

- [Valid Parentheses](/course/valid-brackets/walkthrough) is the other classic stack problem, and a little easier.
- [How stacks work](/course/stacks) covers push, pop and where stacks turn up.
- [Implement a queue](/course/implement-a-queue) gets you ready for the queue follow-up above.
- [Monotonic stack](/patterns/monotonic-stack) keeps a stack in sorted order to find the next larger value.
- [The stack visualizer](/tools/stack-and-queue-visualizer) shows push, pop and peek with your own values.
