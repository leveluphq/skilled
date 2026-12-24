You are climbing a staircase with `n` steps, and each move takes you up 1 or 2 steps. Count the different ways to reach the top. For `n = 3` there are 3: 1 + 1 + 1, 1 + 2, and 2 + 1. The order matters, so the last two are different ways.

That is LeetCode 70. The course uses a board game with the same idea, but a move can be 1, 2, or 3 spots. With `n = 3` that gives 4 ways, because a single jump of 3 also works. Both versions are solved below.

## LeetCode 70 solution

Moves of 1 or 2 steps, in LeetCode's format and ready to paste in.

<CodeTabs name="two-variables">

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        one_back = 1  # There is one way to stand at the bottom: don't move.
        two_back = 0
        for _ in range(n):
            ways = one_back + two_back
            two_back = one_back
            one_back = ways
        return one_back
```

```java
class Solution {
    public int climbStairs(int n) {
        int oneBack = 1; // There is one way to stand at the bottom: don't move.
        int twoBack = 0;
        for (int step = 1; step <= n; step++) {
            int ways = oneBack + twoBack;
            twoBack = oneBack;
            oneBack = ways;
        }
        return oneBack;
    }
}
```

```cpp
class Solution {
public:
    int climbStairs(int n) {
        int oneBack = 1; // There is one way to stand at the bottom: don't move.
        int twoBack = 0;
        for (int step = 1; step <= n; step++) {
            int ways = oneBack + twoBack;
            twoBack = oneBack;
            oneBack = ways;
        }
        return oneBack;
    }
};
```

```javascript
function climbStairs(n) {
  let oneBack = 1; // There is one way to stand at the bottom: don't move.
  let twoBack = 0;
  for (let step = 1; step <= n; step++) {
    const ways = oneBack + twoBack;
    twoBack = oneBack;
    oneBack = ways;
  }
  return oneBack;
}
```

</CodeTabs>

## How to solve Climbing Stairs

Start with the smallest staircases and write out every way to climb them.

<table>
  <thead><tr><th>Steps</th><th>Ways to climb</th><th>Count</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>1</td><td>1</td></tr>
    <tr><td>2</td><td>1 + 1, 2</td><td>2</td></tr>
    <tr><td>3</td><td>1 + 1 + 1, 1 + 2, 2 + 1</td><td>3</td></tr>
    <tr><td>4</td><td>1 + 1 + 1 + 1, 1 + 1 + 2, 1 + 2 + 1, 2 + 1 + 1, 2 + 2</td><td>5</td></tr>
  </tbody>
</table>

This gets out of hand quickly, so turn it around and think about the last move.

Say you want to reach step 5. A move is 1 or 2 steps, so the last move must have started on step 4 or step 3. There is no other way to land on step 5.

- Every way to reach step 4 becomes a way to reach step 5 when you add a move of 1. That's 5 ways.
- Every way to reach step 3 becomes a way to reach step 5 when you add a move of 2. That's 3 ways.

The two groups never overlap, because they end with a different move. So step 5 can be reached in 5 + 3 = 8 ways.

The same is true for any step: `ways(n) = ways(n - 1) + ways(n - 2)`. If you know the counts for the two steps below, you know the count for this one.

You need somewhere to start. There is 1 way to climb zero steps, which is to stay where you are. It sounds like a trick, but it's what makes step 2 come out right: one way from step 1, plus one way straight from the bottom.

<Steps title="Counting the ways to climb 5 steps" frames={[
  { text: 'The number under each box is the step. There is 1 way to be at the bottom, step 0: you have not moved yet.', rows: [{ label: 'Ways', cells: [1,null,null,null,null,null], indexes: true, done: [0] }] },
  { text: 'You can only reach step 1 from step 0, so it also has 1 way.', rows: [{ label: 'Ways', cells: [1,1,null,null,null,null], indexes: true, done: [0], on: [1] }], values: { 'step 1': '1 + 0 = 1' } },
  { text: 'You can reach step 2 from step 1 or straight from step 0. Add their counts: 1 + 1 = 2.', rows: [{ label: 'Ways', cells: [1,1,2,null,null,null], indexes: true, done: [0,1], on: [2] }], values: { 'step 2': '1 + 1 = 2' } },
  { text: 'Step 3 adds the counts for steps 2 and 1: 2 + 1 = 3.', rows: [{ label: 'Ways', cells: [1,1,2,3,null,null], indexes: true, done: [1,2], on: [3] }], values: { 'step 3': '2 + 1 = 3' } },
  { text: 'Step 4 adds the counts for steps 3 and 2: 3 + 2 = 5.', rows: [{ label: 'Ways', cells: [1,1,2,3,5,null], indexes: true, done: [2,3], on: [4] }], values: { 'step 4': '3 + 2 = 5' } },
  { text: 'Step 5 adds the counts for steps 4 and 3: 5 + 3 = 8. There are 8 ways to climb 5 steps.', rows: [{ label: 'Ways', cells: [1,1,2,3,5,8], indexes: true, done: [3,4], on: [5] }], values: { 'step 5': '5 + 3 = 8' } }
]} />

There are four ways to write this in code: plain recursion, recursion with a memo, a table, and two variables. Each one is a small change from the one before it.

## Recursive solution

The rule goes straight into code. The recursion stops at step 1 and step 0, which have one way each.

<CodeTabs name="recursion">

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        if n <= 1:
            return 1
        return self.climbStairs(n - 1) + self.climbStairs(n - 2)
```

