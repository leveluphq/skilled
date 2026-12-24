## BFS step by step

The code above takes a graph as an adjacency list and returns the nodes in the order it visits them. Here it is on a small graph with a loop: `[[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]`. The front of the queue is on the left.

<Steps title="BFS from node 0, using a queue" frames={[
  { text: 'Put the start, 0, in the queue and mark it as visited.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], on: ['0'] }, rows: [{ label: 'Queue', cells: [0] }, { label: 'Order', cells: [''] }] },
  { text: 'Take 0 from the front. Its neighbors 1 and 2 are new, so mark both and add them to the back. They are one step from the start.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], on: ['0'] }, rows: [{ label: 'Queue', cells: [1, 2] }, { label: 'Order', cells: [0] }] },
  { text: 'Take out 1. We have marked 0 already. 3 is new, so mark it and add it behind 2. It is two steps from the start.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0'], on: ['1'] }, rows: [{ label: 'Queue', cells: [2, 3] }, { label: 'Order', cells: [0, 1] }] },
  { text: 'Take out 2. It leads to 3 as well, but 3 was marked when it went into the queue, so it does not go in again.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1'], on: ['2'] }, rows: [{ label: 'Queue', cells: [3] }, { label: 'Order', cells: [0, 1, 2] }] },
  { text: 'Take out 3. Every node one step away came out before it. 4 is new, so mark it and add it. It is three steps away.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '2'], on: ['3'] }, rows: [{ label: 'Queue', cells: [4] }, { label: 'Order', cells: [0, 1, 2, 3] }] },
  { text: 'Take out 4. It has no new neighbors, and the queue is empty.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '2', '3'], on: ['4'] }, rows: [{ label: 'Queue', cells: [''] }, { label: 'Order', cells: [0, 1, 2, 3, 4] }] },
  { text: 'BFS visited 0, 1, 2, 3, 4. That is the start, then everything one step away, then two steps, then three.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '2', '3', '4'] }, rows: [{ label: 'Queue', cells: [''] }, { label: 'Order', cells: [0, 1, 2, 3, 4] }] }
]} />

A queue gives back the oldest item first. Nodes that are close to the start go in early, so they come out early too. That's all it takes to visit the graph in order of distance.

## BFS one level at a time

Often you need to know how far away each node is, and the order alone doesn't tell you. The simplest way is to use two lists in place of the queue: the level you're on, and the next one. When you finish a level, move to the next.

For the graph above this returns `[[0], [1, 2], [3], [4]]`. A node's distance from the start is the position of its list.

<CodeTabs name="levels">

```python
def bfs_levels(graph, start):
    visited = {start}
    levels = []
    level = [start]
    while level:
        levels.append(level)
        next_level = []
        for node in level:
            for neighbor in graph[node]:
                if neighbor not in visited:
                    visited.add(neighbor)
                    next_level.append(neighbor)
        level = next_level
    return levels
```

```java
class Solution {
    public List<List<Integer>> bfsLevels(int[][] graph, int start) {
        boolean[] visited = new boolean[graph.length];
        visited[start] = true;
        List<List<Integer>> levels = new ArrayList<>();
        List<Integer> level = List.of(start);
        while (!level.isEmpty()) {
            levels.add(level);
            List<Integer> nextLevel = new ArrayList<>();
            for (int node : level) {
                for (int neighbor : graph[node]) {
                    if (!visited[neighbor]) {
                        visited[neighbor] = true;
                        nextLevel.add(neighbor);
                    }
                }
            }
            level = nextLevel;
        }
        return levels;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> bfsLevels(vector<vector<int>>& graph, int start) {
        vector<bool> visited(graph.size(), false);
        visited[start] = true;
        vector<vector<int>> levels;
        vector<int> level = {start};
        while (!level.empty()) {
            levels.push_back(level);
            vector<int> nextLevel;
            for (int node : level) {
                for (int neighbor : graph[node]) {
                    if (!visited[neighbor]) {
                        visited[neighbor] = true;
                        nextLevel.push_back(neighbor);
                    }
                }
            }
            level = nextLevel;
        }
        return levels;
    }
};
```

```javascript
function bfsLevels(graph, start) {
  const visited = new Set([start]);
  const levels = [];
  let level = [start];
  while (level.length > 0) {
    levels.push(level);
    const nextLevel = [];
    for (const node of level) {
      for (const neighbor of graph[node]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          nextLevel.push(neighbor);
        }
      }
    }
    level = nextLevel;
  }
  return levels;
}
```

</CodeTabs>

You'll also see this done with one queue, by saving its size before each level and taking out that many nodes. [Level order traversal](/course/tree-traversal-in-order-pre-order-post-order) uses that version on a tree.

## Find the shortest path with BFS

BFS reaches every node by a shortest path, as long as all edges count the same. To get the path itself, write down where you came from the first time you see each node. When you reach the target, follow those notes back to the start and reverse them.

The notes also tell you which nodes you've visited, so you don't need a separate set.

<CodeTabs name="shortest-path">

```python
from collections import deque

def shortest_path(graph, start, target):
    came_from = {start: None}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == target:
            path = []
            while node is not None:
                path.append(node)
                node = came_from[node]
            return path[::-1]
        for neighbor in graph[node]:
            if neighbor not in came_from:
                came_from[neighbor] = node
                queue.append(neighbor)
    return []
```

```java
class Solution {
    public List<Integer> shortestPath(int[][] graph, int start, int target) {
        Map<Integer, Integer> cameFrom = new HashMap<>();
        cameFrom.put(start, null);
        Queue<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        while (!queue.isEmpty()) {
            int node = queue.remove();
            if (node == target) {
                List<Integer> path = new ArrayList<>();
                for (Integer step = target; step != null; step = cameFrom.get(step)) {
                    path.add(step);
                }
                Collections.reverse(path);
                return path;
            }
            for (int neighbor : graph[node]) {
                if (!cameFrom.containsKey(neighbor)) {
                    cameFrom.put(neighbor, node);
                    queue.add(neighbor);
                }
            }
        }
        return List.of();
    }
}
```

```cpp
class Solution {
public:
    vector<int> shortestPath(vector<vector<int>>& graph, int start, int target) {
        // The start points at itself, so we know where to stop.
        unordered_map<int, int> cameFrom = {{start, start}};
        queue<int> pending;
        pending.push(start);
        while (!pending.empty()) {
            int node = pending.front();
            pending.pop();
            if (node == target) {
                vector<int> path = {target};
                while (path.back() != start) {
                    path.push_back(cameFrom[path.back()]);
                }
                reverse(path.begin(), path.end());
                return path;
            }
            for (int neighbor : graph[node]) {
                if (!cameFrom.count(neighbor)) {
                    cameFrom[neighbor] = node;
                    pending.push(neighbor);
                }
            }
        }
        return {};
    }
};
```

```javascript
function shortestPath(graph, start, target) {
  const cameFrom = new Map([[start, null]]);
  const queue = [start];
  // A moving index, because shift() can move every item left.
  for (let front = 0; front < queue.length; front++) {
    const node = queue[front];
    if (node === target) {
      const path = [];
      for (let step = target; step !== null; step = cameFrom.get(step)) path.push(step);
      return path.reverse();
    }
    for (const neighbor of graph[node]) {
      if (!cameFrom.has(neighbor)) {
        cameFrom.set(neighbor, node);
        queue.push(neighbor);
      }
    }
  }
  return [];
}
```

</CodeTabs>

From 0 to 4 in the graph above it returns `[0, 1, 3, 4]`. The path `[0, 2, 3, 4]` is just as short. You get the one that BFS found first. If there's no path, you get an empty list.

When edges have different weights, one long edge can cost more than two short ones, and BFS won't notice. Use Dijkstra's algorithm there.

## BFS from several starting points

Sometimes the question has more than one start: how long until every orange next to a rotten one goes bad (LeetCode 994), or how far each cell is from the nearest exit. You don't need to run BFS from each of them. Put all of the starts in the queue at the beginning and run it once. The first search to reach a node came from the closest start.

## Time and space complexity

V is the number of nodes and E is the number of edges.

<table>
  <thead><tr><th>Where it runs</th><th>Time</th><th>Extra space at worst</th></tr></thead>
  <tbody>
    <tr><td>Adjacency list</td><td>O(V + E)</td><td>O(V) for the queue and the visited set</td></tr>
    <tr><td>Adjacency matrix</td><td>O(V²)</td><td>O(V)</td></tr>
    <tr><td>Grid with m rows and n columns</td><td>O(m × n)</td><td>O(m × n)</td></tr>
    <tr><td>Tree with n nodes</td><td>O(n)</td><td>O(w), the widest level, and no visited set</td></tr>
  </tbody>
</table>

Each node enters the queue once, which is the V. For each node you look at all of its neighbors, and over the whole search that adds up to the E.

## Common mistakes

- **Marking a node when it leaves the queue.** By then other nodes may have added it again. Mark it when you add it, as the drawing shows with 3.
- **Using a slow queue.** Removing from the front of an array can move every other item, and so can adding to the front. The lesson's Python and JavaScript code adds to the front with `insert(0, ...)` and `unshift` to keep things simple. For a large graph, use `deque` in Python and a moving index in JavaScript.
- **Trusting it with weights.** BFS finds the fewest edges, which is only the cheapest path when all edges cost the same.
- **Forgetting to mark the start.** One of its neighbors will add it again.
- **Assuming everything gets visited.** BFS reaches what is connected to the start. In a graph with several pieces, start again from each node you haven't visited.

## Questions people ask

### Can BFS be recursive?

It can, by passing the next level to the same function, but it gains you nothing. The call stack works last in, first out, and BFS needs first in, first out. You still have to carry a queue around, so use a loop.

### Does BFS on a tree need a visited set?

No. There's only one way to reach each node from the root, so you can't see a node twice. If you can also move from a child to its parent, you need one.

### What is BFS used for?

Anything with the word fewest or nearest in it: the fewest moves in a puzzle, the way out of a maze, the closest match to where you are, or people within two connections of you. It also visits a tree level by level.

### Is BFS better than DFS?

For the shortest path, yes. If you only need to visit everything, both take O(V + E) time and DFS is usually less code. [BFS vs. DFS](/guides/bfs-vs-dfs) compares them on the same graph.

## What to practice next

1. [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) is the path code from this page as an interview question.
2. [Number of Islands](/course/count-islands/walkthrough) has a BFS solution on a grid.
3. [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) uses BFS to list each row of a tree.
4. [The graph visualizer](/tools/graph-visualizer) steps through BFS on a graph you draw.
5. [Graph interview questions](/topics/graphs) has the full list.
