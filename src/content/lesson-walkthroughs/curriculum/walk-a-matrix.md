You are given a grid of numbers. Start in the top left corner and walk around it clockwise, spiraling in toward the middle, and return the numbers in the order you pass them. For `[[1, 2, 3], [4, 5, 6], [7, 8, 9]]` the answer is `[1, 2, 3, 6, 9, 8, 7, 4, 5]`.

The grid doesn't have to be square. The course's problem is the same as LeetCode's, except that its grid can also be empty.

## LeetCode 54 solution

Four boundaries that close in on the middle, in LeetCode's format, ready to paste in.

<CodeTabs name="boundaries">

```python
class Solution:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        top, bottom = 0, len(matrix) - 1
        left, right = 0, len(matrix[0]) - 1
        order = []
        while top <= bottom and left <= right:
            for col in range(left, right + 1):
                order.append(matrix[top][col])
            top += 1

            for row in range(top, bottom + 1):
                order.append(matrix[row][right])
            right -= 1

            if top <= bottom:
                for col in range(right, left - 1, -1):
                    order.append(matrix[bottom][col])
                bottom -= 1

            if left <= right:
                for row in range(bottom, top - 1, -1):
                    order.append(matrix[row][left])
                left += 1
        return order
```

```java
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        int top = 0;
        int bottom = matrix.length - 1;
        int left = 0;
        int right = matrix[0].length - 1;
        List<Integer> order = new ArrayList<>();
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) {
                order.add(matrix[top][col]);
            }
            top++;

            for (int row = top; row <= bottom; row++) {
                order.add(matrix[row][right]);
            }
            right--;

            if (top <= bottom) {
                for (int col = right; col >= left; col--) {
                    order.add(matrix[bottom][col]);
                }
                bottom--;
            }

            if (left <= right) {
                for (int row = bottom; row >= top; row--) {
                    order.add(matrix[row][left]);
                }
                left++;
            }
        }
        return order;
    }
}
```

```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        int top = 0;
        int bottom = (int)matrix.size() - 1;
        int left = 0;
        int right = (int)matrix[0].size() - 1;
        vector<int> order;
        while (top <= bottom && left <= right) {
            for (int col = left; col <= right; col++) {
                order.push_back(matrix[top][col]);
            }
            top++;

            for (int row = top; row <= bottom; row++) {
                order.push_back(matrix[row][right]);
            }
            right--;

            if (top <= bottom) {
                for (int col = right; col >= left; col--) {
                    order.push_back(matrix[bottom][col]);
                }
                bottom--;
            }

            if (left <= right) {
                for (int row = bottom; row >= top; row--) {
                    order.push_back(matrix[row][left]);
                }
                left++;
            }
        }
        return order;
    }
};
```

```javascript
function spiralOrder(matrix) {
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  const order = [];
  while (top <= bottom && left <= right) {
    for (let col = left; col <= right; col++) order.push(matrix[top][col]);
    top++;

    for (let row = top; row <= bottom; row++) order.push(matrix[row][right]);
    right--;

    if (top <= bottom) {
      for (let col = right; col >= left; col--) order.push(matrix[bottom][col]);
      bottom--;
    }

    if (left <= right) {
      for (let row = bottom; row >= top; row--) order.push(matrix[row][left]);
      left++;
    }
  }
  return order;
}
```

</CodeTabs>

## How to solve Spiral Matrix

Trace the path by hand first. In the picture, start at (0,0) and walk right across the first row to (0,3). Turn and walk down the last column to (3,3). Turn again and walk left along the last row to (3,0). Then walk up the first column, and stop at (1,0), because you have already been to (0,0).

<Picture src="/images/direction-of-walk.png" alt="A 4 by 4 grid with arrows showing the spiral. It goes right along the top row, down the last column, left along the bottom row, up the first column to row 1, then repeats around the middle four cells and ends at row 2, column 1." width={1034} height={1030} maxWidth={420} />

Look at what is left after one lap. It's a smaller grid, and you walk it in exactly the same way. If you can walk around the outside once, you can repeat that until nothing is left.

<Picture src="/images/completed-loop.png" alt="The same 4 by 4 grid with the outer ring of cells grayed out. The four cells in the middle are left to visit." width={1040} height={1032} maxWidth={420} caption="After one lap, the cells left to visit form a smaller grid." />

