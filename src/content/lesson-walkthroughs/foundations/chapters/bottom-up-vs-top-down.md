## Memoization vs. tabulation

Memoization is the top-down way to save answers, and tabulation is the bottom-up way. The rule that builds one answer from smaller ones is the same in both. What changes is where you start and who keeps track of the order.

<table>
  <thead><tr><th></th><th>Top-down (memoization)</th><th>Bottom-up (tabulation)</th></tr></thead>
  <tbody>
    <tr><td>Starts from</td><td>The question you were asked</td><td>The smallest cases</td></tr>
    <tr><td>Written with</td><td>Recursion and saved answers</td><td>A loop and a table</td></tr>
    <tr><td>Order of the work</td><td>The recursion finds it for you</td><td>You have to work it out</td></tr>
    <tr><td>Solves</td><td>Only the subproblems it needs</td><td>Usually every subproblem up to the answer</td></tr>
    <tr><td>Time</td><td>Number of subproblems × work for each</td><td>The same, with less overhead because there are no function calls</td></tr>
    <tr><td>Space</td><td>The saved answers and the call stack</td><td>The table, which you can often shrink</td></tr>
    <tr><td>Goes wrong when</td><td>The recursion gets too deep</td><td>You read an entry before it's filled in</td></tr>
    <tr><td>Pick it when</td><td>You already see the recursion, or many subproblems are never needed</td><td>The input is large, or you want to save memory</td></tr>
  </tbody>
</table>

## One problem solved both ways

Min Cost Climbing Stairs (LeetCode 746) is small enough to see the whole thing. Every stair has a cost, and you pay it when you leave that stair. Each time you pay, you climb one or two stairs. You can start on stair 0 or stair 1. What is the least you can pay to get past the last stair?

Think about how you arrive at a stair. You came from one stair below or from two below, and you paid the cost of the stair you left. So the cheapest way to reach a stair is the smaller of:

- the cheapest way to reach the stair one below, plus that stair's cost
- the cheapest way to reach the stair two below, plus that stair's cost

Stairs 0 and 1 cost nothing to reach, because you can start on either one. With costs `[10, 15, 20, 5]`, the top is position 4.

