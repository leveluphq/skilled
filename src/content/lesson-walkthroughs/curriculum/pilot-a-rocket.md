You are given a graph where every connection counts the same, and you want the path between two nodes that uses the fewest connections. That is what "unweighted" means: no edge is longer or more expensive than another.

In the course, the nodes are satellites and you are routing a signal from `base` to `ship`. The input is a map from each satellite to the ones it connects to, and you return the names in order. For `{ base: ['a', 'b'], a: ['c'], b: ['ship'], c: ['ship'], ship: [] }` the answer is `['base', 'b', 'ship']`. If the ship can't be reached, return null.

## How to find the shortest path in an unweighted graph

The first question you might have is, "how is this a graph when the input is a hash table?" The hash table is an adjacency list, a common way to store a [graph](/course/graphs). Each key is a node, and its value is the list of nodes it connects to.

Here is the larger example from the course:

<table>
  <thead><tr><th>Node</th><th>Connects to</th></tr></thead>
  <tbody>
    <tr><td>base</td><td>sat0</td></tr>
    <tr><td>sat0</td><td>base, sat1, sat3, sat4</td></tr>
    <tr><td>sat1</td><td>sat0, sat2</td></tr>
    <tr><td>sat2</td><td>sat1, sat3, sat4</td></tr>
    <tr><td>sat3</td><td>sat0, sat2, sat4</td></tr>
    <tr><td>sat4</td><td>sat0, sat2, sat3, sat5</td></tr>
    <tr><td>sat5</td><td>sat4, ship</td></tr>
  </tbody>
</table>

There are two basic ways to walk through a graph. Depth-first search (DFS) follows one path all the way before it tries another. Breadth-first search (BFS) checks everything one step away, then everything two steps away, and so on.

BFS is the one that finds shortest paths. It can't reach a node in five steps before it has looked at every node you can reach in four. So **the first time BFS reaches a node, it got there by a shortest path.**

Imagine 0 is the base and 9 is the ship. BFS checks 1, 2, and 3 first. Then it checks their neighbors, and it gets from 3 to 9. That's two moves. The long ways around, through 7 and 8 or through 4, 5, and 6, never get the chance to win.

<Picture src="/images/bfsrocket.gif" credit="VisuAlgo" maxWidth={500} alt="An animation of breadth-first search from node 0. Nodes 1, 2 and 3 are marked as one step away, then 4, 7 and 9 as two steps away. Node 9 is reached through 3." width={600} height={390} />

### How do you get the path, and not just the distance?

BFS tells you when you've arrived, but you also need to know how you got there. So leave yourself a note at every node: the node you came from the first time you reached it.

When you get to the ship, read the notes backward. Which node led to the ship? Which node led to that one? Keep going until you're back at the base, then reverse the list.

The notes have a second use. If a node already has one, you've been there before, so skip it. That keeps you from going around in circles.

<Steps title="Finding the shortest path from base to ship" frames={[
  { text: 'Put base in the queue. It has no previous node, because it is where the route starts.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['base'] }, values: { queue: 'base' } },
  { text: 'Take base out. Its neighbor sat0 is new, so note that sat0 was reached from base and add it to the queue.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['base'] }, values: { queue: 'sat0', new: 'sat0 from base' } },
  { text: 'Take sat0 out. base has been seen already. sat1, sat3, and sat4 are new, and all three were reached from sat0.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat0'], done: ['base'] }, values: { queue: 'sat1, sat3, sat4', new: 'sat1, sat3, sat4 from sat0' } },
  { text: 'Take sat1 out. Only sat2 is new. It goes to the back of the queue.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat1'], done: ['base','sat0'] }, values: { queue: 'sat3, sat4, sat2', new: 'sat2 from sat1' } },
  { text: 'Take sat3 out. Its neighbors sat0, sat2, and sat4 have all been seen, so nothing is added. The first way we reached them was at least as short.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat3'], done: ['base','sat0','sat1'] }, values: { queue: 'sat4, sat2' } },
  { text: 'Take sat4 out. sat5 is new, and it was reached from sat4.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat4'], done: ['base','sat0','sat1','sat3'] }, values: { queue: 'sat2, sat5', new: 'sat5 from sat4' } },
  { text: 'Take sat2 out. Everything next to it has been seen.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat2'], done: ['base','sat0','sat1','sat3','sat4'] }, values: { queue: 'sat5' } },
  { text: 'Take sat5 out. The ship is new, and it was reached from sat5.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['sat5'], done: ['base','sat0','sat1','sat2','sat3','sat4'] }, values: { queue: 'ship', new: 'ship from sat5' } },
  { text: 'Take the ship out. This is the target, so stop searching and follow the notes back: ship, sat5, sat4, sat0, base.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], on: ['ship'], done: ['base','sat0','sat4','sat5'] }, values: { 'going back': 'ship, sat5, sat4, sat0, base' } },
  { text: 'Reverse that list. The shortest path is base, sat0, sat4, sat5, ship, with 4 moves.', graph: { nodes: { base: [5,30], sat0: [22,40], sat1: [30,8], sat2: [60,8], sat3: [46,27], sat4: [62,46], sat5: [80,36], ship: [96,20] }, edges: [['base','sat0'],['sat0','sat1'],['sat0','sat3'],['sat0','sat4'],['sat1','sat2'],['sat2','sat3'],['sat2','sat4'],['sat3','sat4'],['sat4','sat5'],['sat5','ship']], done: ['base','sat0','sat4','sat5','ship'] }, values: { path: 'base, sat0, sat4, sat5, ship' } }
]} />

