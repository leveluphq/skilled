## How fast the repeated work grows

The code above counts every call and returns two numbers: the Fibonacci number, and how many calls it took to get it. For `n = 4` it returns 3 and 9. That's nine calls to answer only five different questions, fib(0) through fib(4).

For a small `n` it hardly matters. Watch what happens as `n` grows:

<table>
  <thead><tr><th>n</th><th>Different subproblems</th><th>Calls without saving answers</th><th>Calls when you save them</th></tr></thead>
  <tbody>
    <tr><td>5</td><td>6</td><td>15</td><td>9</td></tr>
    <tr><td>10</td><td>11</td><td>177</td><td>19</td></tr>
    <tr><td>20</td><td>21</td><td>21,891</td><td>39</td></tr>
    <tr><td>30</td><td>31</td><td>2,692,537</td><td>59</td></tr>
    <tr><td>40</td><td>41</td><td>331,160,281</td><td>79</td></tr>
  </tbody>
</table>

This gives you a test for any problem. Count the different inputs, then count the calls. If there are far more calls than inputs, the subproblems overlap, and saving each answer will pay off.

## Overlapping subproblems in a grid

Most interview questions look less like Fibonacci and more like this one. You're in the top left corner of a grid and can only move right or down. How many different paths are there to the bottom right corner?

Think about the first move. You go right or you go down. So the number of paths from any cell is the paths from the cell to its right plus the paths from the cell below it.

<Steps title="Two routes to the same subproblem" frames={[
  { text: 'Start at S and get to E. The paths from S are the paths from the cell on the right plus the paths from the cell below.', grid: { cells: [['S', '', ''], ['', '', ''], ['', '', 'E']], on: [[0,0]] } },
  { text: 'Say you go right first. From this cell you can go right again, or down to the middle.', grid: { cells: [['S', '?', ''], ['', '', ''], ['', '', 'E']], on: [[0,1]], done: [[0,0]] } },
  { text: 'Say you go down first instead. From this cell you can go right to the middle, or down again.', grid: { cells: [['S', '?', ''], ['?', '', ''], ['', '', 'E']], on: [[1,0]], done: [[0,0]] } },
  { text: 'Both routes ask about the middle cell. How you got there makes no difference to the paths that are left, so it is the same subproblem, and plain recursion solves it twice.', grid: { cells: [['S', '?', ''], ['?', '?', ''], ['', '', 'E']], on: [[1,1]], done: [[0,1],[1,0]] } },
  { text: 'Solve the middle once: right then down, or down then right. That is 2 paths. Write the 2 down.', grid: { cells: [['S', '?', ''], ['?', 2, ''], ['', '', 'E']], on: [[1,1]] } },
  { text: 'On the right edge you can only go down, and on the bottom edge you can only go right. Each of those cells has 1 path.', grid: { cells: [['S', '?', 1], ['?', 2, 1], [1, 1, 'E']], on: [[0,2],[1,2],[2,0],[2,1]], done: [[1,1]] } },
  { text: 'The cell to the right of S has 1 + 2 = 3 paths. The cell below S has 2 + 1 = 3. Both of them read the 2 you saved.', grid: { cells: [['S', 3, 1], [3, 2, 1], [1, 1, 'E']], on: [[0,1],[1,0]], done: [[1,1]] } },
  { text: 'S has 3 + 3 = 6 paths.', grid: { cells: [[6, 3, 1], [3, 2, 1], [1, 1, 'E']], on: [[0,0]], done: [[0,1],[1,0]] } }
]} />

On a 3 by 3 grid you save very little. A 16 by 16 grid has only 256 cells, but plain recursion makes more than 310 million calls, because it walks every path separately. The [memoization lesson](/course/memoization) has the code that solves each cell once.

## What is optimal substructure?

A problem has optimal substructure when the best answer to the whole problem contains the best answers to its smaller parts.

Say the fastest way from your home to the airport goes past your office. Then the part from the office to the airport has to be the fastest way from the office to the airport. If there were a faster one, you could swap it in, and the whole trip would get faster.

That's what lets you save one best answer per subproblem and forget everything else. In [Coin Change](/course/vending-machine/walkthrough), the fewest coins for 6 is one coin plus the fewest coins for whatever is left. You never need the second-best way to make the smaller amount.

Not every problem works this way. Put four towns on a ring road, A, B, C and D, and look for the longest trip that never visits a town twice.

