## DFS step by step

The code above takes a graph as an adjacency list and returns the nodes in the order it visits them. Here it is on a small graph with a loop: `[[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]`. The top of the stack is on the right.

<Steps title="DFS from node 0, using a stack" frames={[
  { text: 'Put the start, 0, on the stack.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], on: ['0'] }, rows: [{ label: 'Stack', cells: [0] }, { label: 'Visited', cells: [''] }] },
  { text: 'Take 0 off the stack and visit it. Add its neighbors 2 and then 1, so that 1 is on top and comes off first.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], on: ['0'] }, rows: [{ label: 'Stack', cells: [2, 1] }, { label: 'Visited', cells: [0] }] },
  { text: 'Take 1 off and visit it. We have visited 0 already, so only its other neighbor, 3, goes on the stack. 2 is still waiting underneath.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0'], on: ['1'] }, rows: [{ label: 'Stack', cells: [2, 3] }, { label: 'Visited', cells: [0, 1] }] },
  { text: 'Take 3 off and visit it. Its neighbors 4 and 2 are new, so add both. 2 is on the stack twice now, because we found it from 0 and again from 3.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1'], on: ['3'] }, rows: [{ label: 'Stack', cells: [2, 4, 2] }, { label: 'Visited', cells: [0, 1, 3] }] },
  { text: 'Take the top 2 off and visit it. Both of its neighbors are visited, so this path has reached its end.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '3'], on: ['2'] }, rows: [{ label: 'Stack', cells: [2, 4] }, { label: 'Visited', cells: [0, 1, 3, 2] }] },
  { text: 'Take off the next one, 4, and visit it. Its only neighbor is 3, which is visited.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '3', '2'], on: ['4'] }, rows: [{ label: 'Stack', cells: [2] }, { label: 'Visited', cells: [0, 1, 3, 2, 4] }] },
  { text: 'Take off the last 2. We have visited it already, so skip it.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '3', '4'], on: ['2'] }, rows: [{ label: 'Stack', cells: [''] }, { label: 'Visited', cells: [0, 1, 3, 2, 4] }] },
  { text: 'The stack is empty, so the search is done. DFS visited 0, 1, 3, 2, 4.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], done: ['0', '1', '2', '3', '4'] }, rows: [{ label: 'Stack', cells: [''] }, { label: 'Visited', cells: [0, 1, 3, 2, 4] }] }
]} />

The search went from 0 to 1 to 3 to 2 before it backed up to 4. It reached 2 the long way round, even though 2 is right next to the start. That's why DFS doesn't give you the shortest path.

Notice when the code marks a node as visited: when it comes off the stack, not when it goes on. A node can be on the stack twice, so you check again as you take it off.

## Recursive DFS on an adjacency list

With recursion, the call stack does the work. Visit the node, then call the same function on each neighbor you haven't visited. This gives you the same order as the code with a stack.

<CodeTabs name="recursive">

```python
def dfs(graph, start):
    visited = set()
    order = []

    def visit(node):
        visited.add(node)
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in visited:
                visit(neighbor)

    visit(start)
    return order
```

```java
class Solution {
    public List<Integer> dfs(int[][] graph, int start) {
        List<Integer> order = new ArrayList<>();
        visit(graph, start, new boolean[graph.length], order);
        return order;
    }

    private void visit(int[][] graph, int node, boolean[] visited, List<Integer> order) {
        visited[node] = true;
        order.add(node);
        for (int neighbor : graph[node]) {
            if (!visited[neighbor]) {
                visit(graph, neighbor, visited, order);
            }
        }
    }
}
```

```cpp
class Solution {
public:
    vector<int> dfs(vector<vector<int>>& graph, int start) {
        vector<int> order;
        vector<bool> visited(graph.size(), false);
        visit(graph, start, visited, order);
        return order;
    }

private:
    void visit(vector<vector<int>>& graph, int node, vector<bool>& visited, vector<int>& order) {
        visited[node] = true;
        order.push_back(node);
        for (int neighbor : graph[node]) {
            if (!visited[neighbor]) {
                visit(graph, neighbor, visited, order);
            }
        }
    }
};
```

```javascript
function dfs(graph, start) {
  const visited = new Set();
  const order = [];

  function visit(node) {
    visited.add(node);
    order.push(node);
    for (const neighbor of graph[node]) {
      if (!visited.has(neighbor)) visit(neighbor);
    }
  }

  visit(start);
  return order;
}
```

</CodeTabs>

Start with this one in an interview. It's shorter, and it's easy to add work before or after the loop. Use your own stack when a path could be thousands of nodes long.

## What DFS is used for

- **Is there a path?** Start at one node and see if you reach the other.
- **How many separate groups are there?** Go through all the nodes. Each time you find one you haven't visited, add 1 and run DFS from it. [Number of Islands](/course/count-islands/walkthrough) does this on a grid.
- **Is there a cycle?** The next section has the code.
- **What order can I do these in?** Add each node to a list when its call ends, then reverse the list. On a directed graph with no cycles, every node comes before the ones it points to. This is topological sort.
- **What are all the combinations?** Backtracking is DFS that undoes its last choice when it backs up. [Backtracking](/patterns/backtracking) has the template.

## How to find a cycle in a directed graph

A visited set isn't enough here. If two paths lead to the same node, you reach it twice, and that's not a cycle. A cycle means you reached a node that is still **on the path you are following**.

So give each node one of three states: not visited, on the current path, or finished. When you step onto a node, mark it as on the path. When all of its neighbors are done, mark it as finished. If you ever meet a node that's on the path, you've found a cycle.

This is the main idea in Course Schedule (LeetCode 207), where a cycle means the courses can never be finished.

<CodeTabs name="has-cycle">

```python
def has_cycle(graph):
    NEW, ON_PATH, FINISHED = 0, 1, 2
    state = [NEW] * len(graph)

    def visit(node):
        state[node] = ON_PATH
        for neighbor in graph[node]:
            if state[neighbor] == ON_PATH:
                return True
            if state[neighbor] == NEW and visit(neighbor):
                return True
        state[node] = FINISHED
        return False

    return any(state[node] == NEW and visit(node) for node in range(len(graph)))
```

```java
class Solution {
    private static final int NEW = 0;
    private static final int ON_PATH = 1;
    private static final int FINISHED = 2;

    public boolean hasCycle(int[][] graph) {
        int[] state = new int[graph.length];
        for (int node = 0; node < graph.length; node++) {
            if (state[node] == NEW && visit(graph, node, state)) {
                return true;
            }
        }
        return false;
    }

    private boolean visit(int[][] graph, int node, int[] state) {
        state[node] = ON_PATH;
        for (int neighbor : graph[node]) {
            if (state[neighbor] == ON_PATH) {
                return true;
            }
            if (state[neighbor] == NEW && visit(graph, neighbor, state)) {
                return true;
            }
        }
        state[node] = FINISHED;
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool hasCycle(vector<vector<int>>& graph) {
        vector<State> state(graph.size(), NEW);
        for (size_t node = 0; node < graph.size(); node++) {
            if (state[node] == NEW && visit(graph, node, state)) {
                return true;
            }
        }
        return false;
    }

private:
    enum State { NEW, ON_PATH, FINISHED };

    bool visit(vector<vector<int>>& graph, int node, vector<State>& state) {
        state[node] = ON_PATH;
        for (int neighbor : graph[node]) {
            if (state[neighbor] == ON_PATH) {
                return true;
            }
            if (state[neighbor] == NEW && visit(graph, neighbor, state)) {
                return true;
            }
        }
        state[node] = FINISHED;
        return false;
    }
};
```

```javascript
function hasCycle(graph) {
  const NEW = 0;
  const ON_PATH = 1;
  const FINISHED = 2;
  const state = new Array(graph.length).fill(NEW);

  function visit(node) {
    state[node] = ON_PATH;
    for (const neighbor of graph[node]) {
      if (state[neighbor] === ON_PATH) return true;
      if (state[neighbor] === NEW && visit(neighbor)) return true;
    }
    state[node] = FINISHED;
    return false;
  }

  return graph.some((_, node) => state[node] === NEW && visit(node));
}
```

</CodeTabs>

An undirected graph is simpler. Every edge goes both ways, so ignore the node you just came from. If you meet any other visited node, there's a cycle.

## Time and space complexity

V is the number of nodes and E is the number of edges. DFS visits each node once and looks at each edge once, or twice if the graph is undirected.

<table>
  <thead><tr><th>Version</th><th>Time</th><th>Extra space at worst</th></tr></thead>
  <tbody>
    <tr><td>Recursive</td><td>O(V + E)</td><td>O(V) for the visited set and the call stack</td></tr>
    <tr><td>With a stack, as in the code above</td><td>O(V + E)</td><td>O(V + E), because a node can be on the stack more than once</td></tr>
    <tr><td>On an adjacency matrix</td><td>O(V²)</td><td>O(V) with recursion</td></tr>
    <tr><td>On a grid with m rows and n columns</td><td>O(m × n)</td><td>O(m × n)</td></tr>
    <tr><td>On a tree with height h</td><td>O(n)</td><td>O(h) with recursion, and no visited set</td></tr>
  </tbody>
</table>

## Common mistakes

- **No visited set.** In a graph with a cycle, the search goes around forever. A tree doesn't need one.
- **Marking nodes too late in the recursive version.** Mark the node as the first thing you do. If you mark it after the loop, its neighbors will call it again.
- **Starting from one node only.** DFS reaches what is connected to the start and nothing else. For a whole graph, loop over all the nodes.
- **Running out of call stack.** Python stops at about 1,000 nested calls. A path longer than that needs your own stack.
- **Using it for the shortest path.** The first path DFS finds can be the longest one. Use [breadth-first search](/course/breadth-first-search).

## Questions people ask

### Is preorder traversal the same as DFS?

Preorder is one kind of DFS on a tree. Inorder and postorder are DFS too. They visit the tree the same way and use the node's value at a different moment. [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) has the code for all three.

### Why do the stack and recursive versions sometimes visit nodes in a different order?

A stack gives back the last item first. If you push the neighbors in their normal order, you visit the last neighbor first. The ten-language code pushes them in reverse, so both versions match. Both are correct DFS either way.

### Can you mark nodes as visited when you push them?

You can, and it keeps every node on the stack at most once. It's fine for counting or for checking if a path exists. The order can change, though, and it may no longer follow one path to its end. In the drawing, 2 would be marked at the start and visited last.

### Should I use DFS or BFS?

Use BFS for the fewest steps. For everything else, DFS is usually shorter to write. [BFS vs. DFS](/guides/bfs-vs-dfs) goes through the cases.

## What to practice next

1. [Number of Islands](/course/count-islands/walkthrough) is the best first DFS problem.
2. [Robot in a Grid](/course/robot-maze/walkthrough) adds a memory of the dead ends.
3. [Generate all permutations](/course/generate-all-permutations/walkthrough) is DFS over choices, with no graph in sight.
4. [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) is DFS on a tree.
5. [The graph visualizer](/tools/graph-visualizer) steps through DFS on a graph you draw.
