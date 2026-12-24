## Recursion explained with a simple example

Imagine you're in a long line and want to know your place in it. You can't see the front, so you ask the person ahead of you, "What number are you?" They don't know either, so they ask the person ahead of them. The question moves up the line until it reaches the first person, who doesn't have to ask anyone: "I'm number 1."

Now the answers come back. Each person adds 1 to what they heard and passes it on. When the person ahead of you says "I'm 11", you know you're 12th.

That is a complete recursive function:

- **The base case** is the person at the front, who already knows the answer.
- **The recursive case** is everyone else. They ask the person ahead and add 1.
- **The call stack** is the line of people who have asked and are waiting to hear back.

Nobody had to see the whole line. Each person did one small step and trusted the person ahead with the rest.

## How to write a recursive function

Answer four questions before you write any code. Take a small problem: is a word a palindrome, meaning it reads the same in both directions?

1. **What does one call return?** Say it in one sentence. Here it's "true if the letters from `left` to `right` read the same both ways".
2. **Which input is so small that you already know the answer?** One letter, or none, always reads the same both ways, so return true. That's the base case.
3. **How do you get to a smaller input?** Compare the two outer letters, then move both ends in by one.
4. **What do you do with the smaller answer?** If the outer letters match, the smaller answer is your answer, so return it. If they don't match, return false without another call.

<CodeTabs name="palindrome">

```python
def is_palindrome(text):
    def check(left, right):
        if left >= right:
            return True
        if text[left] != text[right]:
            return False
        return check(left + 1, right - 1)

    return check(0, len(text) - 1)
```

```java
class Solution {
    public boolean isPalindrome(String text) {
        return check(text, 0, text.length() - 1);
    }

    private boolean check(String text, int left, int right) {
        if (left >= right) {
            return true;
        }
        if (text.charAt(left) != text.charAt(right)) {
            return false;
        }
        return check(text, left + 1, right - 1);
    }
}
```

```cpp
class Solution {
public:
    bool isPalindrome(string text) {
        return check(text, 0, (int)text.size() - 1);
    }

private:
    bool check(const string& text, int left, int right) {
        if (left >= right) {
            return true;
        }
        if (text[left] != text[right]) {
            return false;
        }
        return check(text, left + 1, right - 1);
    }
};
```

```javascript
function isPalindrome(text) {
  function check(left, right) {
    if (left >= right) return true;
    if (text[left] !== text[right]) return false;
    return check(left + 1, right - 1);
  }

  return check(0, text.length - 1);
}
```

</CodeTabs>

For "racecar", the calls compare r with r, a with a, and c with c. That leaves the single letter e, which is the base case, and `true` is passed all the way back.

When you get to question 4, trust the smaller call. Assume it returns what you said it returns, and check only that this call uses it correctly. Recursion feels hard when you try to follow every call in your head at once.

## When a function calls itself twice

Factorial makes one recursive call, so its calls form a straight line. Fibonacci makes two, and that's where people get lost. The two calls don't run side by side. The first one finishes completely before the second one starts.

<Steps title="The call stack for fibonacci(3)" frames={[
  { text: 'fib(3) goes on the stack. It needs fib(2) and fib(1), and it asks for fib(2) first.', tree: { nodes: [3, 2, 1, 1, 0], on: [0], off: [1, 2, 3, 4] }, rows: [{ label: 'Stack', cells: ['fib(3)'], on: [0] }] },
  { text: 'fib(2) goes on top. fib(3) stops where it is and waits.', tree: { nodes: [3, 2, 1, 1, 0], on: [1], off: [2, 3, 4] }, rows: [{ label: 'Stack', cells: ['fib(3)', 'fib(2)'], on: [1] }] },
  { text: 'fib(2) asks for fib(1). That is a base case, so it returns 1 right away. Three calls are on the stack, which is the most there will ever be.', tree: { nodes: [3, 2, 1, 1, 0], on: [3], off: [2, 4], notes: { 3: 'returns 1' } }, rows: [{ label: 'Stack', cells: ['fib(3)', 'fib(2)', 'fib(1)'], on: [2] }] },
  { text: 'fib(1) is finished and comes off. fib(2) carries on and asks for fib(0), which is a base case and returns 0.', tree: { nodes: [3, 2, 1, 1, 0], on: [4], done: [3], off: [2], notes: { 3: 'returns 1', 4: 'returns 0' } }, rows: [{ label: 'Stack', cells: ['fib(3)', 'fib(2)', 'fib(0)'], on: [2] }] },
  { text: 'fib(2) has both answers. It returns 1 + 0 = 1 to fib(3) and comes off the stack.', tree: { nodes: [3, 2, 1, 1, 0], on: [1], done: [3, 4], off: [2], notes: { 1: 'returns 1', 3: 'returns 1', 4: 'returns 0' } }, rows: [{ label: 'Stack', cells: ['fib(3)', 'fib(2)'], on: [1] }] },
  { text: 'Only now does fib(3) make its second call. fib(1) is a base case and returns 1.', tree: { nodes: [3, 2, 1, 1, 0], on: [2], done: [1, 3, 4], notes: { 1: 'returns 1', 2: 'returns 1', 3: 'returns 1', 4: 'returns 0' } }, rows: [{ label: 'Stack', cells: ['fib(3)', 'fib(1)'], on: [1] }] },
  { text: 'fib(3) returns 1 + 1 = 2, and the stack is empty. It took 5 calls, but there were never more than 3 on the stack.', tree: { nodes: [3, 2, 1, 1, 0], done: [0, 1, 2, 3, 4], notes: { 0: 'returns 2', 1: 'returns 1', 2: 'returns 1', 3: 'returns 1', 4: 'returns 0' } }, rows: [{ label: 'Stack', cells: ['empty'], off: [0] }] }
]} />

