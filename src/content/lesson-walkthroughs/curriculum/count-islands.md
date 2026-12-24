You are given a grid where some cells are land and the rest are water. Land cells that touch side by side, horizontally or vertically, belong to the same island. Return how many islands there are.

LeetCode marks land with `"1"` and water with `"0"`. The course uses `#` and `~`, which are easier to see. For `[['#', '~'], ['~', '#']]` the answer is 2, because the two pieces of land only touch at a corner.

## LeetCode 200 solution

Depth-first search in LeetCode's format, ready to paste in.

<CodeTabs name="dfs">

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols = len(grid), len(grid[0])

        def sink(row, col):
            if row < 0 or col < 0 or row == rows or col == cols:
                return
            if grid[row][col] != "1":
                return
            grid[row][col] = "0"
            sink(row - 1, col)
            sink(row + 1, col)
            sink(row, col - 1)
            sink(row, col + 1)

        islands = 0
        for row in range(rows):
            for col in range(cols):
                if grid[row][col] == "1":
                    islands += 1
                    sink(row, col)
        return islands
```

```java
class Solution {
    public int numIslands(char[][] grid) {
        int islands = 0;
        for (int row = 0; row < grid.length; row++) {
            for (int col = 0; col < grid[0].length; col++) {
                if (grid[row][col] == '1') {
                    islands++;
                    sink(grid, row, col);
                }
            }
        }
        return islands;
    }

    private void sink(char[][] grid, int row, int col) {
        if (row < 0 || col < 0 || row == grid.length || col == grid[0].length) {
            return;
        }
        if (grid[row][col] != '1') {
            return;
        }
        grid[row][col] = '0';
        sink(grid, row - 1, col);
        sink(grid, row + 1, col);
        sink(grid, row, col - 1);
        sink(grid, row, col + 1);
    }
}
```

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int islands = 0;
        for (int row = 0; row < (int)grid.size(); row++) {
            for (int col = 0; col < (int)grid[0].size(); col++) {
                if (grid[row][col] == '1') {
                    islands++;
                    sink(grid, row, col);
                }
            }
        }
        return islands;
    }

private:
    void sink(vector<vector<char>>& grid, int row, int col) {
        if (row < 0 || col < 0 || row == (int)grid.size() || col == (int)grid[0].size()) {
            return;
        }
        if (grid[row][col] != '1') {
            return;
        }
        grid[row][col] = '0';
        sink(grid, row - 1, col);
        sink(grid, row + 1, col);
        sink(grid, row, col - 1);
        sink(grid, row, col + 1);
    }
};
```

```javascript
function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;

  function sink(row, col) {
    if (row < 0 || col < 0 || row === rows || col === cols) return;
    if (grid[row][col] !== '1') return;
    grid[row][col] = '0';
    sink(row - 1, col);
    sink(row + 1, col);
    sink(row, col - 1);
    sink(row, col + 1);
  }

  let islands = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (grid[row][col] === '1') {
        islands++;
        sink(row, col);
      }
    }
  }
  return islands;
}
```

</CodeTabs>

## How to solve Number of Islands

Think about how you would do this by hand. You would scan the map until you saw a piece of land, add 1 to your count, and then cross off every piece connected to it so you didn't count that island again. Then you would carry on scanning from where you stopped.

That is the whole algorithm. It has two parts:

1. **Find an island.** Visit every cell with two nested loops and look for land.
2. **Cross off the rest of that island.** When you find one piece of an island, you have found the island. Mark all of its land so the scan passes over it later.

The simplest way to cross off land is to turn it into water. The scan already ignores water, so nothing else has to change.

The second part is harder, because an island can be any shape and can sit diagonally next to another one. Stop thinking of the island as a grid. Think of it as a graph, where each land cell has up to four neighbors: up, down, left, and right.

<Picture src="/images/matrixgraph.png" alt="A grid of land and water next to the same land drawn as a graph, with one connected group of nodes for each island." width={2102} height={1136} />

