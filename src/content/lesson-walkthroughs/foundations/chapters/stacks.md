## A stack at work: matching brackets

Is `{[]()}` balanced? You could count the brackets, but `([)]` has the right counts and is still wrong. What matters is that each closing bracket matches the **most recent** bracket that's still open. "Most recent" is your clue to use a stack.

Push every opening bracket. When you reach a closing one, the top of the stack has to be its partner.

<Steps title="Checking {[]()} with a stack" frames={[
  { text: 'The first character is {. It opens, so push it.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [0] }, { label: 'stack', cells: ['{'], pointers: { top: 0 } }] },
  { text: '[ opens too. Push it on top.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [1], done: [0] }, { label: 'stack', cells: ['{', '['], pointers: { top: 1 } }] },
  { text: '] closes. The top of the stack is [, which is its partner, so pop it. The { underneath is the most recent open bracket again.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [2], done: [0, 1] }, { label: 'stack', cells: ['{'], pointers: { top: 0 } }] },
  { text: '( opens. Push it.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [3], done: [0, 1, 2] }, { label: 'stack', cells: ['{', '('], pointers: { top: 1 } }] },
  { text: ') closes and matches the ( on top, so pop it.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [4], done: [0, 1, 2, 3] }, { label: 'stack', cells: ['{'], pointers: { top: 0 } }] },
  { text: '} matches the { that has been waiting since the start. The stack is empty and the text is finished, so every bracket found its partner.', rows: [{ label: 'text', cells: ['{', '[', ']', '(', ')', '}'], on: [5], done: [0, 1, 2, 3, 4] }, { label: 'stack', cells: [''] }] }
]} />

Try your own brackets in the [stack visualizer](/tools/stack-and-queue-visualizer#brackets).

Now try `([)]` by hand. When you reach `)`, the top of the stack is `[`, so it fails. [Valid Parentheses](/course/valid-brackets/walkthrough) has the full solution.

## When to use a stack

These are the signs in an interview problem:

- **Things that nest.** Brackets, HTML tags, folders in a path, or `3[a2[b]]` style strings. The inner one has to finish before the outer one can.
- **Undoing the latest step.** Editor undo, backspaces in a string, or backing out of a dead end in a maze.
- **The nearest larger or smaller item.** Finding the next warmer day, for example. This uses a [monotonic stack](/patterns/monotonic-stack), which keeps its items in sorted order.
- **Recursion you want to write as a loop.** Recursion already uses a stack, so you can keep your own. That's how iterative [depth-first search](/course/depth-first-search) works.

If you need the oldest item first, you want a queue. [Stack vs. queue](/course/queues) runs the same steps on both.

## How to use a stack in each language

<table>
  <thead><tr><th>Language</th><th>Use</th><th>Push</th><th>Pop</th><th>Look at the top</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>A list</td><td>`s.append(x)`</td><td>`s.pop()`</td><td>`s[-1]`</td></tr>
    <tr><td>Java</td><td>`ArrayDeque`</td><td>`s.push(x)`</td><td>`s.pop()`</td><td>`s.peek()`</td></tr>
    <tr><td>C++</td><td>`std::stack`</td><td>`s.push(x)`</td><td>`s.pop()`, which returns nothing</td><td>`s.top()`</td></tr>
    <tr><td>JavaScript, TypeScript</td><td>An array</td><td>`s.push(x)`</td><td>`s.pop()`</td><td>`s[s.length - 1]`</td></tr>
    <tr><td>C#</td><td>`Stack<T>`</td><td>`s.Push(x)`</td><td>`s.Pop()`</td><td>`s.Peek()`</td></tr>
    <tr><td>Go</td><td>A slice</td><td>`s = append(s, x)`</td><td>`s = s[:len(s)-1]`</td><td>`s[len(s)-1]`</td></tr>
    <tr><td>Kotlin</td><td>`ArrayDeque`</td><td>`s.addLast(x)`</td><td>`s.removeLast()`</td><td>`s.last()`</td></tr>
    <tr><td>Swift</td><td>An array</td><td>`s.append(x)`</td><td>`s.popLast()`</td><td>`s.last`</td></tr>
    <tr><td>Rust</td><td>`Vec`</td><td>`s.push(x)`</td><td>`s.pop()`</td><td>`s.last()`</td></tr>
  </tbody>
</table>

Java also has an older class called `Stack`. Its own documentation tells you to use a `Deque` such as `ArrayDeque` in its place.

## Common mistakes

- **Popping an empty stack.** Check that it isn't empty first. Python and Java throw an error, JavaScript gives you `undefined`, and in C++ the behavior is undefined.
- **Forgetting what's left at the end.** `((` never hits a bad closing bracket. The leftovers on the stack are what tell you it's wrong, so finish by checking that the stack is empty.
- **Using the wrong end of an array.** Push and pop at the end. Python's `insert(0, x)` and JavaScript's `unshift` work at the front, where every other item has to move, so they take O(n).
- **Popping when you only want to look.** Read the top without removing it, or the next step will be missing an item.

## Questions people ask

### Is a stack LIFO or FIFO?

LIFO, last in, first out. A queue is FIFO, first in, first out.

### What is the difference between the call stack and a stack data structure?

The call stack is one particular stack. Your program keeps it for you, and it holds the function calls that haven't finished yet. The data structure is the general idea, and you can make as many as you like. The call stack is also much more limited in size, which is why very deep recursion fails when your own stack would be fine.

### What is the difference between the stack and the heap in memory?

The stack is the memory for function calls. Each call adds its local variables, and they're gone when it returns. The heap is the memory for objects that need to outlive the function that made them. That heap has nothing to do with the [heap data structure](/patterns/heaps-and-priority-queues), which just shares its name.

### Is a stack an array or a linked list?

It can be either one. A stack is a set of rules about which item comes out next, and both can follow them. [Implement a stack](/course/implement-a-stack) builds it both ways and compares them.

### Is push always O(1)?

With a linked list, yes. With a dynamic array, it's O(1) on average. Now and then the array is full and has to copy everything to a bigger one, but that happens so rarely that it averages out. The usual name for this is amortized O(1).

## What to practice next

1. [Valid Parentheses](/course/valid-brackets/walkthrough) is the bracket check from this page.
2. [Implement a stack](/course/implement-a-stack) shows what push and pop do inside.
3. [Min Stack](/course/max-min-stack/walkthrough) adds a way to get the smallest item in O(1).
4. [Monotonic stack](/patterns/monotonic-stack) is the next step up.