These are the notes at the end. sat4 is connected to sat0, sat2, sat3, and sat5, but its note says sat0, because that's the way BFS reached it first.

<table>
  <thead><tr><th>Node</th><th>Reached from</th></tr></thead>
  <tbody>
    <tr><td>base</td><td>nothing, it's the start</td></tr>
    <tr><td>sat0</td><td>base</td></tr>
    <tr><td>sat1</td><td>sat0</td></tr>
    <tr><td>sat3</td><td>sat0</td></tr>
    <tr><td>sat4</td><td>sat0</td></tr>
    <tr><td>sat2</td><td>sat1</td></tr>
    <tr><td>sat5</td><td>sat4</td></tr>
    <tr><td>ship</td><td>sat5</td></tr>
  </tbody>
</table>

## BFS code for any start and end

The course's solution above always goes from `base` to `ship`. This version takes any two nodes. It returns an empty list when there is no path.

<CodeTabs name="path">

```python
class Solution:
    def shortest_path(self, graph: Dict[str, List[str]], start: str, end: str) -> List[str]:
        previous = {start: None}  # Also tells us which nodes we have seen.
        queue = deque([start])
        while queue:
            node = queue.popleft()
            if node == end:
                path = []
                while node is not None:
                    path.append(node)
                    node = previous[node]
                return path[::-1]
            for neighbor in graph.get(node, []):
                if neighbor not in previous:
                    previous[neighbor] = node
                    queue.append(neighbor)
        return []
```

```java
class Solution {
    public List<String> shortestPath(Map<String, List<String>> graph, String start, String end) {
        // Also tells us which nodes we have seen.
        Map<String, String> previous = new HashMap<>();
        previous.put(start, null);
        Queue<String> queue = new ArrayDeque<>();
        queue.add(start);
        while (!queue.isEmpty()) {
            String node = queue.remove();
            if (node.equals(end)) {
                List<String> path = new ArrayList<>();
                while (node != null) {
                    path.add(node);
                    node = previous.get(node);
                }
                Collections.reverse(path);
                return path;
            }
            for (String neighbor : graph.getOrDefault(node, List.of())) {
                if (!previous.containsKey(neighbor)) {
                    previous.put(neighbor, node);
                    queue.add(neighbor);
                }
            }
        }
        return new ArrayList<>();
    }
}
```

```cpp
class Solution {
public:
    vector<string> shortestPath(unordered_map<string, vector<string>>& graph, string start, string end) {
        // Also tells us which nodes we have seen.
        unordered_map<string, string> previous;
        previous[start] = "";
        queue<string> pending;
        pending.push(start);
        while (!pending.empty()) {
            string node = pending.front();
            pending.pop();
            if (node == end) {
                vector<string> path = {node};
                while (node != start) {
                    node = previous[node];
                    path.push_back(node);
                }
                reverse(path.begin(), path.end());
                return path;
            }
            if (!graph.count(node)) {
                continue;
            }
            for (const string& neighbor : graph[node]) {
                if (!previous.count(neighbor)) {
                    previous[neighbor] = node;
                    pending.push(neighbor);
                }
            }
        }
        return {};
    }
};
```

```javascript
function shortestPath(graph, start, end) {
  const previous = new Map([[start, null]]); // Also tells us which nodes we have seen.
  const queue = [start];
  // A moving index, because shift() can copy the rest of the array every time.
  for (let next = 0; next < queue.length; next++) {
    let node = queue[next];
    if (node === end) {
      const path = [];
      while (node !== null) {
        path.push(node);
        node = previous.get(node);
      }
      return path.reverse();
    }
    for (const neighbor of graph[node] ?? []) {
      if (!previous.has(neighbor)) {
        previous.set(neighbor, node);
        queue.push(neighbor);
      }
    }
  }
  return [];
}
```

</CodeTabs>

You may see solutions that put a whole path in the queue instead of a single node. They're a little shorter to write, but they copy the path every time they add a node. One note per node does the same job with far less memory.