Now it is a normal graph search. Start at the land you found, visit its neighbors, then their neighbors, and mark each one as you go. The search stops at the edge of the grid and at water.

<Steps title="Counting islands in a 3 by 4 grid" frames={[
  { text: 'Scan the grid from the top left. The first cell is land, so this is island 1.', grid: { cells: ['##~~', '~#~#', '~~~#'], on: [[0,0]] }, values: { islands: 1 } },
  { text: 'Turn it into water and look at its four neighbors. The one on the right is land, so go there.', grid: { cells: ['~#~~', '~#~#', '~~~#'], done: [[0,0]], on: [[0,1]] }, values: { islands: 1 } },
  { text: 'Turn that into water too. The neighbor below is land.', grid: { cells: ['~~~~', '~#~#', '~~~#'], done: [[0,0],[0,1]], on: [[1,1]] }, values: { islands: 1 } },
  { text: 'Every neighbor is now water or outside the grid, so island 1 is gone and the search ends.', grid: { cells: ['~~~~', '~~~#', '~~~#'], done: [[0,0],[0,1],[1,1]] }, values: { islands: 1 } },
  { text: 'The scan carries on. It passes over the cells we crossed off and reaches new land in row 1, column 3. That is island 2.', grid: { cells: ['~~~~', '~~~#', '~~~#'], done: [[0,0],[0,1],[1,1]], on: [[1,3]] }, values: { islands: 2 } },
  { text: 'The search crosses off this cell and the one below it.', grid: { cells: ['~~~~', '~~~~', '~~~~'], done: [[0,0],[0,1],[1,1],[1,3],[2,3]] }, values: { islands: 2 } },
  { text: 'The scan reaches the last cell without finding more land. The answer is 2.', grid: { cells: ['~~~~', '~~~~', '~~~~'], done: [[0,0],[0,1],[1,1],[1,3],[2,3]] }, values: { islands: 2 } }
]} />

## BFS solution

The search that crosses off an island doesn't have to be recursive. A queue works just as well: take a cell out, add its unvisited land neighbors, and repeat until the queue is empty. This avoids deep recursion, which matters on a large grid.

Mark a cell when you add it to the queue, not when you take it out. Otherwise two neighbors can both add the same cell, and the queue fills with repeats.

<CodeTabs name="bfs">

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        islands = 0
        for row in range(rows):
            for col in range(cols):
                if grid[row][col] != "1":
                    continue
                islands += 1
                grid[row][col] = "0"
                queue = deque([(row, col)])
                while queue:
                    r, c = queue.popleft()
                    for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                            grid[nr][nc] = "0"
                            queue.append((nr, nc))
        return islands
```

```java
class Solution {
    private static final int[][] MOVES = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    public int numIslands(char[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;
        int islands = 0;
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                if (grid[row][col] != '1') {
                    continue;
                }
                islands++;
                grid[row][col] = '0';
                Queue<int[]> queue = new ArrayDeque<>();
                queue.add(new int[] {row, col});
                while (!queue.isEmpty()) {
                    int[] cell = queue.remove();
                    for (int[] move : MOVES) {
                        int r = cell[0] + move[0];
                        int c = cell[1] + move[1];
                        if (r >= 0 && c >= 0 && r < rows && c < cols && grid[r][c] == '1') {
                            grid[r][c] = '0';
                            queue.add(new int[] {r, c});
                        }
                    }
                }
            }
        }
        return islands;
    }
}
```

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int rows = grid.size();
        int cols = grid[0].size();
        vector<pair<int, int>> moves = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        int islands = 0;
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                if (grid[row][col] != '1') {
                    continue;
                }
                islands++;
                grid[row][col] = '0';
                queue<pair<int, int>> pending;
                pending.push({row, col});
                while (!pending.empty()) {
                    pair<int, int> cell = pending.front();
                    pending.pop();
                    for (auto& move : moves) {
                        int r = cell.first + move.first;
                        int c = cell.second + move.second;
                        if (r >= 0 && c >= 0 && r < rows && c < cols && grid[r][c] == '1') {
                            grid[r][c] = '0';
                            pending.push({r, c});
                        }
                    }
                }
            }
        }
        return islands;
    }
};
```