```java
class Solution {
    public int climbStairs(int n) {
        if (n <= 1) {
            return 1;
        }
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
}
```

```cpp
class Solution {
public:
    int climbStairs(int n) {
        if (n <= 1) {
            return 1;
        }
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
};
```

```javascript
function climbStairs(n) {
  if (n <= 1) return 1;
  return climbStairs(n - 1) + climbStairs(n - 2);
}
```

</CodeTabs>

It gives the right answer, but it solves the same steps over and over. LeetCode goes up to `n = 45`, and that takes more than 3.6 billion calls. Expect "Time Limit Exceeded".

## Memoization (top-down) solution

Look at the calls for 4 steps. Step 2 is needed twice, once by step 4 and once by step 3, and the plain recursion works it out from the start both times. Those repeats are called overlapping subproblems. Save each answer when you first get it, and the second time is just a lookup.

<Steps title="The calls for 4 steps, with and without a memo" frames={[
  { text: 'Every call asks for the two steps below it. Without a memo, 4 steps takes 9 calls.', tree: { nodes: [4,3,2,2,1,1,0,1,0] }, values: { calls: 9 } },
  { text: 'Step 2 is worked out twice, once under step 3 and once under step 4. On a taller staircase, whole branches repeat like this.', tree: { nodes: [4,3,2,2,1,1,0,1,0], on: [2,3] }, values: { calls: 9 } },
  { text: 'With a memo, step 2 is solved on the left first and its answer, 2, is saved.', tree: { nodes: [4,3,2,2,1,1,0,1,0], done: [3], notes: { 3: 'saved: 2' } }, values: { memo: 'step 2 = 2' } },
  { text: 'When step 4 asks for step 2 again, the answer comes from the memo. The two calls below it never happen, so 7 calls are enough.', tree: { nodes: [4,3,2,2,1,1,0,1,0], done: [3], on: [2], off: [5,6], notes: { 2: 'from memo' } }, values: { calls: 7 } }
]} />

<CodeTabs name="memoization">

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        memo = {0: 1, 1: 1}

        def ways(step):
            if step not in memo:
                memo[step] = ways(step - 1) + ways(step - 2)
            return memo[step]

        return ways(n)
```

```java
class Solution {
    public int climbStairs(int n) {
        return ways(n, new int[n + 1]);
    }

    private int ways(int step, int[] memo) {
        if (step <= 1) {
            return 1;
        }
        // Every real count is at least 1, so 0 means "not solved yet".
        if (memo[step] == 0) {
            memo[step] = ways(step - 1, memo) + ways(step - 2, memo);
        }
        return memo[step];
    }
}
```

```cpp
class Solution {
public:
    int climbStairs(int n) {
        vector<int> memo(n + 1, 0);
        return ways(n, memo);
    }

private:
    int ways(int step, vector<int>& memo) {
        if (step <= 1) {
            return 1;
        }
        // Every real count is at least 1, so 0 means "not solved yet".
        if (memo[step] == 0) {
            memo[step] = ways(step - 1, memo) + ways(step - 2, memo);
        }
        return memo[step];
    }
};
```

```javascript
function climbStairs(n) {
  const memo = new Map([[0, 1], [1, 1]]);

  function ways(step) {
    if (!memo.has(step)) memo.set(step, ways(step - 1) + ways(step - 2));
    return memo.get(step);
  }

  return ways(n);
}
```

</CodeTabs>

## Bottom-up solution with a table

You know you'll need every step from 0 to `n`, so skip the recursion and fill them in from the bottom. This is the first drawing on this page, written as code.

<CodeTabs name="table">

```python
class Solution:
    def climbStairs(self, n: int) -> int:
        ways = [1] * (n + 1)
        for step in range(2, n + 1):
            ways[step] = ways[step - 1] + ways[step - 2]
        return ways[n]