How do you know which cells you have already visited? You could save each one in a set. That works, and it needs memory for every cell. But the cells you've visited are always the outer rows and columns, so four numbers can describe what is left: the `top` and `bottom` rows and the `left` and `right` columns.

Each time you finish a side, move that boundary in by one:

1. Walk right along the `top` row, then add 1 to `top`.
2. Walk down the `right` column, then subtract 1 from `right`.
3. Walk left along the `bottom` row, then subtract 1 from `bottom`.
4. Walk up the `left` column, then add 1 to `left`.

Moving the boundary straight away is what keeps the corners from being counted twice. After the top row, `top` is one lower, so the walk down starts just below the corner you already visited.

Stop when `top` passes `bottom` or `left` passes `right`. When they're equal, there is still one row or column to walk.

### Why the bottom and left sides need a check

Say one row is left in the middle, as in the drawing below. You walk right along it and move `top` past `bottom`. That row is finished, but step 3 would walk back along it and add the same numbers again. So check that `top` is still at or above `bottom` before going left, and that `left` hasn't passed `right` before going up.

The first two sides don't need the check. The loop has just confirmed that there is a row to walk, and if that was the last one, the walk down has no rows to visit.

<Steps title="Spiral order of a 3 by 4 grid" frames={[
  { text: 'Nothing is visited yet, so the boundaries are the edges of the grid.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]] }, values: { top: 0, bottom: 2, left: 0, right: 3 } },
  { text: 'Walk right along the top row: 1, 2, 3, 4. That row is finished, so top moves down to 1.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], on: [[0,0],[0,1],[0,2],[0,3]] }, values: { top: 1, bottom: 2, left: 0, right: 3 } },
  { text: 'Walk down the right column from the new top: 5, 6. Now right moves in to 2.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], on: [[1,3],[2,3]], done: [[0,0],[0,1],[0,2],[0,3]] }, values: { top: 1, bottom: 2, left: 0, right: 2 } },
  { text: 'There is still a bottom row, so walk left along it: 7, 8, 9. Now bottom moves up to 1.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], on: [[2,2],[2,1],[2,0]], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3]] }, values: { top: 1, bottom: 1, left: 0, right: 2 } },
  { text: 'There is still a left column, so walk up it. Only 10 is left there. Now left moves in to 1, and the first lap is done.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], on: [[1,0]], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[2,1],[2,0]] }, values: { top: 1, bottom: 1, left: 1, right: 2 } },
  { text: 'One row is left. Start the next lap by walking right along it: 11, 12. Now top moves down to 2, past bottom.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], on: [[1,1],[1,2]], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[2,1],[2,0],[1,0]] }, values: { top: 2, bottom: 1, left: 1, right: 2 } },
  { text: 'The right column has no rows left, so nothing is added there, and right moves in to 1. Before going left, check the rows: top is past bottom, so skip it. Without that check you would add 11 again.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[2,1],[2,0],[1,0],[1,1],[1,2]] }, values: { top: 2, bottom: 1, left: 1, right: 1 } },
  { text: 'The left column has no rows left either, so the loop ends. The answer is 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12.', grid: { cells: [[1,2,3,4],[10,11,12,5],[9,8,7,6]], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3],[2,2],[2,1],[2,0],[1,0],[1,1],[1,2]] }, values: { top: 2, bottom: 1, left: 2, right: 1 } }
]} />

## Turning at visited cells

You can also write the walk the way you would describe it to a person: go straight until you hit the edge or a cell you've already visited, then turn right. It needs a grid of visited cells, but there are no boundaries to get wrong. To start in a different corner or turn the other way, you only change the start and the list of moves.

<CodeTabs name="visited-cells">

```python
class Solution:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        rows, cols = len(matrix), len(matrix[0])
        moves = [(0, 1), (1, 0), (0, -1), (-1, 0)]  # right, down, left, up
        visited = [[False] * cols for _ in range(rows)]
        order = []
        row = col = turn = 0
        for _ in range(rows * cols):
            order.append(matrix[row][col])
            visited[row][col] = True
            r, c = row + moves[turn][0], col + moves[turn][1]
            if not (0 <= r < rows and 0 <= c < cols) or visited[r][c]:
                turn = (turn + 1) % 4
                r, c = row + moves[turn][0], col + moves[turn][1]
            row, col = r, c
        return order
```

```java
class Solution {
    // Right, down, left, up.
    private static final int[][] MOVES = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};

    public List<Integer> spiralOrder(int[][] matrix) {
        int rows = matrix.length;
        int cols = matrix[0].length;
        boolean[][] visited = new boolean[rows][cols];
        List<Integer> order = new ArrayList<>();
        int row = 0;
        int col = 0;
        int turn = 0;
        for (int step = 0; step < rows * cols; step++) {
            order.add(matrix[row][col]);
            visited[row][col] = true;
            int r = row + MOVES[turn][0];
            int c = col + MOVES[turn][1];
            if (r < 0 || c < 0 || r == rows || c == cols || visited[r][c]) {
                turn = (turn + 1) % 4;
                r = row + MOVES[turn][0];
                c = col + MOVES[turn][1];
            }
            row = r;
            col = c;
        }
        return order;
    }
}
```

```cpp
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        int rows = matrix.size();
        int cols = matrix[0].size();
        vector<pair<int, int>> moves = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};  // right, down, left, up
        vector<vector<bool>> visited(rows, vector<bool>(cols, false));
        vector<int> order;
        int row = 0;
        int col = 0;
        int turn = 0;
        for (int step = 0; step < rows * cols; step++) {
            order.push_back(matrix[row][col]);
            visited[row][col] = true;
            int r = row + moves[turn].first;
            int c = col + moves[turn].second;
            if (r < 0 || c < 0 || r == rows || c == cols || visited[r][c]) {
                turn = (turn + 1) % 4;
                r = row + moves[turn].first;
                c = col + moves[turn].second;
            }
            row = r;
            col = c;
        }
        return order;
    }
};
```

```javascript
function spiralOrder(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const moves = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // right, down, left, up
  const visited = matrix.map((cells) => cells.map(() => false));
  const order = [];
  let [row, col, turn] = [0, 0, 0];
  for (let step = 0; step < rows * cols; step++) {
    order.push(matrix[row][col]);
    visited[row][col] = true;
    let [r, c] = [row + moves[turn][0], col + moves[turn][1]];
    // Outside the grid this reads undefined, so only an open cell gives false.
    if (visited[r]?.[c] !== false) {
      turn = (turn + 1) % 4;
      [r, c] = [row + moves[turn][0], col + moves[turn][1]];
    }
    [row, col] = [r, c];
  }
  return order;
}
```

</CodeTabs>

The loop runs once per cell, so it stops by itself and needs no other ending condition.

## Spiral Matrix II

The usual follow-up, LeetCode 59, turns the problem around. You get a number `n` and build an `n` by `n` grid with 1 to n² in spiral order. The walk is the same. You write a number into each cell where you used to read one.

A square grid doesn't need the two extra checks. Its last lap is either a 2 by 2 block or a single cell, so you never have a longer row or column left over to walk back along.

<CodeTabs name="spiral-matrix-ii">

```python
class Solution:
    def generateMatrix(self, n: int) -> List[List[int]]:
        matrix = [[0] * n for _ in range(n)]
        top, bottom, left, right = 0, n - 1, 0, n - 1
        number = 1
        while number <= n * n:
            for col in range(left, right + 1):
                matrix[top][col] = number
                number += 1
            top += 1
            for row in range(top, bottom + 1):
                matrix[row][right] = number
                number += 1
            right -= 1
            for col in range(right, left - 1, -1):
                matrix[bottom][col] = number
                number += 1
            bottom -= 1
            for row in range(bottom, top - 1, -1):
                matrix[row][left] = number
                number += 1
            left += 1
        return matrix
```

```java
class Solution {
    public int[][] generateMatrix(int n) {
        int[][] matrix = new int[n][n];
        int top = 0;
        int bottom = n - 1;
        int left = 0;
        int right = n - 1;
        int number = 1;
        while (number <= n * n) {
            for (int col = left; col <= right; col++) {
                matrix[top][col] = number++;
            }
            top++;
            for (int row = top; row <= bottom; row++) {
                matrix[row][right] = number++;
            }
            right--;
            for (int col = right; col >= left; col--) {
                matrix[bottom][col] = number++;
            }
            bottom--;
            for (int row = bottom; row >= top; row--) {
                matrix[row][left] = number++;
            }
            left++;
        }
        return matrix;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> generateMatrix(int n) {
        vector<vector<int>> matrix(n, vector<int>(n));
        int top = 0;
        int bottom = n - 1;
        int left = 0;
        int right = n - 1;
        int number = 1;
        while (number <= n * n) {
            for (int col = left; col <= right; col++) {
                matrix[top][col] = number++;
            }
            top++;
            for (int row = top; row <= bottom; row++) {
                matrix[row][right] = number++;
            }
            right--;
            for (int col = right; col >= left; col--) {
                matrix[bottom][col] = number++;
            }
            bottom--;
            for (int row = bottom; row >= top; row--) {
                matrix[row][left] = number++;
            }
            left++;
        }
        return matrix;
    }
};
```

```javascript
function generateMatrix(n) {
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  let [top, bottom, left, right] = [0, n - 1, 0, n - 1];
  let number = 1;
  while (number <= n * n) {
    for (let col = left; col <= right; col++) matrix[top][col] = number++;
    top++;
    for (let row = top; row <= bottom; row++) matrix[row][right] = number++;
    right--;
    for (let col = right; col >= left; col--) matrix[bottom][col] = number++;
    bottom--;
    for (let row = bottom; row >= top; row--) matrix[row][left] = number++;
    left++;
  }
  return matrix;
}
```

</CodeTabs>

## Time and space complexity

The grid has m rows and n columns.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Four boundaries</td><td>O(m × n)</td><td>O(1)</td><td>This is the answer to give</td></tr>
    <tr><td>Turning at visited cells</td><td>O(m × n)</td><td>O(m × n)</td><td>The path starts in another corner or turns the other way</td></tr>
  </tbody>
</table>

Both visit each cell once, and no solution can be faster, because every number has to go into the answer. The space here leaves out the list you return, as the course's version of the question says to. If you peel off the layers with a recursive function instead of a loop, you also use one call on the stack for each layer.

## Common mistakes

- **Skipping the checks before the bottom and left sides.** A square grid hides this bug, because no single row or column is left over. Test `[[1, 2, 3]]` and `[[1], [2], [3]]` as well.
- **Moving the boundary too late.** If you walk all four sides before you move anything, each corner is added twice.
- **Stopping with `<` instead of `<=`.** When `top` equals `bottom` there is one more row to walk. With `<`, the middle of a 3 by 3 grid goes missing.
- **Mixing up rows and columns.** `top` and `bottom` go in the first index and `left` and `right` in the second. A grid that isn't square will show the mistake.
- **Reading `matrix[0]` of an empty grid.** LeetCode always gives you at least one cell. If the grid can be empty, return an empty list first.

## Questions people ask

### Is there a shorter solution in Python?

Yes. Take the first row, rotate what is left a quarter turn counterclockwise so the next side is on top, and repeat:

```python
def spiral_order(matrix):
    order = []
    while matrix:
        order += matrix[0]
        matrix = list(zip(*matrix[1:]))[::-1]
    return order
```

It's fun to know, but every rotation copies the rest of the grid, so it does more work than walking it. Write the four boundaries first and offer this one afterward.

### Can you solve it with recursion?

Yes. Walk around the outer layer, then call the function again with the boundaries moved in by one, and stop when they cross. It does the same work as the loop. The number of nested calls is about half of the shorter side.

### How do you go counterclockwise?

Start down the left column, then go right along the bottom, up the right column, and left along the top. The boundaries work the same way. The two checks go on the last two sides of the lap, so here they guard the right column and the top row.

## What to practice next

- [Valid Sudoku](/course/valid-sudoku-board/walkthrough) works with rows, columns, and boxes in one pass over a grid.
- [Search a 2D Matrix II](/course/sorted-matrix-search/walkthrough) starts in a corner too, and drops a row or a column at every step.
- [Number of Islands](/course/count-islands/walkthrough) moves through a grid with the same four directions.
- [Array interview questions](/topics/arrays) lists the rest of the array problems.