```javascript
function numIslands(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  let islands = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (grid[row][col] !== '1') continue;
      islands++;
      grid[row][col] = '0';
      const queue = [[row, col]];
      // A moving index, because shift() copies the rest of the array every time.
      for (let next = 0; next < queue.length; next++) {
        for (const [down, right] of moves) {
          const r = queue[next][0] + down;
          const c = queue[next][1] + right;
          if (grid[r]?.[c] === '1') {
            grid[r][c] = '0';
            queue.push([r, c]);
          }
        }
      }
    }
  }
  return islands;
}
```

</CodeTabs>

## Union-find solution

Union-find comes at the problem from the other side. Count every piece of land as its own island, then join neighbors. Each time two separate groups join, there is one island fewer.

It takes more code and isn't faster here, so it's rarely the best first answer. Know it for the follow-up, [Number of Islands II](/patterns/union-find), where land appears one cell at a time. DFS would have to start over after every new cell. Union-find only joins the new one.

<CodeTabs name="union-find">

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        parent = list(range(rows * cols))

        def find(cell):
            while parent[cell] != cell:
                parent[cell] = parent[parent[cell]]
                cell = parent[cell]
            return cell

        islands = 0
        for row in range(rows):
            for col in range(cols):
                if grid[row][col] != "1":
                    continue
                islands += 1
                cell = row * cols + col
                # The scan has already seen the cells above and to the left.
                for r, c in ((row - 1, col), (row, col - 1)):
                    if r >= 0 and c >= 0 and grid[r][c] == "1":
                        a, b = find(cell), find(r * cols + c)
                        if a != b:
                            parent[a] = b
                            islands -= 1
        return islands
```

```java
class Solution {
    private int[] parent;

    public int numIslands(char[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;
        parent = new int[rows * cols];
        for (int cell = 0; cell < parent.length; cell++) {
            parent[cell] = cell;
        }
        int islands = 0;
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                if (grid[row][col] != '1') {
                    continue;
                }
                islands++;
                int cell = row * cols + col;
                // The scan has already seen the cells above and to the left.
                if (row > 0 && grid[row - 1][col] == '1' && join(cell, cell - cols)) {
                    islands--;
                }
                if (col > 0 && grid[row][col - 1] == '1' && join(cell, cell - 1)) {
                    islands--;
                }
            }
        }
        return islands;
    }

    private int find(int cell) {
        while (parent[cell] != cell) {
            parent[cell] = parent[parent[cell]];
            cell = parent[cell];
        }
        return cell;
    }

    private boolean join(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        parent[rootA] = rootB;
        return rootA != rootB;
    }
}
```

```cpp
class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int rows = grid.size();
        int cols = grid[0].size();
        parent.resize(rows * cols);
        iota(parent.begin(), parent.end(), 0);
        int islands = 0;
        for (int row = 0; row < rows; row++) {
            for (int col = 0; col < cols; col++) {
                if (grid[row][col] != '1') {
                    continue;
                }
                islands++;
                int cell = row * cols + col;
                // The scan has already seen the cells above and to the left.
                if (row > 0 && grid[row - 1][col] == '1' && join(cell, cell - cols)) {
                    islands--;
                }
                if (col > 0 && grid[row][col - 1] == '1' && join(cell, cell - 1)) {
                    islands--;
                }
            }
        }
        return islands;
    }

