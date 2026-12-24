## How to solve a dynamic programming problem

The code above finds the fewest coins that add up to an amount. Here is how you'd get to it from a blank page, with coins `[1, 3, 4]` and amount 6. The same five steps work for most dynamic programming questions.

1. **Ask what the last choice could have been.** The last coin you add is a 1, a 3, or a 4. So just before it, you had 5, 3, or 2. Those are smaller versions of the same question.
2. **Say what one saved answer means.** Here, `best[value]` is the fewest coins that add up to `value`. If you can't finish the sentence "`best[value]` is ...", you aren't ready to write code.
3. **Write the rule.** `best[value]` is 1 plus the smallest `best[value - coin]`, over every coin that fits.
4. **Fill in what you know already.** Zero coins make 0, so `best[0] = 0`. Mark everything else as impossible until you find a way to make it.
5. **Pick an order, and find where the answer ends up.** Each value looks back at smaller values, so count up from 1. The answer is `best[amount]`.

This is the finished table:

<table>
  <thead><tr><th>Value</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead>
  <tbody>
    <tr><td>Fewest coins</td><td>0</td><td>1</td><td>2</td><td>1</td><td>1</td><td>2</td><td>2</td></tr>
  </tbody>
</table>

Look at how 6 got its answer. A last coin of 1 leaves 5, which takes 2 coins. A last coin of 3 leaves 3, which takes 1. A last coin of 4 leaves 2, which takes 2. The smallest is 1, so 6 takes 2 coins: 3 + 3.

Taking the biggest coin first would give you 4 + 1 + 1, which is three. That's why you compare every option.

## Knapsack step by step

The knapsack picture above has four items and a bag that holds a weight of 5. You can use each item once. For every item there are two choices:

- **Skip it.** The best value is whatever the earlier items gave you for a bag of this size.
- **Take it.** You get its value, plus the best the earlier items can do with the space that's left.

Write down the larger one. Both choices only read the row above, so each row can be filled as soon as the one before it is done.