- From A to C the longest trip is 2 roads, such as A, B, C.
- From A to B the longest trip is 3 roads: A, D, C, B.
- From B to C the longest trip is also 3 roads: B, A, D, C.

You can't join the two 3-road trips, because they visit the same towns. The best whole trip isn't made of the best parts, so saving the longest trip between each pair of towns doesn't help.

## Overlapping subproblems vs. optimal substructure

They answer two different questions. Optimal substructure tells you that building from smaller answers is correct. Overlapping subproblems tell you that saving those answers is worth it.

<table>
  <thead><tr><th>Problem</th><th>Same subproblem more than once?</th><th>Best answer made of best smaller answers?</th><th>What to use</th></tr></thead>
  <tbody>
    <tr><td>Coin Change</td><td>Yes</td><td>Yes</td><td>Dynamic programming</td></tr>
    <tr><td>Knapsack</td><td>Yes, when different items leave the same space</td><td>Yes</td><td>Dynamic programming</td></tr>
    <tr><td>Fibonacci, counting paths</td><td>Yes</td><td>There's no "best" to pick. You add up the smaller answers</td><td>Dynamic programming</td></tr>
    <tr><td>Merge sort</td><td>No, each half is a different part of the array</td><td>Two sorted halves make a sorted whole</td><td>Divide and conquer</td></tr>
    <tr><td>Factorial</td><td>No</td><td>There's no "best" to pick</td><td>A loop or plain recursion</td></tr>
    <tr><td>Longest trip with no repeats</td><td>Not in a way you can reuse</td><td>No</td><td>[Backtracking](/patterns/backtracking)</td></tr>
  </tbody>
</table>

## How to find the subproblems in a question

1. **Look at one choice.** Ask what the last step could have been, or the first. In a grid, it's right or down. In Coin Change, it's which coin you used.
2. **Write down what is left after that choice.** Those values are the inputs of your function. For a grid, it's the row and column. For Coin Change, it's the amount that's left. People call these values the **state**.
3. **Look for two routes to the same inputs.** If you climb 1 stair and then 2, or 2 and then 1, you have the same stairs left. That's an overlap.

The inputs need everything that can change the answer, and nothing more. In a knapsack, the space left isn't enough. You also need to know which items you can still pick from. If you add the full list of items picked so far, almost no two calls match, and you've lost the overlap.

## Common mistakes

- **Thinking two recursive calls always overlap.** Merge sort makes two calls too, but they work on different halves, so no call repeats.
- **Leaving something out of the inputs.** If two situations with different answers share the same inputs, you'll save one answer and hand it to the other.
- **Trusting that the best parts make the best whole.** Try to break it on a tiny example, as with the ring road.
- **Making the state go in circles.** If you could also move up and left in the grid, a cell's answer would depend on itself. Then there's no smallest case to start from. For a shortest path in a grid like that, use [breadth-first search](/course/breadth-first-search).

## Questions people ask

### What are non-overlapping subproblems?

They are smaller problems that never repeat. Merge sort sorts the left half and the right half, and nothing in one half ever comes up in the other. Saving the answers would only cost memory. Solving a problem this way is called divide and conquer.

### Do overlapping subproblems always mean dynamic programming?

They mean that saving answers will save time. You also need a rule that builds each answer from smaller ones, and the subproblems must keep getting smaller until they reach a base case.

### Does Fibonacci have optimal substructure?

People often say yes, meaning that its answer is built from the answers to smaller inputs. Strictly, there's nothing to optimize, because there is only one 10th Fibonacci number. Either way, the method is the same.

### Which LeetCode problems have overlapping subproblems?

Good first ones are Climbing Stairs (70), House Robber (198), Coin Change (322), and Unique Paths (62), which is the grid question above.

## What to practice next

1. [Climbing Stairs](/course/three-moves/walkthrough) is the closest to Fibonacci. Draw the calls for 4 stairs and mark the repeats.
2. [House Robber](/course/steal-packages/walkthrough) adds a choice between two smaller answers.
3. [Coin Change](/course/vending-machine/walkthrough) has a picture of every repeated call.
4. [Robot in a Grid](/course/robot-maze/walkthrough) is a grid like the one above, with walls in it.

Then learn the two ways to save the answers: [memoization](/course/memoization) and [bottom-up tables](/course/bottom-up-vs-top-down). The [recursion visualizer](/tools/recursion-visualizer#memo) draws every repeated call and shows how many a memo removes.