private:
    vector<int> parent;

    int find(int cell) {
        while (parent[cell] != cell) {
            parent[cell] = parent[parent[cell]];
            cell = parent[cell];
        }
        return cell;
    }

    bool join(int a, int b) {
        int rootA = find(a);
        int rootB = find(b);
        parent[rootA] = rootB;
        return rootA != rootB;
    }
};
```

```javascript
function numIslands(grid) {
  const cols = grid[0].length;
  const parent = Array.from({ length: grid.length * cols }, (_, cell) => cell);

  function find(cell) {
    while (parent[cell] !== cell) {
      parent[cell] = parent[parent[cell]];
      cell = parent[cell];
    }
    return cell;
  }

  let islands = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < cols; col++) {
      if (grid[row][col] !== '1') continue;
      islands++;
      // The scan has already seen the cells above and to the left.
      for (const [r, c] of [[row - 1, col], [row, col - 1]]) {
        if (grid[r]?.[c] !== '1') continue;
        const a = find(row * cols + col);
        const b = find(r * cols + c);
        if (a !== b) {
          parent[a] = b;
          islands--;
        }
      }
    }
  }
  return islands;
}
```

</CodeTabs>

## Time and space complexity

Every approach looks at each cell a fixed number of times, so they all take O(m × n) time on a grid with m rows and n columns. They differ in the extra memory they need.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Recursive DFS</td><td>O(m × n)</td><td>O(m × n) call stack at worst</td><td>You want the shortest code, and the grid is small enough for recursion</td></tr>
    <tr><td>BFS with a queue</td><td>O(m × n)</td><td>O(min(m, n)) on solid land</td><td>The grid is large, or you want no recursion</td></tr>
    <tr><td>Union-find</td><td>Close to O(m × n)</td><td>O(m × n) for the parents</td><td>Land is added over time and you need the count after each change</td></tr>
  </tbody>
</table>

DFS looks like it uses no extra memory, but each recursive call waits on the call stack. If the whole grid is one long winding island, every cell is on that stack at once. Say this before your interviewer asks.

BFS usually needs less, because the queue only holds the edge of the search, which spreads out like a ripple. On solid land that edge is never much longer than the shorter side of the grid. An island with many branches can still put O(m × n) cells in the queue, so give that as the strict worst case.

All of these change the grid, except union-find. If the caller still needs the original, copy it first or keep a separate set of visited cells. Ask your interviewer which they want.

## Common mistakes

- **Marking land too late.** Turn a cell into water before you visit its neighbors. If you do it after, two neighboring cells keep sending the search back to each other and it never ends.
- **Counting diagonals.** Land that touches only at a corner is two islands. There are four neighbors to check, not eight.
- **Checking the cell before the edges.** Test that the row and column are inside the grid first. In Python, `grid[-1]` doesn't fail. It quietly reads the last row and joins islands on opposite sides of the map.
- **Comparing with a number.** LeetCode's cells are the strings `"1"` and `"0"`. `grid[row][col] == 1` is never true in Python, so you would return 0.
- **Hitting the recursion limit.** Python stops at about 1,000 nested calls. A 300 by 300 grid of solid land goes far past that, so use BFS or your own stack there.

## Questions people ask

### Should I use DFS or BFS for Number of Islands?

Either one is correct and takes the same time. DFS is shorter to write, so most people start there. Pick BFS if the grid could be large, because it doesn't risk running out of call stack. [BFS vs. DFS](/guides/bfs-vs-dfs) covers when the choice does change the answer.

### Can I solve it without changing the grid?

Yes. Keep a set of visited cells, or a second grid of true and false values, and check it wherever the code above checks for water. That adds O(m × n) memory.

### What if diagonal land counts as connected?

Add the four diagonal moves to the list of neighbors. Nothing else changes.

### How do I find the size of the largest island?

Have the search return the number of cells it marked, and keep the biggest result. That version is LeetCode 695, Max Area of Island.

## What to practice next

- [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) uses the same BFS, and there it has to be BFS.
- [Robot in a Grid](/course/robot-maze/walkthrough) searches a grid for a way out and remembers dead ends.
- [Depth-first search](/course/depth-first-search) and [breadth-first search](/course/breadth-first-search) explain both searches from the start.
- [The graph visualizer](/tools/graph-visualizer) lets you draw a graph and step through either one.