<Steps title="The same table, filled from both directions" frames={[
  { text: 'Top-down starts with the question: what is the cheapest way to reach position 4? We only know that positions 0 and 1 are free.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5] }, { label: 'Best', cells: [0, 0, '', '', '?'], indexes: true, done: [0, 1], on: [4] }], values: { waiting: '4' } },
  { text: 'Position 4 needs positions 3 and 2. It asks for 3 first, and waits.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5] }, { label: 'Best', cells: [0, 0, '', '?', '?'], indexes: true, done: [0, 1], on: [3] }], values: { waiting: '4, 3' } },
  { text: 'Position 3 needs positions 2 and 1. It asks for 2 first, and waits too.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5] }, { label: 'Best', cells: [0, 0, '?', '?', '?'], indexes: true, done: [0, 1], on: [2] }], values: { waiting: '4, 3, 2' } },
  { text: 'Position 2 needs positions 1 and 0, which we know. From 1 it costs 0 + 15, and from 0 it costs 0 + 10. Save 10.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [0] }, { label: 'Best', cells: [0, 0, 10, '?', '?'], indexes: true, done: [0, 1], on: [2] }], values: { waiting: '4, 3' } },
  { text: 'Back to position 3. From 2 it costs 10 + 20, and from 1 it costs 0 + 15. Save 15.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [1] }, { label: 'Best', cells: [0, 0, 10, 15, '?'], indexes: true, done: [0, 1, 2], on: [3] }], values: { waiting: '4' } },
  { text: 'Back to position 4. From 3 it costs 15 + 5. From 2 it costs 10 + 20, using the 10 we saved. The answer is 20.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [3] }, { label: 'Best', cells: [0, 0, 10, 15, 20], indexes: true, done: [0, 1, 2, 3], on: [4] }], values: { waiting: 'nothing' } },
  { text: 'Now bottom-up. Start at the other end, with the two positions we know.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5] }, { label: 'Best', cells: [0, 0, '', '', ''], indexes: true, done: [0, 1] }] },
  { text: 'Position 2 is the smaller of 0 + 15 and 0 + 10. Write 10.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [0] }, { label: 'Best', cells: [0, 0, 10, '', ''], indexes: true, done: [0, 1], on: [2] }] },
  { text: 'Position 3 is the smaller of 10 + 20 and 0 + 15. Write 15.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [1] }, { label: 'Best', cells: [0, 0, 10, 15, ''], indexes: true, done: [0, 1, 2], on: [3] }] },
  { text: 'Position 4 is the smaller of 15 + 5 and 10 + 20. The answer is 20. The entries were filled in the same order as before, without the trip down first.', rows: [{ label: 'Cost', cells: [10, 15, 20, 5], on: [3] }, { label: 'Best', cells: [0, 0, 10, 15, 20], indexes: true, done: [0, 1, 2, 3], on: [4] }] }
]} />

### Top-down with memoization

<CodeTabs name="top-down">

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        memo = {0: 0, 1: 0}

        def cheapest(stair):
            if stair not in memo:
                memo[stair] = min(
                    cheapest(stair - 1) + cost[stair - 1],
                    cheapest(stair - 2) + cost[stair - 2],
                )
            return memo[stair]

        return cheapest(len(cost))
```

```java
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        return cheapest(cost.length, cost, new Integer[cost.length + 1]);
    }

    private int cheapest(int stair, int[] cost, Integer[] memo) {
        if (stair < 2) {
            return 0;
        }
        if (memo[stair] == null) {
            memo[stair] = Math.min(
                cheapest(stair - 1, cost, memo) + cost[stair - 1],
                cheapest(stair - 2, cost, memo) + cost[stair - 2]);
        }
        return memo[stair];
    }
}
```

```cpp
class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        vector<int> memo(cost.size() + 1, -1);
        return cheapest(cost.size(), cost, memo);
    }

private:
    int cheapest(int stair, vector<int>& cost, vector<int>& memo) {
        if (stair < 2) {
            return 0;
        }
        if (memo[stair] == -1) {
            memo[stair] = min(
                cheapest(stair - 1, cost, memo) + cost[stair - 1],
                cheapest(stair - 2, cost, memo) + cost[stair - 2]);
        }
        return memo[stair];
    }
};
```

```javascript
function minCostClimbingStairs(cost) {
  const memo = new Map([[0, 0], [1, 0]]);

  function cheapest(stair) {
    if (!memo.has(stair)) {
      memo.set(
        stair,
        Math.min(
          cheapest(stair - 1) + cost[stair - 1],
          cheapest(stair - 2) + cost[stair - 2],
        ),
      );
    }
    return memo.get(stair);
  }

  return cheapest(cost.length);
}
```

</CodeTabs>

### Bottom-up with a table

<CodeTabs name="bottom-up">

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        cheapest = [0] * (len(cost) + 1)
        for stair in range(2, len(cost) + 1):
            cheapest[stair] = min(
                cheapest[stair - 1] + cost[stair - 1],
                cheapest[stair - 2] + cost[stair - 2],
            )
        return cheapest[len(cost)]
```

```java
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int[] cheapest = new int[cost.length + 1];
        for (int stair = 2; stair <= cost.length; stair++) {
            cheapest[stair] = Math.min(
                cheapest[stair - 1] + cost[stair - 1],
                cheapest[stair - 2] + cost[stair - 2]);
        }
        return cheapest[cost.length];
    }
}
```

```cpp
class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int n = cost.size();
        vector<int> cheapest(n + 1, 0);
        for (int stair = 2; stair <= n; stair++) {
            cheapest[stair] = min(
                cheapest[stair - 1] + cost[stair - 1],
                cheapest[stair - 2] + cost[stair - 2]);
        }
        return cheapest[n];
    }
};
```

```javascript
function minCostClimbingStairs(cost) {
  const cheapest = new Array(cost.length + 1).fill(0);
  for (let stair = 2; stair <= cost.length; stair++) {
    cheapest[stair] = Math.min(
      cheapest[stair - 1] + cost[stair - 1],
      cheapest[stair - 2] + cost[stair - 2],
    );
  }
  return cheapest[cost.length];
}
```

</CodeTabs>

Both versions take O(n) time and O(n) space.

### Bottom-up without the table

Each entry only looks at the two before it, so you can keep those two and drop the rest. Now the space is O(1). Top-down can't do this, because its call stack is O(n) no matter what you save.

<CodeTabs name="two-variables">

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        two_below = one_below = 0
        for stair in range(2, len(cost) + 1):
            cheapest = min(one_below + cost[stair - 1], two_below + cost[stair - 2])
            two_below, one_below = one_below, cheapest
        return one_below
```

```java
class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int twoBelow = 0;
        int oneBelow = 0;
        for (int stair = 2; stair <= cost.length; stair++) {
            int cheapest = Math.min(oneBelow + cost[stair - 1], twoBelow + cost[stair - 2]);
            twoBelow = oneBelow;
            oneBelow = cheapest;
        }
        return oneBelow;
    }
}
```

```cpp
class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int twoBelow = 0;
        int oneBelow = 0;
        for (int stair = 2; stair <= (int)cost.size(); stair++) {
            int cheapest = min(oneBelow + cost[stair - 1], twoBelow + cost[stair - 2]);
            twoBelow = oneBelow;
            oneBelow = cheapest;
        }
        return oneBelow;
    }
};
```

```javascript
function minCostClimbingStairs(cost) {
  let twoBelow = 0;
  let oneBelow = 0;
  for (let stair = 2; stair <= cost.length; stair++) {
    const cheapest = Math.min(oneBelow + cost[stair - 1], twoBelow + cost[stair - 2]);
    twoBelow = oneBelow;
    oneBelow = cheapest;
  }
  return oneBelow;
}
```

</CodeTabs>

You can only shrink the table when you need the final number and nothing else. If you also have to say which stairs you used, keep the whole table so you can walk back through it.

## How to turn top-down into bottom-up

1. **Make a table with one index for each input of the recursive function.** `cheapest(stair)` becomes `cheapest[stair]`. A function with two inputs becomes a grid.
2. **Fill in the base cases.** They are the values the recursion returned without calling itself.
3. **Find the order.** Look at which entries each one reads, and loop so that those are filled in first. Here every entry reads smaller stairs, so count up.
4. **Copy the rule into the loop** and change each recursive call to a table lookup.
5. **Return the entry you used to call first.** Here that's `cheapest[len(cost)]`.

## When top-down does less work

Say your coins are 5 and 10 and you need to make 100. A bottom-up loop fills in every amount from 1 to 100. Top-down starts at 100 and takes away 5 or 10, so it only ever sees multiples of 5. That's 21 amounts, counting 0 and 100.

In the worst case both do the same work. Add a coin of 1, and top-down visits every amount too. [Coin Change](/course/vending-machine/walkthrough) has both versions in full.

## Which one should you use in an interview?

Start with the one that lets you explain the rule. For most people that's top-down: write the recursion, then add a memo. It's correct, and it already has the better time complexity.

Then say what could go wrong. "This goes n calls deep, so a large input could overflow the stack. I can turn it into a loop." If your interviewer wants that, follow the five steps above. If the loop is clear to you from the start, go straight to bottom-up.

## Common mistakes

- **Calling plain recursion top-down dynamic programming.** Without saved answers, it solves the same subproblems again and again. The memo is what makes it dynamic programming.
- **Filling the table in the wrong order.** If an entry reads a larger index, such as `best[i + 1]`, the loop has to count down.
- **Making the table one entry too short.** For answers from 0 to n you need n + 1 entries.
- **Forgetting small inputs.** With `table[1] = 1` as a base case, `n = 0` crashes in Java, because the table has only one entry.
- **Going too deep with top-down.** Python stops at about 1,000 nested calls by default. An input of 1,000 stairs is already enough to break the top-down version above.

## Questions people ask

### Is top-down or bottom-up faster?

They usually have the same Big O. Bottom-up tends to be a little faster in practice, because a loop costs less than function calls and lookups. Top-down can win when it skips a lot of subproblems, as in the example with coins of 5 and 10.

### Is memoization top-down or bottom-up?

Top-down. You start from the full question, recurse, and save each answer on the way back. Filling in a table from the smallest case is called tabulation.

### Is bottom-up always iterative?

In practice, yes. You go through the subproblems in a known order, and a loop is the natural way to do that.

### Can every top-down solution be written bottom-up?

Yes. If the recursion ever finishes, no subproblem depends on itself, so there is an order in which each one comes after the ones it needs. Sometimes that order is awkward to write as a loop, for example on a tree. Then top-down is the better choice.

## What to practice next

1. [Climbing Stairs](/course/three-moves/walkthrough) goes from recursion to a memo to a table on the simplest rule there is.
2. [House Robber](/course/steal-packages/walkthrough) ends with two variables, like the code above.
3. [Coin Change](/course/vending-machine/walkthrough) needs the whole table, because it can look back as far as its largest coin.
4. [Robot in a Grid](/course/robot-maze/walkthrough) has a table with rows and columns.

To watch the bottom-up order, step through a table in the [dynamic programming visualizer](/tools/dynamic-programming-visualizer). For top-down, open the [recursion visualizer with its memo on](/tools/recursion-visualizer#memo).
