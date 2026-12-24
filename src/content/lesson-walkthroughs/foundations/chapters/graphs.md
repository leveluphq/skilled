## What the degree code does

The code above counts how many edges leave each node, which is called the node's **out-degree**. The graph is an adjacency list where the nodes are numbered from 0, so `graph[0]` holds the neighbors of node 0. For `[[1, 2], [2], []]` it returns `[2, 1, 0]`.

In an undirected graph every edge is in two lists, so this gives you each node's **degree**: how many edges touch it. In a directed graph, a node also has an **in-degree**, the number of edges that point to it. To count those, go through all the lists and add 1 for every node you see.

## Adjacency list vs. adjacency matrix

An adjacency list only stores the edges that exist. An adjacency matrix has a cell for every pair of nodes, connected or not. That one difference decides what each is good at.

V is the number of nodes (vertices), and E is the number of edges.

<table>
  <thead><tr><th></th><th>Adjacency list</th><th>Adjacency matrix</th><th>Edge list</th></tr></thead>
  <tbody>
    <tr><td>Space</td><td>O(V + E)</td><td>O(V²)</td><td>O(E)</td></tr>
    <tr><td>Are these two nodes connected?</td><td>O(degree), or O(1) on average with sets</td><td>O(1)</td><td>O(E)</td></tr>
    <tr><td>Get a node's neighbors</td><td>O(degree)</td><td>O(V)</td><td>O(E)</td></tr>
    <tr><td>Add an edge</td><td>O(1)</td><td>O(1)</td><td>O(1)</td></tr>
    <tr><td>Remove an edge</td><td>O(degree)</td><td>O(1)</td><td>O(E)</td></tr>
    <tr><td>Run DFS or BFS</td><td>O(V + E)</td><td>O(V²)</td><td>Turn it into a list first</td></tr>
    <tr><td>Best for</td><td>Most graphs, and most interview questions</td><td>Small graphs, or ones where most nodes are connected</td><td>Input data, and sorting edges by weight</td></tr>
  </tbody>
</table>

**Use an adjacency list unless you have a reason not to.** Most real graphs are sparse, which means each node is connected to only a few of the others. Picture 1,000 people with 50 friends each. The list stores 50,000 entries. The matrix needs 1,000,000 cells, and 95% of them are 0.

A matrix makes sense when the graph is dense, or when you keep asking whether two nodes are connected.

## How to build an adjacency list from edges

Interview problems often give you the number of nodes and a list of edges, and you build the graph yourself. This is the example graph from the lesson, one edge at a time.

<Steps title="Building an adjacency list from a list of edges" frames={[
  { text: 'There are five nodes, 0 to 4. Give each one an empty list, so a node without any edges is still in the graph.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [] }, rows: [{ label: '0:', cells: [''] }, { label: '1:', cells: [''] }, { label: '2:', cells: [''] }, { label: '3:', cells: [''] }, { label: '4:', cells: [''] }] },
  { text: 'Read the first edge, [0, 1]. The graph is undirected, so add 1 to the list of 0 and add 0 to the list of 1.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1']], on: ['0', '1'] }, rows: [{ label: '0:', cells: [1], on: [0] }, { label: '1:', cells: [0], on: [0] }, { label: '2:', cells: [''] }, { label: '3:', cells: [''] }, { label: '4:', cells: [''] }] },
  { text: 'The next edge is [0, 2]. Add 2 to the list of 0 and 0 to the list of 2.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2']], on: ['0', '2'] }, rows: [{ label: '0:', cells: [1, 2], on: [1] }, { label: '1:', cells: [0] }, { label: '2:', cells: [0], on: [0] }, { label: '3:', cells: [''] }, { label: '4:', cells: [''] }] },
  { text: '[1, 3] connects 1 and 3.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3']], on: ['1', '3'] }, rows: [{ label: '0:', cells: [1, 2] }, { label: '1:', cells: [0, 3], on: [1] }, { label: '2:', cells: [0] }, { label: '3:', cells: [1], on: [0] }, { label: '4:', cells: [''] }] },
  { text: '[2, 3] connects 2 and 3.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3']], on: ['2', '3'] }, rows: [{ label: '0:', cells: [1, 2] }, { label: '1:', cells: [0, 3] }, { label: '2:', cells: [0, 3], on: [1] }, { label: '3:', cells: [1, 2], on: [1] }, { label: '4:', cells: [''] }] },
  { text: '[3, 4] connects 3 and 4. That was the last edge. Five edges made ten entries, because each edge is written down at both ends.', graph: { nodes: { '0': [6, 30], '1': [34, 8], '2': [34, 52], '3': [62, 30], '4': [90, 30] }, edges: [['0', '1'], ['0', '2'], ['1', '3'], ['2', '3'], ['3', '4']], on: ['3', '4'] }, rows: [{ label: '0:', cells: [1, 2] }, { label: '1:', cells: [0, 3] }, { label: '2:', cells: [0, 3] }, { label: '3:', cells: [1, 2, 4], on: [2] }, { label: '4:', cells: [3], on: [0] }] }
]} />

