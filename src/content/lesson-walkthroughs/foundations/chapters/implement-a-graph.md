## How the graph class works

This builds the graph from the picture at the top of the lesson and then takes out d, the vertex with the most work to undo.

<Steps title="Adding vertices and edges, then removing vertex d" frames={[
  { text: 'Add the vertices a, b, c, d and e. Each one gets an empty list.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], d: [62, 24], e: [38, 6] }, edges: [] }, rows: [{ label: 'a:', cells: [''] }, { label: 'b:', cells: [''] }, { label: 'c:', cells: [''] }, { label: 'd:', cells: [''] }, { label: 'e:', cells: [''] }] },
  { text: 'Add an edge between a and b. The graph is undirected, so b goes into the list of a, and a goes into the list of b.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], d: [62, 24], e: [38, 6] }, edges: [['a', 'b']], on: ['a', 'b'] }, rows: [{ label: 'a:', cells: ['b'] }, { label: 'b:', cells: ['a'] }, { label: 'c:', cells: [''] }, { label: 'd:', cells: [''] }, { label: 'e:', cells: [''] }] },
  { text: 'Add the other edges the same way: a and c, a and d, b and d, d and e.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], d: [62, 24], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'd'], ['d', 'e']] }, rows: [{ label: 'a:', cells: ['b', 'c', 'd'] }, { label: 'b:', cells: ['a', 'd'] }, { label: 'c:', cells: ['a'] }, { label: 'd:', cells: ['a', 'b', 'e'] }, { label: 'e:', cells: ['d'] }] },
  { text: 'Now remove d. Deleting its own list is quick, but the lists of a, b and e still point to it.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c']] }, rows: [{ label: 'a:', cells: ['b', 'c', 'd'], off: [2] }, { label: 'b:', cells: ['a', 'd'], off: [1] }, { label: 'c:', cells: ['a'] }, { label: 'e:', cells: ['d'], off: [0] }] },
  { text: 'Go through every other list and take d out. The list of a is now b and c.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c']], on: ['a'] }, rows: [{ label: 'a:', cells: ['b', 'c'] }, { label: 'b:', cells: ['a', 'd'], off: [1] }, { label: 'c:', cells: ['a'] }, { label: 'e:', cells: ['d'], off: [0] }] },
  { text: 'The list of b is now just a.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c']], on: ['b'] }, rows: [{ label: 'a:', cells: ['b', 'c'] }, { label: 'b:', cells: ['a'] }, { label: 'c:', cells: ['a'] }, { label: 'e:', cells: ['d'], off: [0] }] },
  { text: 'c was never connected to d, but we had to look at its list to find out. The list of e is empty now.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c']], on: ['c', 'e'] }, rows: [{ label: 'a:', cells: ['b', 'c'] }, { label: 'b:', cells: ['a'] }, { label: 'c:', cells: ['a'] }, { label: 'e:', cells: [''] }] },
  { text: 'e has no edges left, and it is still in the graph. Removing a vertex only removes that vertex and its edges.', graph: { nodes: { a: [38, 40], b: [14, 24], c: [62, 56], e: [38, 6] }, edges: [['a', 'b'], ['a', 'c']] }, rows: [{ label: 'a:', cells: ['b', 'c'] }, { label: 'b:', cells: ['a'] }, { label: 'c:', cells: ['a'] }, { label: 'e:', cells: [''] }] }
]} />

The [graph visualizer](/tools/graph-visualizer) lets you draw a graph and watch each algorithm use the adjacency list.

In a directed graph, only the first vertex of an edge gets an entry. Removing a vertex still means checking every list, because any vertex could point to it.

## Build an adjacency list from edges

Most interview problems don't ask for a class. They give you `n` nodes, numbered from 0, and a list of edges. Then an array of lists is all you need.

<CodeTabs name="adjacency-list">

```python
def build_graph(n, edges):
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)  # Leave this line out for a directed graph
    return graph
```

```java
class Solution {
    public List<List<Integer>> buildGraph(int n, int[][] edges) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int node = 0; node < n; node++) {
            graph.add(new ArrayList<>());
        }
        for (int[] edge : edges) {
            graph.get(edge[0]).add(edge[1]);
            graph.get(edge[1]).add(edge[0]); // Leave this line out for a directed graph
        }
        return graph;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> buildGraph(int n, vector<vector<int>>& edges) {
        vector<vector<int>> graph(n);
        for (auto& edge : edges) {
            graph[edge[0]].push_back(edge[1]);
            graph[edge[1]].push_back(edge[0]); // Leave this line out for a directed graph
        }
        return graph;
    }
};
```

```javascript
function buildGraph(n, edges) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a); // Leave this line out for a directed graph
  }
  return graph;
}
```

</CodeTabs>

With 5 nodes and the edges `[[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]`, you get `[[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]`.

For a **weighted** graph, store a pair in place of the neighbor. In Python that's `graph[a].append((b, weight))`. In Java use an `int[]` with two values, in C++ a `pair<int, int>`, and in JavaScript `[b, weight]`.