You can step through bigger examples in the [recursion visualizer](/tools/recursion-visualizer).

## Time and space complexity of recursion

Those two numbers are how you work out the cost. The time comes from all the calls added together. The space comes from the most calls waiting at the same moment.

<table>
  <thead><tr><th>Function</th><th>What it calls</th><th>Time</th><th>Deepest stack</th></tr></thead>
  <tbody>
    <tr><td>Factorial</td><td>Itself once, with n - 1</td><td>O(n)</td><td>O(n)</td></tr>
    <tr><td>Binary search</td><td>Itself once, on half the array</td><td>O(log n)</td><td>O(log n)</td></tr>
    <tr><td>Visiting a binary tree</td><td>Itself once for each child</td><td>O(n) for n nodes</td><td>The height of the tree</td></tr>
    <tr><td>Merge sort</td><td>Itself twice, on half the array each</td><td>O(n log n)</td><td>O(log n), plus O(n) to merge</td></tr>
    <tr><td>Fibonacci, plain</td><td>Itself twice, with n - 1 and n - 2</td><td>About O(1.6ⁿ), usually given as O(2ⁿ)</td><td>O(n)</td></tr>
    <tr><td>Tower of Hanoi</td><td>Itself twice, with n - 1</td><td>O(2ⁿ)</td><td>O(n)</td></tr>
  </tbody>
</table>

Merge sort and Fibonacci both call themselves twice, but the cost is very different. Merge sort cuts the input in half each time. Fibonacci only takes off 1 or 2, so the calls keep multiplying.

## Recursion vs. iteration

<table>
  <thead><tr><th></th><th>Recursion</th><th>Iteration</th></tr></thead>
  <tbody>
    <tr><td>Repeats by</td><td>Calling the same function again</td><td>Running a loop again</td></tr>
    <tr><td>Stops when</td><td>It reaches the base case</td><td>The loop condition is false</td></tr>
    <tr><td>Keeps its place in</td><td>The call stack</td><td>Variables you update</td></tr>
    <tr><td>Extra space</td><td>One stack entry for every waiting call</td><td>O(1), unless you add a data structure</td></tr>
    <tr><td>If it never stops</td><td>Stack overflow</td><td>Runs forever</td></tr>
    <tr><td>Good for</td><td>Trees, graphs, nested data, trying every choice</td><td>Lists, counting, running totals</td></tr>
  </tbody>
</table>

## Common mistakes

- **A base case that some inputs miss.** The ten-language factorial above stops at exactly 0. Call it with -1 and it goes to -2, then -3, and never gets there. Check the input first, or use `n <= 1` as the stopping condition.
- **An input that doesn't get smaller.** In a recursive binary search, searching again from `mid` instead of `mid + 1` can give you the same two items forever.
- **Forgetting to return the smaller call's answer.** In the palindrome code, writing `check(left + 1, right - 1)` without `return` throws the answer away. Python then returns `None`, and JavaScript returns `undefined`.
- **Copying the input at every step.** In Python, `text[1:]` copies the rest of the string, so a function that does it for every letter takes O(n²) time. Pass indexes instead, as the palindrome code does.
- **Solving the same input again and again.** Plain Fibonacci does this. [Memoization](/course/memoization) fixes it by saving each answer.

## Questions people ask

### Is recursion faster than iteration?

Usually not. If both do the same steps, the Big O is the same, and each function call adds a little work of its own. Use recursion when it makes the code easier to write and read. Watch out for calls that repeat work: plain `fibonacci(40)` makes more than 331 million calls, and a loop needs about 40 steps.

### How deep can recursion go?

Python stops at about 1,000 nested calls unless you raise the limit with `sys.setrecursionlimit`. In Node.js, a small function like factorial gets to roughly 10,000. Java and C++ have no set number. It depends on the size of the stack and how much each call keeps on it. If your input can be deeper than that, use a loop.

### What are the types of recursion?

- **Direct:** the function calls itself.
- **Indirect, or mutual:** function A calls B, and B calls A.
- **Linear:** each call makes at most one more call, like factorial.
- **Tree:** each call can make several, like Fibonacci.
- **Tail:** the recursive call is the last thing the function does, like `check` in the palindrome code. Factorial isn't tail recursive, because it still has to multiply.

### How do I turn recursion into a loop?

If the function is tail recursive, update the variables in a `while` loop instead of passing new ones. For the palindrome, that's `left += 1` and `right -= 1` until they meet. If the function makes several calls, keep your own stack: put the work you still have to do on it, take one item off, and repeat until it's empty. [Depth-first search](/course/depth-first-search) shows both versions side by side.

### What is the difference between recursion and dynamic programming?

Recursion is a way to write code that calls itself. [Dynamic programming](/course/dynamic-programming) is a way to avoid solving the same smaller problem twice. You can use recursion with saved answers to do dynamic programming, or you can do it with a loop.

## What to practice next

1. [Sum of Digits](/course/sum-digits/walkthrough) makes one call at a time, like factorial. Start here.
2. [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) has a recursive version that does its work on the way back.
3. [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) needs one call for each child.
4. [Permutations](/course/generate-all-permutations/walkthrough) makes recursive calls inside a loop to try every choice. That leads to [backtracking](/patterns/backtracking).

There are more in our [recursion interview questions](/topics/recursion).