```

```java
class Solution {
    public int climbStairs(int n) {
        int[] ways = new int[n + 1];
        Arrays.fill(ways, 1);
        for (int step = 2; step <= n; step++) {
            ways[step] = ways[step - 1] + ways[step - 2];
        }
        return ways[n];
    }
}
```

```cpp
class Solution {
public:
    int climbStairs(int n) {
        vector<int> ways(n + 1, 1);
        for (int step = 2; step <= n; step++) {
            ways[step] = ways[step - 1] + ways[step - 2];
        }
        return ways[n];
    }
};
```

```javascript
function climbStairs(n) {
  const ways = new Array(n + 1).fill(1);
  for (let step = 2; step <= n; step++) {
    ways[step] = ways[step - 1] + ways[step - 2];
  }
  return ways[n];
}
```

</CodeTabs>

The last change is to notice that each step only reads the two before it. Keep those two numbers and drop the rest of the table, and you have the [constant space code at the top](#leetcode-70-solution).

## Climbing stairs with 1, 2, or 3 steps

This is a common follow-up, and it's the version in the course. The board has a length, and a piece moves 1, 2, or 3 spots at a time.

Start from the end again. If the board has 100 spots, the last jump must have come from 99, 98, or 97.

<Picture src="/images/board-100.png" alt="A board with spots 0 to 100. Three arrows land on spot 100: from 99 with a jump of 1, from 98 with a jump of 2, and from 97 with a jump of 3." width={1500} height={396} />

So add three counts instead of two: `ways(n) = ways(n - 1) + ways(n - 2) + ways(n - 3)`. Here it is for a board of 4. Take every way to reach spots 1, 2, and 3, and add the jump that finishes the board.

<Picture src="/images/sum-of-moves.png" alt="Reaching spot 4 of a board. From spot 1, a jump of 3 gives one path. From spot 2, a jump of 2 gives two paths. From spot 3, a jump of 1 gives four paths. That is 7 paths in total." width={1906} height={1168} />

That's 1 + 2 + 4 = 7 ways. You don't need to add anything for passing through the spots in between. The 4 ways to reach spot 3 already include the ones that went through spots 1 and 2.

Repeated work is worse here, because every call splits in three. In the calls for a board of 5, everything blue has already been worked out.

<Picture src="/images/three-moves-recursive-tree.png" credit="VisuAlgo" alt="The tree of calls for a board of 5 with jumps of 1, 2 and 3. Each call splits in three. The counts are 13 for 5, 7 for 4, 4 for 3, 2 for 2 and 1 for 1. The second 3, and most of the 2s and 1s, are repeats marked blue." width={2038} height={1301} />

The [solution in 10 languages](#solution-for-moves-of-1-2-or-3-in-10-languages) above solves this version by keeping the last three counts.

If the interviewer lets you take any set of moves, loop over the moves. This version covers 1 and 2, 1 to 3, or something like 1, 3, and 5.

<CodeTabs name="any-moves">

```python
class Solution:
    def countWays(self, n: int, moves: List[int]) -> int:
        ways = [1] + [0] * n
        for step in range(1, n + 1):
            for move in moves:
                if move <= step:
                    ways[step] += ways[step - move]
        return ways[n]