If the nodes are names, use a hash table from each name to its list, as the class does. In Python, `defaultdict(list)` creates each list the first time you need it.

## Adjacency matrix implementation

A matrix is a grid with a row and a column for every node. Put a 1 where two nodes are connected.

<CodeTabs name="adjacency-matrix">

```python
def build_matrix(n, edges):
    matrix = [[0] * n for _ in range(n)]
    for a, b in edges:
        matrix[a][b] = 1
        matrix[b][a] = 1  # Leave this line out for a directed graph
    return matrix
```

```java
class Solution {
    public int[][] buildMatrix(int n, int[][] edges) {
        int[][] matrix = new int[n][n];
        for (int[] edge : edges) {
            matrix[edge[0]][edge[1]] = 1;
            matrix[edge[1]][edge[0]] = 1; // Leave this line out for a directed graph
        }
        return matrix;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> buildMatrix(int n, vector<vector<int>>& edges) {
        vector<vector<int>> matrix(n, vector<int>(n, 0));
        for (auto& edge : edges) {
            matrix[edge[0]][edge[1]] = 1;
            matrix[edge[1]][edge[0]] = 1; // Leave this line out for a directed graph
        }
        return matrix;
    }
};
```

```javascript
function buildMatrix(n, edges) {
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [a, b] of edges) {
    matrix[a][b] = 1;
    matrix[b][a] = 1; // Leave this line out for a directed graph
  }
  return matrix;
}
```

</CodeTabs>

For weights, store the weight where the 1 is. Pick a value for "no edge" that can't be a real weight, such as infinity.

## Time and space complexity

V is the number of vertices, E is the number of edges, and the degree of a vertex is how many neighbors it has.

<table>
  <thead><tr><th>Operation</th><th>Adjacency list (the class)</th><th>Adjacency matrix</th></tr></thead>
  <tbody>
    <tr><td>Add a vertex</td><td>O(1)</td><td>O(V²) if you copy it to a bigger grid</td></tr>
    <tr><td>Add an edge</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Remove an edge</td><td>O(degree)</td><td>O(1)</td></tr>
    <tr><td>Remove a vertex</td><td>O(V + E)</td><td>O(V²) if you copy it to a smaller grid</td></tr>
    <tr><td>Check if two vertices are connected</td><td>O(degree)</td><td>O(1)</td></tr>
    <tr><td>Go through a vertex's neighbors</td><td>O(degree)</td><td>O(V)</td></tr>
    <tr><td>Space</td><td>O(V + E)</td><td>O(V²)</td></tr>
  </tbody>
</table>

If you check or remove edges a lot, store the neighbors in a set in place of a list. Both become O(1) on average, and the same edge can't be added twice.

[Adjacency list vs. adjacency matrix](/course/graphs) explains when each one is the better choice. For most problems it's the list.

## Common mistakes

- **Adding the same vertex twice.** `addVertex` puts in a new empty list, so a second call wipes out the edges the vertex had. Check whether it exists first if that could happen.
- **Adding an edge to a vertex that isn't there.** What happens depends on the language. Python, Java and JavaScript throw an error. C++ and Go create the vertex. Swift does nothing and doesn't tell you.
- **Sharing one list between all the nodes.** In Python, `[[]] * n` makes n references to the same list, so every edge shows up everywhere. In JavaScript, `new Array(n).fill([])` does the same.
- **Removing a vertex from its own entry only.** The edges that point to it stay behind, and your next traversal will fail when it follows one.
- **Adding an undirected edge from a vertex to itself.** The class writes it twice in the same list. Add a check if the problem allows those edges.

## Questions people ask

### Should the neighbors be in a list or a set?

Use a list when you mostly walk through the neighbors, which is what DFS and BFS do. It's simpler, and it keeps the order you added them in. Use a set when you need to check or remove single edges quickly.

### Can removing a vertex be faster?

In an undirected graph, yes. The vertex's own list tells you which other lists mention it, so you only have to fix those. In a directed graph you'd have to store the incoming edges as well.

### How do I run DFS or BFS on this graph?

Start at any vertex, look up its neighbors in the adjacency list, and keep a set of the ones you've visited. [Depth-first search](/course/depth-first-search) and [breadth-first search](/course/breadth-first-search) both have code that takes the list from `buildGraph` as it is.

### Do I need a graph class in an interview?

Only if the question asks for one. Otherwise build the array of lists or the hash table in a few lines and get to the traversal, which is usually the real question.

## What to practice next

1. [Number of Islands](/course/count-islands/walkthrough) is a graph you don't have to build, because the grid already is one.
2. [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) gives you an adjacency list with names, like the one in the class.
3. [Robot in a Grid](/course/robot-maze/walkthrough) searches a grid for a way out.
4. [Union-find](/patterns/union-find) is another way to keep track of what is connected.
5. [Graph interview questions](/topics/graphs) has the full list.
