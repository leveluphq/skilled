## Memoization step by step

The code above returns two numbers: the Fibonacci number, and how many answers it saved. For `n = 4` it returns 3 and 5, one saved answer for each input from 0 to 4. Here is the order it all happens in.

<Steps title="fib(4) with a memo" frames={[
  { text: 'Call fib(4). The memo is empty, so there is work to do. It needs fib(3) and fib(2), and it asks for fib(3) first.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [0], off: [1, 2, 3, 4, 5, 6, 7, 8] }, rows: [{ label: 'Memo', cells: ['', '', '', '', ''], indexes: true }] },
  { text: 'fib(3) isn\'t saved, so it asks for fib(2). That isn\'t saved either, so it asks for fib(1).', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [3], done: [], off: [2, 4, 5, 6, 7, 8] }, rows: [{ label: 'Memo', cells: ['', '', '', '', ''], indexes: true }] },
  { text: 'fib(1) and fib(0) are base cases. They return 1 and 0, and both answers go in the memo.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [7, 8], off: [2, 4, 5, 6] }, rows: [{ label: 'Memo', cells: [0, 1, '', '', ''], indexes: true, on: [0, 1] }] },
  { text: 'fib(2) is 1 + 0 = 1. Save it before returning it.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [3], done: [7, 8], off: [2, 4, 5, 6] }, rows: [{ label: 'Memo', cells: [0, 1, 1, '', ''], indexes: true, on: [2], done: [0, 1] }] },
  { text: 'Back in fib(3), the second call is fib(1). That one is in the memo, so read it.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [4], done: [3, 7, 8], off: [2, 5, 6] }, rows: [{ label: 'Memo', cells: [0, 1, 1, '', ''], indexes: true, on: [1], done: [0, 2] }] },
  { text: 'fib(3) is 1 + 1 = 2. Save it.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [1], done: [3, 4, 7, 8], off: [2, 5, 6] }, rows: [{ label: 'Memo', cells: [0, 1, 1, 2, ''], indexes: true, on: [3], done: [0, 1, 2] }] },
  { text: 'Back in fib(4), the second call is fib(2). It is in the memo, so it returns 1 straight away. The two calls under it never run.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [2], done: [1, 3, 4, 7, 8], off: [5, 6], notes: { 5: 'never runs', 6: 'never runs' } }, rows: [{ label: 'Memo', cells: [0, 1, 1, 2, ''], indexes: true, on: [2], done: [0, 1, 3] }] },
  { text: 'fib(4) is 2 + 1 = 3. That took 7 calls. Without the memo it takes 9, and the gap grows very quickly as n gets larger.', tree: { nodes: [4, 3, 2, 2, 1, 1, 0, 1, 0], on: [0], done: [1, 2, 3, 4, 7, 8], off: [5, 6] }, rows: [{ label: 'Memo', cells: [0, 1, 1, 2, 3], indexes: true, on: [4], done: [0, 1, 2, 3] }] }
]} />

See the whole tree of calls shrink when you turn the memo on in the [recursion visualizer](/tools/recursion-visualizer#memo).

## How to memoize a recursive function

Write the plain recursion first and check that it gives the right answers on small inputs. Then add two things:

1. **At the top, look in the memo.** If the answer for these inputs is there, return it.
2. **At the bottom, save the answer** before you return it.

The key is every input that changes the answer. With Fibonacci that's one number. With a grid it's two.

Take Unique Paths (LeetCode 62): count the paths from the top left of an `m` by `n` grid to the bottom right, moving only right or down. The answer for a cell depends on its row and its column, so the key is both.

<CodeTabs name="unique-paths">

```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        memo = {}

        def paths(row, col):
            # On the last row or column there is only one way to go.
            if row == m - 1 or col == n - 1:
                return 1
            if (row, col) in memo:
                return memo[(row, col)]
            memo[(row, col)] = paths(row + 1, col) + paths(row, col + 1)
            return memo[(row, col)]

        return paths(0, 0)
```

```java
class Solution {
    public int uniquePaths(int m, int n) {
        return paths(0, 0, new int[m][n]);
    }

    private int paths(int row, int col, int[][] memo) {
        // On the last row or column there is only one way to go.
        if (row == memo.length - 1 || col == memo[0].length - 1) {
            return 1;
        }
        // Every cell has at least one path, so 0 means "not solved yet".
        if (memo[row][col] == 0) {
            memo[row][col] = paths(row + 1, col, memo) + paths(row, col + 1, memo);
        }
        return memo[row][col];
    }
}
```

```cpp
class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<vector<int>> memo(m, vector<int>(n, 0));
        return paths(0, 0, memo);
    }

private:
    // Pass the memo by reference. A copy would forget every answer.
    int paths(int row, int col, vector<vector<int>>& memo) {
        // On the last row or column there is only one way to go.
        if (row == (int)memo.size() - 1 || col == (int)memo[0].size() - 1) {
            return 1;
        }
        // Every cell has at least one path, so 0 means "not solved yet".
        if (memo[row][col] == 0) {
            memo[row][col] = paths(row + 1, col, memo) + paths(row, col + 1, memo);
        }
        return memo[row][col];
    }
};
```

```javascript
function uniquePaths(m, n) {
  const memo = new Map();

  function paths(row, col) {
    // On the last row or column there is only one way to go.
    if (row === m - 1 || col === n - 1) return 1;
    // A string key, because two arrays with the same numbers are different keys.
    const key = `${row},${col}`;
    if (memo.has(key)) return memo.get(key);
    const answer = paths(row + 1, col) + paths(row, col + 1);
    memo.set(key, answer);
    return answer;
  }

  return paths(0, 0);
}
```

</CodeTabs>

Take the memo out and it still gives the right answer, but a 16 by 16 grid needs more than 310 million calls. With the memo, each of the 256 cells is solved at most once.

## Memoization in Python with functools.cache

Python can do this for you. Put `@cache` above the function, and it saves the result for every set of arguments.

```python
from functools import cache

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(300))
# 222232244629420445529739893461909967206666939096499764990979600
```

- `cache` needs Python 3.9 or newer. On older versions, `@lru_cache(maxsize=None)` does the same thing. Plain `@lru_cache` keeps only the 128 most recent results.
- The arguments must be hashable. Passing a list raises `TypeError: unhashable type: 'list'`, so pass a tuple or an index instead.
- It's still recursion. `fib(5000)` raises `RecursionError` with Python's default limit.

In an interview, show that you can write the memo by hand, then ask whether you may use the decorator.

## Time and space complexity of memoization

Multiply two numbers: how many different inputs there are, and how much work one call does without counting the calls it makes.

- **Fibonacci:** n + 1 inputs, one addition each. That's O(n).
- **Unique Paths:** m × n cells, one addition each. That's O(m × n).
- **Coin Change:** one input for each amount up to the target, and each one tries every coin. That's O(amount × coins).

For space, add the memo and the call stack. The memo holds one answer per input. The stack is as deep as the longest chain of calls. In Fibonacci both are O(n), so the total is O(n).

## Memoization vs. caching

All memoization is caching, but not all caching is memoization. Caching means keeping a copy of anything that's slow to get. Memoization keeps the results of one function, looked up by its inputs.

<table>
  <thead><tr><th></th><th>Memoization</th><th>Caching in general</th></tr></thead>
  <tbody>
    <tr><td>What is saved</td><td>What a function returned</td><td>Anything: pages, images, query results</td></tr>
    <tr><td>How you look it up</td><td>By the function's inputs</td><td>By any key, such as a URL or a user ID</td></tr>
    <tr><td>Where it lives</td><td>Usually in the program's memory</td><td>Memory, disk, the browser, or a server such as Redis</td></tr>
    <tr><td>Can it go out of date?</td><td>No, if the same input always gives the same answer</td><td>Yes, so entries usually expire or get cleared</td></tr>
    <tr><td>Example</td><td>Saving fib(40)</td><td>Keeping a database result for five minutes</td></tr>
  </tbody>
</table>

## Common mistakes

- **Checking the value when you mean the key.** `if (memo[n])` is false when the saved answer is 0 or `false`, so that answer is worked out again every time. Ask whether the key exists: `n in memo`, `memo.has(n)`, `containsKey(n)`.
- **Leaving an input out of the key.** If the answer depends on the row and the column and you save it under the row, you'll return the wrong cell's answer.
- **Returning before you save.** The code still gives the right answer, so tests pass. It's just as slow as before.
- **Keeping the memo between questions.** `fib(5)` is always 5, so a shared memo is fine there. The fewest coins for 7 depends on which coins you have, so start a new memo for each set of coins. In Python, `def solve(n, memo={})` quietly shares one memo between all calls.
- **Using an array as the key.** In JavaScript, `map.get([1, 2])` never finds what `map.set([1, 2], ...)` saved, because they're two different arrays. An `int[]` key in a Java `HashMap` has the same problem.
- **Memoizing a function that does more than return a value.** If it prints, reads the clock, or picks a random number, the second call won't do any of that.

## Questions people ask

### Is memoization the same as dynamic programming?

Memoization is one way to do [dynamic programming](/course/dynamic-programming). You write recursion and save the answers, which is called top-down. The other way is to fill in a table from the smallest case up, called tabulation or bottom-up. [Top-down vs. bottom-up](/course/bottom-up-vs-top-down) compares them on the same problem.

### Is it memoization or memorization?

Memoization, without the r. Donald Michie coined the word in 1968 from the Latin "memorandum", meaning something to be remembered. Think of the function writing itself a memo.

### Does memoization always use recursion?

No. You can memoize any function that gives the same answer for the same input. It pairs well with recursion because recursive calls often repeat. [Memoizing a JavaScript function](/guides/javascript-memoization) shows a helper that wraps any function.

### When should you not use memoization?

Skip it when inputs rarely repeat, because you'd use memory and never read it back. Factorial and merge sort are like that within a single run. Skip it too when the work is so cheap that looking up the answer takes just as long.

### What is memoization in React?

It means reusing the result from the last render. `useMemo` keeps a calculated value until one of its dependencies changes, and `memo` lets a component skip rendering when its props haven't changed. Unlike the memo on this page, they remember only the latest result, not one for every input.

## What to practice next

1. [Climbing Stairs](/course/three-moves/walkthrough) is Fibonacci with a story. Write the recursion, then add the memo.
2. [Robot in a Grid](/course/robot-maze/walkthrough) uses two inputs as the key, and the saved answers are often `false`. That tests the first mistake above.
3. [Coin Change](/course/vending-machine/walkthrough) makes a call for every coin, so the savings are much bigger.
4. [House Robber](/course/steal-packages/walkthrough) starts as recursion with a memo and ends with two variables.
