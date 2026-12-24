import { GraphMethod } from 'utils/shared/graphSteps';

type Code = Record<'python' | 'javascript', string>;

/** The code beside each algorithm. `#@name` ties a line to the steps in graphSteps.ts. */
export const graphCode: Record<GraphMethod | 'cycles-undirected', Code> = {
  bfs: {
    python: `
from collections import deque

# graph["A"] is the list of A's neighbors
def bfs(graph, start):
    queue = deque([start]) #@start
    seen = {start}
    order = []
    while queue:
        node = queue.popleft() #@take
        order.append(node)
        for neighbor in graph[node]:
            if neighbor not in seen: #@check
                seen.add(neighbor) #@add
                queue.append(neighbor)
    return order #@end`,
    javascript: `
// graph.A is the list of A's neighbors
function bfs(graph, start) {
  const queue = [start]; //#@start
  const seen = new Set([start]);
  const order = [];
  // A moving index, because shift() can be slow.
  for (let next = 0; next < queue.length; next++) {
    const node = queue[next]; //#@take
    order.push(node);
    for (const neighbor of graph[node]) {
      if (!seen.has(neighbor)) { //#@check
        seen.add(neighbor); //#@add
        queue.push(neighbor);
      }
    }
  }
  return order; //#@end
}`,
  },
  dfs: {
    python: `
# graph["A"] is the list of A's neighbors
def dfs(graph, start):
    seen = set() #@start
    order = []

    def visit(node):
        seen.add(node) #@visit
        order.append(node)
        for neighbor in graph[node]: #@back
            if neighbor not in seen: #@check
                visit(neighbor) #@go

    visit(start)
    return order #@end`,
    javascript: `
// graph.A is the list of A's neighbors
function dfs(graph, start) {
  const seen = new Set(); //#@start
  const order = [];

  function visit(node) {
    seen.add(node); //#@visit
    order.push(node);
    for (const neighbor of graph[node]) { //#@back
      if (!seen.has(neighbor)) { //#@check
        visit(neighbor); //#@go
      }
    }
  }

  visit(start);
  return order; //#@end
}`,
  },
  'dfs-stack': {
    python: `
# graph["A"] is the list of A's neighbors
def dfs(graph, start):
    stack = [start] #@start
    seen = set()
    order = []
    while stack:
        node = stack.pop() #@take
        if node in seen:
            continue #@stale
        seen.add(node)
        order.append(node)
        # Reversed, so the first one ends up on top.
        for neighbor in reversed(graph[node]):
            if neighbor not in seen: #@check
                stack.append(neighbor) #@add
    return order #@end`,
    javascript: `
// graph.A is the list of A's neighbors
function dfs(graph, start) {
  const stack = [start]; //#@start
  const seen = new Set();
  const order = [];
  while (stack.length > 0) {
    const node = stack.pop(); //#@take
    if (seen.has(node)) continue; //#@stale
    seen.add(node);
    order.push(node);
    // Reversed, so the first one ends up on top.
    for (const neighbor of [...graph[node]].reverse()) {
      if (!seen.has(neighbor)) { //#@check
        stack.push(neighbor); //#@add
      }
    }
  }
  return order; //#@end
}`,
  },
  dijkstra: {
    python: `
from heapq import heappop, heappush
from math import inf

# graph["A"] is a list of (neighbor, weight) pairs
def dijkstra(graph, start):
    distance = {node: inf for node in graph}
    distance[start] = 0 #@start
    came_from = {}
    queue = [(0, start)]
    while queue:
        so_far, node = heappop(queue) #@take
        if so_far > distance[node]:
            continue #@stale
        for neighbor, weight in graph[node]:
            total = so_far + weight
            if total < distance[neighbor]: #@check
                distance[neighbor] = total #@update
                came_from[neighbor] = node
                heappush(queue, (total, neighbor))
    return distance, came_from #@end`,
    javascript: `
// graph.A is a list of [neighbor, weight] pairs
function dijkstra(graph, start) {
  const distance = {};
  for (const node in graph) distance[node] = Infinity;
  distance[start] = 0; //#@start
  const cameFrom = {};
  const queue = [[0, start]];
  while (queue.length > 0) {
    // Simple, but a heap would be faster.
    queue.sort(
      (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1),
    );
    const [soFar, node] = queue.shift(); //#@take
    if (soFar > distance[node]) continue; //#@stale
    for (const [neighbor, weight] of graph[node]) {
      const total = soFar + weight;
      if (total < distance[neighbor]) { //#@check
        distance[neighbor] = total; //#@update
        cameFrom[neighbor] = node;
        queue.push([total, neighbor]);
      }
    }
  }
  return [distance, cameFrom]; //#@end
}`,
  },
  'topological-sort': {
    python: `
from collections import deque

# graph["A"] is the list of nodes A points to
def topological_sort(graph):
    in_degree = {node: 0 for node in graph}
    for node in graph:
        for neighbor in graph[node]:
            in_degree[neighbor] += 1 #@count
    first = [n for n in graph if in_degree[n] == 0] #@ready
    ready = deque(first)
    order = []
    while ready:
        node = ready.popleft() #@take
        order.append(node)
        for neighbor in graph[node]:
            in_degree[neighbor] -= 1 #@remove
            if in_degree[neighbor] == 0:
                ready.append(neighbor) #@add
    if len(order) < len(graph):
        return None #@cycle
    return order #@end`,
    javascript: `
// graph.A is the list of nodes A points to
function topologicalSort(graph) {
  const nodes = Object.keys(graph);
  const inDegree = {};
  for (const node of nodes) inDegree[node] = 0;
  for (const node of nodes) {
    for (const neighbor of graph[node]) {
      inDegree[neighbor]++; //#@count
    }
  }
  const ready = nodes.filter((n) => inDegree[n] === 0); //#@ready
  const order = [];
  while (ready.length > 0) {
    const node = ready.shift(); //#@take
    order.push(node);
    for (const neighbor of graph[node]) {
      inDegree[neighbor]--; //#@remove
      if (inDegree[neighbor] === 0) {
        ready.push(neighbor); //#@add
      }
    }
  }
  if (order.length < nodes.length) return null; //#@cycle
  return order; //#@end
}`,
  },
  components: {
    python: `
# graph["A"] is the list of A's neighbors
def connected_components(graph):
    seen = set() #@start
    components = []
    for start in graph:
        if start in seen:
            continue #@skip
        seen.add(start)
        stack = [start] #@new
        component = []
        while stack:
            node = stack.pop()
            component.append(node) #@take
            for neighbor in graph[node]:
                if neighbor not in seen:
                    seen.add(neighbor)
                    stack.append(neighbor) #@add
        components.append(component) #@finish
    return components #@end`,
    javascript: `
// graph.A is the list of A's neighbors
function connectedComponents(graph) {
  const seen = new Set(); //#@start
  const components = [];
  for (const start of Object.keys(graph)) {
    if (seen.has(start)) continue; //#@skip
    seen.add(start);
    const stack = [start]; //#@new
    const component = [];
    while (stack.length > 0) {
      const node = stack.pop();
      component.push(node); //#@take
      for (const neighbor of graph[node]) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          stack.push(neighbor); //#@add
        }
      }
    }
    components.push(component); //#@finish
  }
  return components; //#@end
}`,
  },
  cycles: {
    python: `
# graph["A"] is the list of nodes A points to
def find_cycle(graph):
    state = {} #@start
    path = []

    def visit(node):
        state[node] = "on the path" #@visit
        path.append(node)
        for neighbor in graph[node]:
            if state.get(neighbor) == "on the path":
                return path[path.index(neighbor):] #@found
            if neighbor not in state: #@check
                cycle = visit(neighbor)
                if cycle:
                    return cycle
        state[path.pop()] = "finished" #@leave
        return None

    for node in graph:
        if node not in state:
            cycle = visit(node)
            if cycle:
                return cycle
    return None #@end`,
    javascript: `
// graph.A is the list of nodes A points to
function findCycle(graph) {
  const state = {}; //#@start
  const path = [];

  function visit(node) {
    state[node] = 'on the path'; //#@visit
    path.push(node);
    for (const neighbor of graph[node]) {
      if (state[neighbor] === 'on the path') {
        return path.slice(path.indexOf(neighbor)); //#@found
      }
      if (!state[neighbor]) { //#@check
        const cycle = visit(neighbor);
        if (cycle) return cycle;
      }
    }
    state[path.pop()] = 'finished'; //#@leave
    return null;
  }

  for (const node of Object.keys(graph)) {
    const cycle = state[node] ? null : visit(node);
    if (cycle) return cycle;
  }
  return null; //#@end
}`,
  },
  'cycles-undirected': {
    python: `
# graph["A"] is the list of A's neighbors
def find_cycle(graph):
    state = {} #@start
    path = []

    def visit(node, parent):
        state[node] = "on the path" #@visit
        path.append(node)
        for neighbor in graph[node]:
            if neighbor == parent:
                continue #@parent
            if state.get(neighbor) == "on the path":
                return path[path.index(neighbor):] #@found
            if neighbor not in state: #@check
                cycle = visit(neighbor, node)
                if cycle:
                    return cycle
        state[path.pop()] = "finished" #@leave
        return None

    for node in graph:
        if node not in state:
            cycle = visit(node, None)
            if cycle:
                return cycle
    return None #@end`,
    javascript: `
// graph.A is the list of A's neighbors
function findCycle(graph) {
  const state = {}; //#@start
  const path = [];

  function visit(node, parent) {
    state[node] = 'on the path'; //#@visit
    path.push(node);
    for (const neighbor of graph[node]) {
      if (neighbor === parent) continue; //#@parent
      if (state[neighbor] === 'on the path') {
        return path.slice(path.indexOf(neighbor)); //#@found
      }
      if (!state[neighbor]) { //#@check
        const cycle = visit(neighbor, node);
        if (cycle) return cycle;
      }
    }
    state[path.pop()] = 'finished'; //#@leave
    return null;
  }

  for (const node of Object.keys(graph)) {
    const cycle = state[node] ? null : visit(node, null);
    if (cycle) return cycle;
  }
  return null; //#@end
}`,
  },
  prim: {
    python: `
from heapq import heappop, heappush

# graph["A"] is a list of (neighbor, weight) pairs
def prim(graph, start):
    in_tree = set()
    tree = []
    total = 0
    queue = [(0, start, None)] #@start
    while queue:
        weight, node, parent = heappop(queue)
        if node in in_tree:
            continue #@stale
        in_tree.add(node) #@join
        total += weight
        if parent is not None:
            tree.append((parent, node))
        for neighbor, cost in graph[node]:
            if neighbor not in in_tree:
                edge = (cost, neighbor, node)
                heappush(queue, edge)
    return tree, total #@end`,
    javascript: `
// graph.A is a list of [neighbor, weight] pairs
function prim(graph, start) {
  const inTree = new Set();
  const tree = [];
  let total = 0;
  const queue = [[0, start, '']]; //#@start
  const byWeight = (a, b) =>
    a[0] - b[0] ||
    (a[1] + ' ' + a[2] < b[1] + ' ' + b[2] ? -1 : 1);
  while (queue.length > 0) {
    // Simple, but a heap would be faster.
    queue.sort(byWeight);
    const [weight, node, parent] = queue.shift();
    if (inTree.has(node)) continue; //#@stale
    inTree.add(node); //#@join
    total += weight;
    if (parent) tree.push([parent, node]);
    for (const [neighbor, cost] of graph[node]) {
      if (!inTree.has(neighbor)) {
        queue.push([cost, neighbor, node]);
      }
    }
  }
  return [tree, total]; //#@end
}`,
  },
  kruskal: {
    python: `
# edges is a list of (node, node, weight)
def kruskal(nodes, edges):
    parent = {node: node for node in nodes}

    def find(node):  # the name of the node's group
        while parent[node] != node:
            node = parent[node]
        return node

    tree = []
    total = 0
    edges = sorted(edges, key=lambda edge: edge[2]) #@sort
    for a, b, weight in edges:
        group_a, group_b = find(a), find(b)
        if group_a == group_b:
            continue #@skip
        parent[group_a] = group_b #@keep
        tree.append((a, b))
        total += weight
    return tree, total #@end`,
    javascript: `
// edges is a list of [node, node, weight]
function kruskal(nodes, edges) {
  const parent = {};
  for (const node of nodes) parent[node] = node;

  function find(node) { // the name of the node's group
    while (parent[node] !== node) node = parent[node];
    return node;
  }

  const tree = [];
  let total = 0;
  const sorted = [...edges].sort((a, b) => a[2] - b[2]); //#@sort
  for (const [a, b, weight] of sorted) {
    const groupA = find(a);
    const groupB = find(b);
    if (groupA === groupB) continue; //#@skip
    parent[groupA] = groupB; //#@keep
    tree.push([a, b]);
    total += weight;
  }
  return [tree, total]; //#@end
}`,
  },
};