```

```java
class Solution {
    public int countWays(int n, int[] moves) {
        int[] ways = new int[n + 1];
        ways[0] = 1;
        for (int step = 1; step <= n; step++) {
            for (int move : moves) {
                if (move <= step) {
                    ways[step] += ways[step - move];
                }
            }
        }
        return ways[n];
    }
}
```

```cpp
class Solution {
public:
    int countWays(int n, vector<int>& moves) {
        vector<int> ways(n + 1, 0);
        ways[0] = 1;
        for (int step = 1; step <= n; step++) {
            for (int move : moves) {
                if (move <= step) {
                    ways[step] += ways[step - move];
                }
            }
        }
        return ways[n];
    }
};
```

```javascript
function countWays(n, moves) {
  const ways = new Array(n + 1).fill(0);
  ways[0] = 1;
  for (let step = 1; step <= n; step++) {
    for (const move of moves) {
      if (move <= step) ways[step] += ways[step - move];
    }
  }
  return ways[n];
}
```

</CodeTabs>

Use these counts to check your own code:

<table>
  <thead><tr><th>n</th><th>Moves of 1 or 2</th><th>Moves of 1, 2, or 3</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>1</td><td>1</td></tr>
    <tr><td>2</td><td>2</td><td>2</td></tr>
    <tr><td>3</td><td>3</td><td>4</td></tr>
    <tr><td>4</td><td>5</td><td>7</td></tr>
    <tr><td>5</td><td>8</td><td>13</td></tr>
    <tr><td>6</td><td>13</td><td>24</td></tr>
    <tr><td>10</td><td>89</td><td>274</td></tr>
  </tbody>
</table>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th></tr></thead>
  <tbody>
    <tr><td>Plain recursion, moves of 1 or 2</td><td>O(2^n)</td><td>O(n) call stack</td></tr>
    <tr><td>Plain recursion, moves of 1, 2, or 3</td><td>O(3^n)</td><td>O(n) call stack</td></tr>
    <tr><td>Memoization</td><td>O(n)</td><td>O(n) memo and call stack</td></tr>
    <tr><td>Bottom-up table</td><td>O(n)</td><td>O(n)</td></tr>
    <tr><td>Two or three variables</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Any set of k moves</td><td>O(n × k)</td><td>O(n)</td></tr>
  </tbody>
</table>

In the plain recursion, each call makes two more and the calls go n deep, so there are at most 2^n of them. The exact growth is about 1.6 times per step, the same as the Fibonacci numbers. O(2^n) is a correct upper limit, and it's the usual answer.

The other versions work out each step once, with one addition.

## Common mistakes

- **Saying there are 0 ways to climb 0 steps.** Then step 2 comes out as 1 instead of 2, and every count after it is wrong. Doing nothing is one way.
- **Adding 1 for the last move.** You are counting ways, not moves. A way to reach step 4 is still one way after you add a move to it. ([Coin Change](/course/vending-machine/walkthrough) does add 1, because it counts coins.)
- **Counting 1 + 2 and 2 + 1 as the same way.** They're different here. If you move the loop over `moves` to the outside in the code for any set of moves, you count each combination once, and 4 steps gives 3 instead of 5.
- **Overwriting a variable you still need.** Work out the new count first, then shift the old ones back.
- **Running out of room in an `int`.** With moves of 1 or 2, `n = 45` is the last count that fits in a signed 32-bit integer, and that's where LeetCode stops. With moves of 1, 2, or 3, the count is already too big at `n = 37`. Use a 64-bit type past that.

## Questions people ask

### Is Climbing Stairs the same as Fibonacci?

Yes, shifted by one. The counts are 1, 2, 3, 5, 8, 13, and each is the sum of the two before it. If you number the Fibonacci sequence 1, 1, 2, 3, 5, then `ways(n)` is Fibonacci number n + 1. With moves of 1, 2, or 3, each count is the sum of three, which is called the Tribonacci sequence.

### Can you solve it faster than O(n)?

Yes. Fibonacci numbers can be computed by raising a 2 by 2 matrix to the nth power, and repeated squaring does that in O(log n) multiplications. There is also a formula with the golden ratio, but ordinary floating point numbers start rounding to the wrong answer at around n = 70. For `n` up to 45, neither is worth the extra code. Mention it if you're asked.

### What is Min Cost Climbing Stairs?

It's LeetCode 746. Each step has a price, and you want the cheapest way to the top. The last move still comes from one or two steps below, but you take the cheaper of the two instead of adding them. That makes it closer to [House Robber](/course/steal-packages/walkthrough).

### Should I use recursion or a loop?

Start with the recursion if it helps you find the rule, then say why it's slow and move to the loop. The loop with two variables is the shortest version and uses the least memory.

## What to practice next

- [House Robber](/course/steal-packages/walkthrough) looks back one and two places too, but has to choose between them.
- [Coin Change](/course/vending-machine/walkthrough) loops over a list of moves in the same way, and looks for the fewest instead of counting them all.
- [Memoization](/course/memoization) explains how to save answers in a recursive function.
- [The dynamic programming visualizer](/tools/dynamic-programming-visualizer#climbing-stairs) fills in the table for this problem one step at a time.
