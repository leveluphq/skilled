A robot starts in the top left cell of a grid and can only move right or down. Some cells are blocked. Can it get to an exit?

In the course, `0` is an open cell, `1` is blocked, and `2` is an exit, which can be anywhere. You return true or false. For `[[0, 0, 1], [1, 0, 2]]` the answer is true: right, down, right.

The best known version is question 8.2 in Cracking the Coding Interview. There the exit is always the bottom right cell, and you return the path. [That solution is below too](#return-the-path-cracking-the-coding-interview-82).

## How to solve Robot in a Grid

Try this one by hand first. Start at the top left and find a way to the 2, moving only right and down.

<Picture src="/images/robot-maze-simple.png" alt="A 6 by 6 grid of open cells marked 0 and blocked cells marked 1. The robot starts at the top left, and the exit, marked 2, is in the fifth row and fifth column." width={1252} height={1246} maxWidth={420} caption="One way out: right once, down four times, then right three times." />

You probably followed a path until it hit a wall or the edge, then backed up to the last place where you had another choice. That is what the code will do.

It would be hard to keep track of every path at once. So think about a single cell and ask one question: **can the robot get to an exit from here?**

- If the cell is outside the grid, no.
- If the cell is blocked, no.
- If the cell is the exit, yes.
- Otherwise, ask the cell below and the cell to the right. If either one says yes, the answer is yes.

Only one direction has to work. The answer is no only when both directions fail.

<Picture src="/images/robot-maze-path-result.png" alt="Four cells, each with an arrow to the right and an arrow down. When either arrow is true the cell is true. Only the cell with two false arrows is false." width={1872} height={1312} maxWidth={560} />

Each cell asks the same question of its neighbors, so this is a natural fit for recursion.

There is one catch. Different paths can lead to the same cell. If that cell turned out to be a dead end the first time, it will be a dead end every time, because the way you got there doesn't change where you can go next. So remember dead ends and don't search them twice.

<Steps title="Searching a 3 by 4 grid, down first and then right" frames={[
  { text: 'Start at the top left. It is open, so try the cell below first.', grid: { cells: ['0000','0010','1102'], on: [[0,0]] }, values: { 'dead ends': 0 } },
  { text: 'This cell is open. The cell below it is blocked, so go right.', grid: { cells: ['0000','0010','1102'], done: [[0,0]], on: [[1,0]] }, values: { 'dead ends': 0 } },
  { text: 'The cell below is blocked and so is the cell to the right. This is a dead end, so remember it.', grid: { cells: ['0000','0010','1102'], done: [[0,0],[1,0]], on: [[1,1]] }, values: { 'dead ends': 1 } },
  { text: 'Back up. Both directions from the cell on the left have now failed, so it is a dead end too.', grid: { cells: ['0000','0010','1102'], done: [[0,0]], on: [[1,0]], off: [[1,1]] }, values: { 'dead ends': 2 } },
  { text: 'Back at the start, down has failed, so go right. The cell below this one is a dead end we remember, so there is no need to search it again.', grid: { cells: ['0000','0010','1102'], done: [[0,0]], on: [[0,1]], off: [[1,0],[1,1]] }, values: { 'dead ends': 2 } },
  { text: 'Go right again. The cell below is blocked, so keep going right.', grid: { cells: ['0000','0010','1102'], done: [[0,0],[0,1]], on: [[0,2]], off: [[1,0],[1,1]] }, values: { 'dead ends': 2 } },
  { text: 'From the top right corner, go down.', grid: { cells: ['0000','0010','1102'], done: [[0,0],[0,1],[0,2],[0,3]], on: [[1,3]], off: [[1,0],[1,1]] }, values: { 'dead ends': 2 } },
  { text: 'Down once more is the exit. Every cell on this path now answers yes, all the way back to the start. Return true.', grid: { cells: ['0000','0010','1102'], done: [[0,0],[0,1],[0,2],[0,3],[1,3],[2,3]], off: [[1,0],[1,1]] }, values: { answer: 'true' } }
]} />

## Recursive solution

Here is the question above as code, before we remember anything.

<CodeTabs name="recursion">

```python
class Solution:
    def has_exit_path(self, room: List[List[int]]) -> bool:
        def can_exit(row, col):
            if row == len(room) or col == len(room[0]):
                return False
            if room[row][col] == 1:
                return False
            if room[row][col] == 2:
                return True
            return can_exit(row + 1, col) or can_exit(row, col + 1)

        if not room or not room[0]:
            return False
        return can_exit(0, 0)
```

```java
class Solution {
    public boolean hasExitPath(int[][] room) {
        if (room.length == 0 || room[0].length == 0) {
            return false;
        }
        return canExit(room, 0, 0);
    }

    private boolean canExit(int[][] room, int row, int col) {
        if (row == room.length || col == room[0].length) {
            return false;
        }
        if (room[row][col] == 1) {
            return false;
        }
        if (room[row][col] == 2) {
            return true;
        }
        return canExit(room, row + 1, col) || canExit(room, row, col + 1);
    }
}
```

```cpp
class Solution {
public:
    bool hasExitPath(vector<vector<int>>& room) {
        if (room.empty() || room[0].empty()) {
            return false;
        }
        return canExit(room, 0, 0);
    }

private:
    bool canExit(vector<vector<int>>& room, int row, int col) {
        if (row == (int)room.size() || col == (int)room[0].size()) {
            return false;
        }
        if (room[row][col] == 1) {
            return false;
        }
        if (room[row][col] == 2) {
            return true;
        }
        return canExit(room, row + 1, col) || canExit(room, row, col + 1);
    }
};
```

```javascript
function hasExitPath(room) {
  function canExit(row, col) {
    if (row === room.length || col === room[0].length) return false;
    if (room[row][col] === 1) return false;
    if (room[row][col] === 2) return true;
    return canExit(row + 1, col) || canExit(row, col + 1);
  }

  if (room.length === 0 || room[0].length === 0) return false;
  return canExit(0, 0);
}
```

</CodeTabs>

It's correct, and it's fast when a path is easy to find. The trouble comes when the grid is wide open and the exit is walled off, like this one.

<Picture src="/images/robot-complete-paths.png" alt="A 6 by 6 grid with right and down arrows between all the open cells. The exit at the bottom right is walled off by three shaded cells, above it, to its left and on the diagonal." width={1252} height={1246} maxWidth={420} caption="The shaded cells are blocked, so no path reaches the exit." />

Every arrow gets followed, again and again, by every path that crosses it. The recursion makes 699 calls on a grid of only 36 cells, and each extra row or column can double the work.

## Memoization solution

Keep a set of dead ends. When both directions fail, add the cell to it. When you arrive at a cell that's already in the set, stop.

You don't need to remember the cells that work. As soon as one cell reaches the exit, the whole search is over.

<CodeTabs name="memoization">

```python
class Solution:
    def has_exit_path(self, room: List[List[int]]) -> bool:
        dead_ends = set()

        def can_exit(row, col):
            if row == len(room) or col == len(room[0]):
                return False
            if room[row][col] == 1 or (row, col) in dead_ends:
                return False
            if room[row][col] == 2:
                return True
            if can_exit(row + 1, col) or can_exit(row, col + 1):
                return True
            dead_ends.add((row, col))
            return False

        if not room or not room[0]:
            return False
        return can_exit(0, 0)
```

```java
class Solution {
    public boolean hasExitPath(int[][] room) {
        if (room.length == 0 || room[0].length == 0) {
            return false;
        }
        return canExit(room, 0, 0, new boolean[room.length][room[0].length]);
    }

    private boolean canExit(int[][] room, int row, int col, boolean[][] deadEnd) {
        if (row == room.length || col == room[0].length) {
            return false;
        }
        if (room[row][col] == 1 || deadEnd[row][col]) {
            return false;
        }
        if (room[row][col] == 2) {
            return true;
        }
        if (canExit(room, row + 1, col, deadEnd) || canExit(room, row, col + 1, deadEnd)) {
            return true;
        }
        deadEnd[row][col] = true;
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool hasExitPath(vector<vector<int>>& room) {
        if (room.empty() || room[0].empty()) {
            return false;
        }
        vector<vector<bool>> deadEnd(room.size(), vector<bool>(room[0].size(), false));
        return canExit(room, 0, 0, deadEnd);
    }

private:
    bool canExit(vector<vector<int>>& room, int row, int col, vector<vector<bool>>& deadEnd) {
        if (row == (int)room.size() || col == (int)room[0].size()) {
            return false;
        }
        if (room[row][col] == 1 || deadEnd[row][col]) {
            return false;
        }
        if (room[row][col] == 2) {
            return true;
        }
        if (canExit(room, row + 1, col, deadEnd) || canExit(room, row, col + 1, deadEnd)) {
            return true;
        }
        deadEnd[row][col] = true;
        return false;
    }
};
```

```javascript
function hasExitPath(room) {
  const deadEnds = room.map((row) => row.map(() => false));

  function canExit(row, col) {
    if (row === room.length || col === room[0].length) return false;
    if (room[row][col] === 1 || deadEnds[row][col]) return false;
    if (room[row][col] === 2) return true;
    if (canExit(row + 1, col) || canExit(row, col + 1)) return true;
    deadEnds[row][col] = true;
    return false;
  }

  if (room.length === 0 || room[0].length === 0) return false;
  return canExit(0, 0);
}
```

</CodeTabs>

On the walled-off grid, the 699 calls drop to 65. The course's solution at the top of the page works the same way, but it saves both answers, yes and no, for every cell.

## Bottom-up solution with one row

You can also go forward with no recursion. Sweep the grid from the top left, row by row, and ask a slightly different question: can the robot get *to* this cell? It can if the cell is open and the robot could reach the cell above it or the cell to its left.

Only the row above matters, so one row of true and false values is enough. Before you update `reachable[col]`, it still holds the answer for the cell above.

<CodeTabs name="one-row">

```python
class Solution:
    def has_exit_path(self, room: List[List[int]]) -> bool:
        if not room or not room[0]:
            return False
        reachable = [False] * len(room[0])
        reachable[0] = True  # Lets the robot into the first cell.
        for row in room:
            for col, cell in enumerate(row):
                from_left = col > 0 and reachable[col - 1]
                reachable[col] = cell != 1 and (reachable[col] or from_left)
                if reachable[col] and cell == 2:
                    return True
        return False
```

```java
class Solution {
    public boolean hasExitPath(int[][] room) {
        if (room.length == 0 || room[0].length == 0) {
            return false;
        }
        boolean[] reachable = new boolean[room[0].length];
        reachable[0] = true; // Lets the robot into the first cell.
        for (int[] row : room) {
            for (int col = 0; col < row.length; col++) {
                boolean fromLeft = col > 0 && reachable[col - 1];
                reachable[col] = row[col] != 1 && (reachable[col] || fromLeft);
                if (reachable[col] && row[col] == 2) {
                    return true;
                }
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool hasExitPath(vector<vector<int>>& room) {
        if (room.empty() || room[0].empty()) {
            return false;
        }
        vector<bool> reachable(room[0].size(), false);
        reachable[0] = true; // Lets the robot into the first cell.
        for (auto& row : room) {
            for (int col = 0; col < (int)row.size(); col++) {
                bool fromLeft = col > 0 && reachable[col - 1];
                reachable[col] = row[col] != 1 && (reachable[col] || fromLeft);
                if (reachable[col] && row[col] == 2) {
                    return true;
                }
            }
        }
        return false;
    }
};
```

```javascript
function hasExitPath(room) {
  if (room.length === 0 || room[0].length === 0) return false;
  const reachable = new Array(room[0].length).fill(false);
  reachable[0] = true; // Lets the robot into the first cell.
  for (const row of room) {
    for (let col = 0; col < row.length; col++) {
      const fromLeft = col > 0 && reachable[col - 1];
      reachable[col] = row[col] !== 1 && (reachable[col] || fromLeft);
      if (reachable[col] && row[col] === 2) return true;
    }
  }
  return false;
}
```

</CodeTabs>

## Return the path (Cracking the Coding Interview 8.2)

In the book's version, blocked cells are `1`, everything else is `0`, and the exit is always the bottom right cell. You return the cells on any path that works. LeetCode's Chinese site has it as problem 08.02 and wants an empty list when there is no path. This code uses its format.

The search is the same. Add each cell to the path when you step on it, and take it off again when it turns out to be a dead end.

<CodeTabs name="path">

```python
class Solution:
    def pathWithObstacles(self, obstacleGrid: List[List[int]]) -> List[List[int]]:
        rows, cols = len(obstacleGrid), len(obstacleGrid[0])
        path = []
        dead_ends = set()

        def walk(row, col):
            if row == rows or col == cols:
                return False
            if obstacleGrid[row][col] == 1 or (row, col) in dead_ends:
                return False
            path.append([row, col])
            if row == rows - 1 and col == cols - 1:
                return True
            if walk(row + 1, col) or walk(row, col + 1):
                return True
            path.pop()
            dead_ends.add((row, col))
            return False

        walk(0, 0)
        return path
```

```java
class Solution {
    public List<List<Integer>> pathWithObstacles(int[][] obstacleGrid) {
        List<List<Integer>> path = new ArrayList<>();
        boolean[][] deadEnd = new boolean[obstacleGrid.length][obstacleGrid[0].length];
        walk(obstacleGrid, 0, 0, deadEnd, path);
        return path;
    }

    private boolean walk(int[][] grid, int row, int col, boolean[][] deadEnd, List<List<Integer>> path) {
        if (row == grid.length || col == grid[0].length) {
            return false;
        }
        if (grid[row][col] == 1 || deadEnd[row][col]) {
            return false;
        }
        path.add(Arrays.asList(row, col));
        if (row == grid.length - 1 && col == grid[0].length - 1) {
            return true;
        }
        if (walk(grid, row + 1, col, deadEnd, path) || walk(grid, row, col + 1, deadEnd, path)) {
            return true;
        }
        path.remove(path.size() - 1);
        deadEnd[row][col] = true;
        return false;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> pathWithObstacles(vector<vector<int>>& obstacleGrid) {
        vector<vector<int>> path;
        vector<vector<bool>> deadEnd(obstacleGrid.size(), vector<bool>(obstacleGrid[0].size(), false));
        walk(obstacleGrid, 0, 0, deadEnd, path);
        return path;
    }

private:
    bool walk(vector<vector<int>>& grid, int row, int col, vector<vector<bool>>& deadEnd, vector<vector<int>>& path) {
        int rows = grid.size();
        int cols = grid[0].size();
        if (row == rows || col == cols) {
            return false;
        }
        if (grid[row][col] == 1 || deadEnd[row][col]) {
            return false;
        }
        path.push_back({row, col});
        if (row == rows - 1 && col == cols - 1) {
            return true;
        }
        if (walk(grid, row + 1, col, deadEnd, path) || walk(grid, row, col + 1, deadEnd, path)) {
            return true;
        }
        path.pop_back();
        deadEnd[row][col] = true;
        return false;
    }
};
```

```javascript
function pathWithObstacles(obstacleGrid) {
  const rows = obstacleGrid.length;
  const cols = obstacleGrid[0].length;
  const deadEnds = obstacleGrid.map((row) => row.map(() => false));
  const path = [];

  function walk(row, col) {
    if (row === rows || col === cols) return false;
    if (obstacleGrid[row][col] === 1 || deadEnds[row][col]) return false;
    path.push([row, col]);
    if (row === rows - 1 && col === cols - 1) return true;
    if (walk(row + 1, col) || walk(row, col + 1)) return true;
    path.pop();
    deadEnds[row][col] = true;
    return false;
  }

  walk(0, 0);
  return path;
}
```

</CodeTabs>

If several paths work, this one prefers going down. Swap the two recursive calls to prefer going right.

## Count the paths (LeetCode 63, Unique Paths II)

The closest problem on the main LeetCode site has the same robot and the same grid, and asks how many different paths reach the bottom right cell. Use the one-row sweep, but keep a count for each cell instead of true or false. The paths into a cell are the paths into the cell above plus the paths into the cell on the left.

<CodeTabs name="count-paths">

```python
class Solution:
    def uniquePathsWithObstacles(self, obstacleGrid: List[List[int]]) -> int:
        paths = [0] * len(obstacleGrid[0])
        paths[0] = 1
        for row in obstacleGrid:
            for col, cell in enumerate(row):
                if cell == 1:
                    paths[col] = 0
                elif col > 0:
                    paths[col] += paths[col - 1]
        return paths[-1]
```

```java
class Solution {
    public int uniquePathsWithObstacles(int[][] obstacleGrid) {
        int[] paths = new int[obstacleGrid[0].length];
        paths[0] = 1;
        for (int[] row : obstacleGrid) {
            for (int col = 0; col < row.length; col++) {
                if (row[col] == 1) {
                    paths[col] = 0;
                } else if (col > 0) {
                    paths[col] += paths[col - 1];
                }
            }
        }
        return paths[paths.length - 1];
    }
}
```

```cpp
class Solution {
public:
    int uniquePathsWithObstacles(vector<vector<int>>& obstacleGrid) {
        // Counts for cells that never reach the end can pass the int limit. Unsigned wraps safely.
        vector<unsigned> paths(obstacleGrid[0].size(), 0);
        paths[0] = 1;
        for (auto& row : obstacleGrid) {
            for (int col = 0; col < (int)row.size(); col++) {
                if (row[col] == 1) {
                    paths[col] = 0;
                } else if (col > 0) {
                    paths[col] += paths[col - 1];
                }
            }
        }
        return paths.back();
    }
};
```

```javascript
function uniquePathsWithObstacles(obstacleGrid) {
  const paths = new Array(obstacleGrid[0].length).fill(0);
  paths[0] = 1;
  for (const row of obstacleGrid) {
    for (let col = 0; col < row.length; col++) {
      if (row[col] === 1) paths[col] = 0;
      else if (col > 0) paths[col] += paths[col - 1];
    }
  }
  return paths[paths.length - 1];
}
```

</CodeTabs>

## Time and space complexity

For a grid with r rows and c columns:

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>What it's good for</th></tr></thead>
  <tbody>
    <tr><td>Plain recursion</td><td>O(2^(r + c))</td><td>O(r + c) call stack</td><td>Finding the rule</td></tr>
    <tr><td>Recursion with a memo</td><td>O(r × c)</td><td>O(r × c)</td><td>Returning the path, and stopping early when a path is found</td></tr>
    <tr><td>One-row table</td><td>O(r × c)</td><td>O(c)</td><td>A yes or no answer, or a count, with the least memory</td></tr>
  </tbody>
</table>

Every move goes right or down, so a path is never longer than r + c. In the plain recursion each cell on the way splits in two, which gives at most 2^(r + c) calls.

With a memo, each cell is searched at most once and asks two neighbors, so the work is a small constant for each of the r × c cells. The memo takes most of the space. The call stack is only as deep as one path, r + c.

## Common mistakes

- **Reading the cell before checking the edges.** Test the row and column first, or the code fails when the robot steps off the right side or the bottom.
- **Treating "not visited" and "dead end" as the same value.** If your memo has true and false but no way to say "not solved yet", dead ends look new every time and you're back to exponential time. A set of dead ends avoids the problem.
- **Moving in four directions.** The robot can't go up or left. Code copied from a flood fill will find paths that aren't allowed.
- **Assuming the start is open.** The first cell can be blocked, or it can be the exit.
- **Leaving failed cells in the path.** When you return the path, take a cell off again before you give up on it.

## Questions people ask

### Is Robot in a Grid on LeetCode?

The exact problem is on LeetCode's Chinese site as 08.02, in the set from Cracking the Coding Interview. On the main site, the nearest are 62, Unique Paths, and 63, Unique Paths II, which count the paths.

### Is this backtracking or dynamic programming?

It's both. Walking a path and stepping back at a dead end is backtracking. Remembering the answer for each cell so you never solve it twice is dynamic programming.

### Why don't you need to mark visited cells to avoid loops?

Every move goes right or down, so the robot can never come back to a cell it has left. The memo is there to save time, not to stop a loop.

### What if the robot can move in all four directions?

Then it can walk in circles, so you must mark each cell when you visit it. Use DFS or BFS, as in [Number of Islands](/course/count-islands/walkthrough). If you want the shortest way out, use BFS, as in [shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough).

### How many paths are there in an empty grid?

The robot makes r - 1 moves down and c - 1 moves right, in any order. The number of orders is (r + c - 2) choose (r - 1). A 6 by 6 grid has 252 paths, and a 20 by 20 grid has more than 35 billion, which is why you can't try them all.

## What to practice next

- [Number of Islands](/course/count-islands/walkthrough) searches a grid in all four directions.
- [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) finds the shortest way out instead of any way out.
- [Climbing Stairs](/course/three-moves/walkthrough) is the same "where could I have come from" idea in one dimension.
- [Memoization](/course/memoization) explains how to save answers in a recursive function.
- [The pathfinding visualizer](/tools/pathfinding-visualizer) lets you draw a maze and watch a search look for the way out.