Draw your own graph in the [graph visualizer](/tools/graph-visualizer) to see its adjacency list and run a search on it.

Two small changes cover the other kinds of graph:

- **Directed:** only write the edge in the first node's list. `[0, 1]` puts 1 in the list of 0 and leaves the list of 1 alone.
- **Weighted:** store the weight next to the neighbor, such as `(1, 5)` for an edge to node 1 with weight 5.

You can find [the code for both the list and the matrix](/course/implement-a-graph) in the next lesson on graphs.

## Which graph algorithm to use

Once you have the graph, the question usually points to one of a few algorithms.

<table>
  <thead><tr><th>The question asks for</th><th>Use</th></tr></thead>
  <tbody>
    <tr><td>Everything you can reach, or whether a path exists</td><td>[DFS](/course/depth-first-search) or [BFS](/course/breadth-first-search)</td></tr>
    <tr><td>The fewest steps, moves or edges</td><td>[BFS](/course/breadth-first-search)</td></tr>
    <tr><td>The cheapest path when edges have weights</td><td>Dijkstra's algorithm, if no weight is negative</td></tr>
    <tr><td>How many separate groups there are</td><td>DFS or BFS from every unvisited node, or [union-find](/patterns/union-find)</td></tr>
    <tr><td>Whether there is a loop</td><td>[DFS](/course/depth-first-search)</td></tr>
    <tr><td>An order where some things come before others</td><td>Topological sort, on a directed graph with no cycles</td></tr>
  </tbody>
</table>

## Graph vs. tree

A tree is a graph with stricter rules. In a tree there is exactly one path between any two nodes. In a graph there can be several paths, or none.

<table>
  <thead><tr><th></th><th>Tree</th><th>Graph</th></tr></thead>
  <tbody>
    <tr><td>Starting point</td><td>The root</td><td>None. You pick a node</td></tr>
    <tr><td>Cycles</td><td>Never</td><td>Possible</td></tr>
    <tr><td>Connected</td><td>Always</td><td>Not always</td></tr>
    <tr><td>Edges</td><td>One fewer than the nodes</td><td>Any number</td></tr>
    <tr><td>Visited set needed</td><td>No, if you only go from parent to child</td><td>Yes, unless you know it has no cycles and don't mind repeats</td></tr>
  </tbody>
</table>

## Common mistakes

- **Writing an undirected edge once.** Both nodes need it. If you only add it to one list, half of your graph can't be reached from the other half.
- **Forgetting nodes without edges.** They never show up in the edge list. Create an entry for all of the nodes first, then add the edges.
- **Leaving out the visited set.** Even two connected nodes make a loop in an undirected graph, because each one is the other's neighbor.
- **Starting from only one node.** A graph can be in several pieces. If the question is about the whole graph, start again from every node you haven't visited.
- **Calling it O(n).** Say what n is. The time for a full traversal is O(V + E), and E can be much larger than V.

## Questions people ask

### What is a DAG?

A directed acyclic graph: the edges have a direction, and you can never follow them back to where you started. Course prerequisites and the steps of a software build are common examples. You can always put the nodes of a DAG in an order where every edge points forward, and that's what topological sort does.

### How many edges can a graph have?

An undirected graph with V nodes has at most V × (V - 1) / 2 edges, if there are no repeated edges and no node points to itself. For 5 nodes that's 10. A directed graph can have twice as many. This is why O(V + E) becomes O(V²) when a graph is dense.

### How is a grid a graph?

Every cell is a node, and its neighbors are the cells next to it. You don't need to build an adjacency list, because you can work out the neighbors from the row and column. [Number of Islands](/course/count-islands/walkthrough) is the usual example.

### Should I use a hash table or an array for the adjacency list?

If the nodes are numbered from 0 to n - 1, use an array of lists. It's simpler and faster. If they are names, or numbers with large gaps, use a hash table from each node to its neighbors.

### Does BFS find the shortest path in a weighted graph?

Only if all the weights are the same. BFS counts edges, so it could pick one expensive edge over two cheap ones.

## What to practice next

1. [Implement a graph](/course/implement-a-graph) to get used to the adjacency list.
2. [Depth-first search](/course/depth-first-search) and [breadth-first search](/course/breadth-first-search) are behind almost every graph question.
3. [Number of Islands](/course/count-islands/walkthrough) counts the separate groups in a grid.
4. [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) finds the route with the fewest edges.
5. [Robot in a Grid](/course/robot-maze/walkthrough) looks for a way out and remembers the dead ends.
6. [Graph interview questions](/topics/graphs) has the full list.