## Shortest distance to every node

Often you only need to know how far away each node is. If the nodes are numbered from 0, you can drop the notes and keep a list of distances. A distance of -1 means "not reached yet", so the list also does the job of marking what you've seen. Any node still at -1 when the queue is empty can't be reached.

<CodeTabs name="distances">

```python
class Solution:
    def shortest_distances(self, graph: List[List[int]], start: int) -> List[int]:
        distance = [-1] * len(graph)
        distance[start] = 0
        queue = deque([start])
        while queue:
            node = queue.popleft()
            for neighbor in graph[node]:
                if distance[neighbor] == -1:
                    distance[neighbor] = distance[node] + 1
                    queue.append(neighbor)
        return distance
```

```java
class Solution {
    public int[] shortestDistances(int[][] graph, int start) {
        int[] distance = new int[graph.length];
        Arrays.fill(distance, -1);
        distance[start] = 0;
        Queue<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        while (!queue.isEmpty()) {
            int node = queue.remove();
            for (int neighbor : graph[node]) {
                if (distance[neighbor] == -1) {
                    distance[neighbor] = distance[node] + 1;
                    queue.add(neighbor);
                }
            }
        }
        return distance;
    }
}
```

```cpp
class Solution {
public:
    vector<int> shortestDistances(vector<vector<int>>& graph, int start) {
        vector<int> distance(graph.size(), -1);
        distance[start] = 0;
        queue<int> pending;
        pending.push(start);
        while (!pending.empty()) {
            int node = pending.front();
            pending.pop();
            for (int neighbor : graph[node]) {
                if (distance[neighbor] == -1) {
                    distance[neighbor] = distance[node] + 1;
                    pending.push(neighbor);
                }
            }
        }
        return distance;
    }
};
```

```javascript
function shortestDistances(graph, start) {
  const distance = new Array(graph.length).fill(-1);
  distance[start] = 0;
  const queue = [start];
  for (let next = 0; next < queue.length; next++) {
    const node = queue[next];
    for (const neighbor of graph[node]) {
      if (distance[neighbor] === -1) {
        distance[neighbor] = distance[node] + 1;
        queue.push(neighbor);
      }
    }
  }
  return distance;
}
```

</CodeTabs>

## Shortest path in a grid (LeetCode 1091)

LeetCode asks this question on grids. In Shortest Path in Binary Matrix, you go from the top left to the bottom right through cells marked `0`, moving in any of 8 directions, and return the number of cells on the shortest path, or -1.

A grid is a graph too. Each open cell is a node, and its neighbors are the open cells around it, so you can work them out as you go. The BFS doesn't change.

<CodeTabs name="grid">

```python
class Solution:
    def shortestPathBinaryMatrix(self, grid: List[List[int]]) -> int:
        n = len(grid)
        if grid[0][0] == 1:
            return -1
        grid[0][0] = 1  # Mark a cell as used when it joins the queue.
        queue = deque([(0, 0, 1)])
        while queue:
            row, col, length = queue.popleft()
            if row == n - 1 and col == n - 1:
                return length
            for r in range(row - 1, row + 2):
                for c in range(col - 1, col + 2):
                    if 0 <= r < n and 0 <= c < n and grid[r][c] == 0:
                        grid[r][c] = 1
                        queue.append((r, c, length + 1))
        return -1
```

```java
class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {
        int n = grid.length;
        if (grid[0][0] == 1) {
            return -1;
        }
        grid[0][0] = 1; // Mark a cell as used when it joins the queue.
        Queue<int[]> queue = new ArrayDeque<>();
        queue.add(new int[] {0, 0, 1});
        while (!queue.isEmpty()) {
            int[] cell = queue.remove();
            if (cell[0] == n - 1 && cell[1] == n - 1) {
                return cell[2];
            }
            for (int r = cell[0] - 1; r <= cell[0] + 1; r++) {
                for (int c = cell[1] - 1; c <= cell[1] + 1; c++) {
                    if (r >= 0 && c >= 0 && r < n && c < n && grid[r][c] == 0) {
                        grid[r][c] = 1;
                        queue.add(new int[] {r, c, cell[2] + 1});
                    }
                }
            }
        }
        return -1;
    }
}
```

```cpp
class Solution {
public:
    int shortestPathBinaryMatrix(vector<vector<int>>& grid) {
        int n = grid.size();
        if (grid[0][0] == 1) {
            return -1;
        }
        grid[0][0] = 1; // Mark a cell as used when it joins the queue.
        queue<array<int, 3>> pending;
        pending.push({0, 0, 1});
        while (!pending.empty()) {
            auto [row, col, length] = pending.front();
            pending.pop();
            if (row == n - 1 && col == n - 1) {
                return length;
            }
            for (int r = row - 1; r <= row + 1; r++) {
                for (int c = col - 1; c <= col + 1; c++) {
                    if (r >= 0 && c >= 0 && r < n && c < n && grid[r][c] == 0) {
                        grid[r][c] = 1;
                        pending.push({r, c, length + 1});
                    }
                }
            }
        }
        return -1;
    }
};
```