<Steps title="The most value in a bag that holds 5" frames={[
  { text: 'The columns are bag sizes from 0 to 5. With no items to choose from, every bag is worth 0.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0], done: [0, 1, 2, 3, 4, 5] }, { label: 'Item 1', cells: ['', '', '', '', '', ''] }, { label: 'Item 2', cells: ['', '', '', '', '', ''] }, { label: 'Item 3', cells: ['', '', '', '', '', ''] }, { label: 'Item 4', cells: ['', '', '', '', '', ''], indexes: true }] },
  { text: 'Item 1 weighs 5 and is worth 60. It only fits in the bag of size 5, so that is the only box that changes.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0] }, { label: 'Item 1', cells: [0, 0, 0, 0, 0, 60], on: [5] }, { label: 'Item 2', cells: ['', '', '', '', '', ''] }, { label: 'Item 3', cells: ['', '', '', '', '', ''] }, { label: 'Item 4', cells: ['', '', '', '', '', ''], indexes: true }], values: { weight: 5, value: 60 } },
  { text: 'Item 2 weighs 3 and is worth 50. It fits in sizes 3 and 4, which were empty, so take it. In size 5, taking it gives 50 and skipping it keeps 60. Keep 60.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0] }, { label: 'Item 1', cells: [0, 0, 0, 0, 0, 60], done: [5] }, { label: 'Item 2', cells: [0, 0, 0, 50, 50, 60], on: [3, 4, 5] }, { label: 'Item 3', cells: ['', '', '', '', '', ''] }, { label: 'Item 4', cells: ['', '', '', '', '', ''], indexes: true }], values: { weight: 3, value: 50 } },
  { text: 'Item 3 weighs 4 and is worth 70. That beats the 50 in size 4 and the 60 in size 5, so take it in both.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0] }, { label: 'Item 1', cells: [0, 0, 0, 0, 0, 60] }, { label: 'Item 2', cells: [0, 0, 0, 50, 50, 60], done: [4, 5] }, { label: 'Item 3', cells: [0, 0, 0, 50, 70, 70], on: [4, 5] }, { label: 'Item 4', cells: ['', '', '', '', '', ''], indexes: true }], values: { weight: 4, value: 70 } },
  { text: 'Item 4 weighs 2 and is worth 30. It fills size 2, which was empty. In sizes 3 and 4 it would only give 30, so skip it there.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0] }, { label: 'Item 1', cells: [0, 0, 0, 0, 0, 60] }, { label: 'Item 2', cells: [0, 0, 0, 50, 50, 60] }, { label: 'Item 3', cells: [0, 0, 0, 50, 70, 70], done: [3, 4] }, { label: 'Item 4', cells: [0, 0, 30, 50, 70, ''], indexes: true, on: [2, 3, 4] }], values: { weight: 2, value: 30 } },
  { text: 'In size 5, skipping item 4 keeps 70. Taking it gives 30 and leaves a space of 3, and the row above says a bag of 3 is worth 50. 30 + 50 = 80, so take it. The answer is 80, from items 2 and 4.', rows: [{ label: 'None', cells: [0, 0, 0, 0, 0, 0] }, { label: 'Item 1', cells: [0, 0, 0, 0, 0, 60] }, { label: 'Item 2', cells: [0, 0, 0, 50, 50, 60] }, { label: 'Item 3', cells: [0, 0, 0, 50, 70, 70], done: [3, 5] }, { label: 'Item 4', cells: [0, 0, 30, 50, 70, 80], indexes: true, on: [5] }], values: { skip: 70, take: '30 + 50 = 80' } }
]} />

The [dynamic programming visualizer](/tools/dynamic-programming-visualizer) fills in this table one cell at a time, with your own weights and values.

Item 3 looks like the best deal, because it's worth the most and has the most value for its weight. Take it first and nothing else fits, so you end up with 70. The table finds 80.

<CodeTabs name="knapsack">

```python
def knapsack(weights, values, capacity):
    # best[i][size] is the most value you can get from the first i items
    # in a bag that holds this size.
    best = [[0] * (capacity + 1) for _ in range(len(weights) + 1)]
    for i in range(1, len(weights) + 1):
        weight, value = weights[i - 1], values[i - 1]
        for size in range(capacity + 1):
            best[i][size] = best[i - 1][size]
            if weight <= size:
                take = best[i - 1][size - weight] + value
                best[i][size] = max(best[i][size], take)
    return best[len(weights)][capacity]
```

```java
class Solution {
    public int knapsack(int[] weights, int[] values, int capacity) {
        // best[i][size] is the most value you can get from the first i items
        // in a bag that holds this size.
        int[][] best = new int[weights.length + 1][capacity + 1];
        for (int i = 1; i <= weights.length; i++) {
            int weight = weights[i - 1];
            int value = values[i - 1];
            for (int size = 0; size <= capacity; size++) {
                best[i][size] = best[i - 1][size];
                if (weight <= size) {
                    int take = best[i - 1][size - weight] + value;
                    best[i][size] = Math.max(best[i][size], take);
                }
            }
        }
        return best[weights.length][capacity];
    }
}
```

```cpp
class Solution {
public:
    int knapsack(vector<int>& weights, vector<int>& values, int capacity) {
        int n = weights.size();
        // best[i][size] is the most value you can get from the first i items
        // in a bag that holds this size.
        vector<vector<int>> best(n + 1, vector<int>(capacity + 1, 0));
        for (int i = 1; i <= n; i++) {
            int weight = weights[i - 1];
            int value = values[i - 1];
            for (int size = 0; size <= capacity; size++) {
                best[i][size] = best[i - 1][size];
                if (weight <= size) {
                    int take = best[i - 1][size - weight] + value;
                    best[i][size] = max(best[i][size], take);
                }
            }
        }
        return best[n][capacity];
    }
};
```

```javascript
function knapsack(weights, values, capacity) {
  // best[i][size] is the most value you can get from the first i items
  // in a bag that holds this size.
  const best = Array.from({ length: weights.length + 1 }, () => new Array(capacity + 1).fill(0));
  for (let i = 1; i <= weights.length; i++) {
    const weight = weights[i - 1];
    const value = values[i - 1];
    for (let size = 0; size <= capacity; size++) {
      best[i][size] = best[i - 1][size];
      if (weight <= size) {
        const take = best[i - 1][size - weight] + value;
        best[i][size] = Math.max(best[i][size], take);
      }
    }
  }
  return best[weights.length][capacity];
}
```

</CodeTabs>

## Time and space complexity of dynamic programming

Multiply the number of subproblems by the work each one takes. The space is the number of answers you keep. Top-down also needs room for the call stack.

<table>
  <thead><tr><th>Problem</th><th>Subproblems</th><th>Work for each</th><th>Time</th><th>Space for the table</th></tr></thead>
  <tbody>
    <tr><td>Fibonacci</td><td>n</td><td>One addition</td><td>O(n)</td><td>O(n), or O(1) with two variables</td></tr>
    <tr><td>Fewest coins</td><td>One per value up to the amount</td><td>Try every coin</td><td>O(amount × coins)</td><td>O(amount)</td></tr>
    <tr><td>Knapsack</td><td>One per item and bag size</td><td>Compare two choices</td><td>O(items × capacity)</td><td>O(items × capacity), or O(capacity) with one row</td></tr>
    <tr><td>Paths in an m by n grid</td><td>One per cell</td><td>One addition</td><td>O(m × n)</td><td>O(m × n), or O(n) with one row</td></tr>
  </tbody>
</table>

For coins and knapsack, the time depends on how large the number is as well as how long the list is. Three coins and an amount of a billion is still a billion entries.

## Dynamic programming vs. other approaches

<table>
  <thead><tr><th>Approach</th><th>How it works</th><th>Use it when</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td>Dynamic programming</td><td>Solves each smaller problem once and compares the saved answers</td><td>Smaller problems repeat, and no single choice is always safe</td><td>Coin Change</td></tr>
    <tr><td>[Greedy](/patterns/greedy-algorithms)</td><td>Takes the best-looking choice and never goes back</td><td>You can show that choice is always safe</td><td>Fitting the most meetings in one room</td></tr>
    <tr><td>Divide and conquer</td><td>Splits the problem into separate parts and joins the results</td><td>The parts don't repeat</td><td>Merge sort</td></tr>
    <tr><td>[Backtracking](/patterns/backtracking)</td><td>Builds each full answer and undoes choices that fail</td><td>You need every solution written out</td><td>All permutations of a word</td></tr>
  </tbody>
</table>

Two clues point to dynamic programming in an interview. The question asks for one value, such as the most, the fewest, how many ways, or whether something is possible. And when you write the plain recursion, the same inputs come up more than once.

## Common mistakes

- **Starting with the table.** The table comes last. Work out the meaning of one entry and the rule first, on paper, with a small example.
- **Trusting the biggest or best-looking choice.** Coins `[1, 3, 4]` with amount 6 is a quick test that breaks it.
- **Getting the smallest case wrong.** When you want the fewest coins, `best[0]` is 0. When you count ways, there is 1 way to make 0, which is to use nothing. Start that at 0 and every answer comes out as 0.
- **Mixing up "impossible" and 0.** With only a coin of 2, you can't make 3. Mark it with a value that no real answer can have, and turn it into -1 at the end.
- **Using a knapsack item twice.** If you save space by keeping a single row, go through the sizes from large to small. Going up reads boxes that already include this item.

## Questions people ask

### Why is it called dynamic programming?

The name says little about how it works. Richard Bellman came up with it around 1950, when "programming" meant planning, as in making a schedule. He wrote later that he picked "dynamic" because the problems unfold in stages, and because it was "something not even a Congressman could object to".

### Is dynamic programming just recursion with memoization?

That's one of the two ways to do it, called top-down. The other is bottom-up, where a loop fills in a table and there's no recursion at all. [Top-down vs. bottom-up](/course/bottom-up-vs-top-down) shows the same problem solved both ways.

### What does dp[i] mean?

`dp` is a common name for the array of saved answers, and `dp[i]` is the answer to subproblem number `i`. What that means is up to you and depends on the problem. A name like `best` or `ways` is easier for your interviewer to follow.

### How do you get the actual items, not only the best value?

Walk back through the table from the last entry. In the knapsack, compare each box with the one above it. If they're the same, you didn't need that item. If they're different, you took it, so subtract its weight from the size and move up a row.

### Where is dynamic programming used in real life?

It's used to line up DNA sequences, to count how many edits turn one word into another when suggesting a spelling, and to find the shortest routes between every pair of places on a map.

### How do I get better at dynamic programming?

Solve a few problems slowly. Write the plain recursion first, mark the calls that repeat, add a memo, and only then turn it into a table. After five or six problems you'll notice the same few shapes coming back. Our [dynamic programming patterns](/patterns/dynamic-programming) page sorts them by the clue in the question.

## What to practice next

1. [Climbing Stairs](/course/three-moves/walkthrough) adds up smaller answers, with nothing to compare.
2. [House Robber](/course/steal-packages/walkthrough) is a take-or-skip choice, like the knapsack with one input.
3. [Coin Change](/course/vending-machine/walkthrough) is the problem in the ten-language code, worked through from the start.
4. [Robot in a Grid](/course/robot-maze/walkthrough) moves to two inputs, a row and a column.

After those, pick from our list of [dynamic programming interview questions](/topics/dynamic-programming).