```javascript
function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] === 1) return -1;
  grid[0][0] = 1; // Mark a cell as used when it joins the queue.
  const queue = [[0, 0, 1]];
  for (let next = 0; next < queue.length; next++) {
    const [row, col, length] = queue[next];
    if (row === n - 1 && col === n - 1) return length;
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        if (grid[r]?.[c] === 0) {
          grid[r][c] = 1;
          queue.push([r, c, length + 1]);
        }
      }
    }
  }
  return -1;
}
```

</CodeTabs>

## Why DFS doesn't find the shortest path

DFS will find a path to the ship, but not always a short one. It takes the first neighbor it sees and keeps going.

In the example above, DFS goes from sat0 to sat1, because sat1 is listed before sat4. From there it continues to sat2, sat3, sat4, sat5, and the ship. That route has 7 moves, and the shortest has 4.

You could make DFS try every path and keep the best one, but the number of paths can grow exponentially. BFS sees each node once. DFS is still the right choice when you only need to know whether a path exists. [BFS vs. DFS](/guides/bfs-vs-dfs) compares the two.

## Time and space complexity

V is the number of nodes (vertices) and E is the number of connections (edges).

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>BFS</td><td>O(V + E)</td><td>O(V)</td><td>Every edge counts the same</td></tr>
    <tr><td>DFS over every path</td><td>Exponential at worst</td><td>O(V)</td><td>Never, for this question</td></tr>
    <tr><td>Dijkstra with a heap</td><td>O((V + E) log V)</td><td>O(V + E)</td><td>Edges have different costs, and none are negative</td></tr>
  </tbody>
</table>

BFS takes each node out of the queue at most once and looks at each node's list of neighbors once. Adding those up gives V + E. The queue and the notes each hold at most one entry per node, so the space is O(V). Following the notes back takes at most V more steps.

These times depend on a queue that removes from the front in constant time. Python's `list.pop(0)` moves every other item along, which can turn a wide search into O(V²). Use a `deque`.

## Common mistakes

- **Marking a node when it leaves the queue.** Mark it when you add it. Otherwise several neighbors can add the same node, and a later one can overwrite the note with a longer route.
- **Not marking the start.** If there's a cycle back to the start, it gets a note of its own, and following the notes back never ends.
- **Forgetting to reverse the path.** The notes lead from the end to the start.
- **Failing on a node with no list.** The ship may not be a key in the map at all. Use a lookup with an empty default, such as `graph.get(node, [])`.
- **Not handling "no path".** If the queue runs out before you reach the target, there is no route. Check what the question wants: null, an empty list, or -1.
- **Using BFS when edges have costs.** The path with the fewest edges isn't always the cheapest.

## Questions people ask

### Does BFS always give the shortest path?

It does when every edge counts the same. Then the shortest path is the one with the fewest edges, and BFS reaches nodes in exactly that order. If edges have different costs, use Dijkstra's algorithm, or Bellman-Ford if a cost can be negative.

### What is the difference between BFS and Dijkstra?

Dijkstra always takes out the node with the smallest total cost so far, so it needs a priority queue. When every edge costs the same, the oldest node in a plain queue is always the closest one, and you don't need the priority queue. BFS is Dijkstra for that simple case.

### Does it work for directed graphs?

Yes. BFS only follows the edges you list. For an undirected graph, list each edge both ways. If the input is a list of pairs, build the adjacency list first by adding each node to the other's list.

### What if there are several shortest paths?

This code returns one of them. Which one depends on the order of the neighbors. The course promises that there is only one, so its tests can compare the exact answer.

### How do you make it faster on a very large graph?

Search from both ends and stop when the two searches meet. This is called bidirectional BFS. Each side only goes about half the distance, and since a search usually grows with every level, two short searches can visit far fewer nodes than one long one. On a directed graph, the search from the end has to follow the edges backward.

## What to practice next

- [Number of Islands](/course/count-islands/walkthrough) uses the same search on a grid, where DFS works just as well.
- [Robot in a Grid](/course/robot-maze/walkthrough) asks whether any path exists, not which one is shortest.
- [Breadth-first search](/course/breadth-first-search) explains the queue from the start.
- [The graph visualizer](/tools/graph-visualizer) lets you draw a graph and watch BFS and DFS take different routes.
- [The pathfinding visualizer](/tools/pathfinding-visualizer) races BFS, Dijkstra's algorithm and A* through a maze you draw.
