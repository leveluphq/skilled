import { SearchMethod } from 'utils/shared/gridSearch';

const pythonHelpers = `

def neighbors(grid, square):
    row, col = square
    near = [(row - 1, col), (row, col + 1),
            (row + 1, col), (row, col - 1)]
    return [(r, c) for r, c in near
            if 0 <= r < len(grid)
            and 0 <= c < len(grid[0]) and grid[r][c]]

def path_to(end, came_from):
    path = []
    square = end if end in came_from else None
    while square is not None:
        path.append(square)
        square = came_from[square]
    return path[::-1]`;

const javascriptHelpers = `

function neighbors(grid, square) {
  const width = grid[0].length;
  const row = Math.floor(square / width);
  const col = square % width;
  const near = [];
  if (row > 0) near.push(square - width);
  if (col < width - 1) near.push(square + 1);
  if (row < grid.length - 1) near.push(square + width);
  if (col > 0) near.push(square - 1);
  return near.filter((next) => costOf(grid, next));
}

function costOf(grid, square) {
  const width = grid[0].length;
  return grid[Math.floor(square / width)][square % width];
}

function pathTo(end, cameFrom) {
  const path = [];
  let square = cameFrom.has(end) ? end : null;
  while (square !== null) {
    path.unshift(square);
    square = cameFrom.get(square);
  }
  return path;
}`;

const pythonDistance = `
    # Steps left if nothing is in the way
    def estimate(square):
        return (abs(square[0] - end[0])
                + abs(square[1] - end[1]))
`;
const javascriptDistance = `
  const width = grid[0].length;
  // Steps left if nothing is in the way
  function estimate(square) {
    const down = Math.floor(square / width) - Math.floor(end / width);
    const across = (square % width) - (end % width);
    return Math.abs(down) + Math.abs(across);
  }
`;
const pythonGrid = `
# grid[row][col] is the cost to step on it.
# 0 is a wall.
# start and end are (row, col)`;
const javascriptGrid = `
// grid[row][col] is the cost to step on it.
// 0 is a wall.
// A square is one number: row * width + col`;

/** The code beside each search. `#@name` ties a line to what the drawing shows. */
export const pathCode: Record<SearchMethod, Record<'python' | 'javascript', string>> = {
  bfs: {
    python: `
from collections import deque
${pythonGrid}
def bfs(grid, start, end):
    came_from = {start: None}
    queue = deque([start]) #@start
    while queue:
        square = queue.popleft() #@take
        if square == end:
            break #@found
        for neighbor in neighbors(grid, square):
            if neighbor not in came_from:
                came_from[neighbor] = square
                queue.append(neighbor)
    return path_to(end, came_from) #@end${pythonHelpers}`,
    javascript: `${javascriptGrid}
function bfs(grid, start, end) {
  const cameFrom = new Map([[start, null]]);
  const queue = [start]; //#@start
  for (let next = 0; next < queue.length; next++) {
    const square = queue[next]; //#@take
    if (square === end) break; //#@found
    for (const neighbor of neighbors(grid, square)) {
      if (!cameFrom.has(neighbor)) {
        cameFrom.set(neighbor, square);
        queue.push(neighbor);
      }
    }
  }
  return pathTo(end, cameFrom); //#@end
}${javascriptHelpers}`,
  },
  dfs: {
    python: `${pythonGrid}
def dfs(grid, start, end):
    came_from = {}
    stack = [(start, None)] #@start
    while stack:
        square, previous = stack.pop() #@take
        if square in came_from:
            continue
        came_from[square] = previous
        if square == end:
            break #@found
        for neighbor in neighbors(grid, square):
            if neighbor not in came_from:
                stack.append((neighbor, square))
    return path_to(end, came_from) #@end${pythonHelpers}`,
    javascript: `${javascriptGrid}
function dfs(grid, start, end) {
  const cameFrom = new Map();
  const stack = [[start, null]]; //#@start
  while (stack.length > 0) {
    const [square, previous] = stack.pop(); //#@take
    if (cameFrom.has(square)) continue;
    cameFrom.set(square, previous);
    if (square === end) break; //#@found
    for (const neighbor of neighbors(grid, square)) {
      if (!cameFrom.has(neighbor)) {
        stack.push([neighbor, square]);
      }
    }
  }
  return pathTo(end, cameFrom); //#@end
}${javascriptHelpers}`,
  },
  dijkstra: {
    python: `
from heapq import heappop, heappush
from math import inf
${pythonGrid}
def dijkstra(grid, start, end):
    cost = {start: 0}
    came_from = {start: None}
    finished = set()
    added = 0  # On a tie, the square added first wins.
    queue = [(0, added, start)] #@start
    while queue:
        _, _, square = heappop(queue) #@take
        if square in finished:
            continue
        finished.add(square)
        if square == end:
            break #@found
        for neighbor in neighbors(grid, square):
            row, col = neighbor
            total = cost[square] + grid[row][col]
            if total < cost.get(neighbor, inf):
                cost[neighbor] = total
                came_from[neighbor] = square
                added += 1
                heappush(queue, (total, added, neighbor))
    return path_to(end, came_from) #@end${pythonHelpers}`,
    javascript: `${javascriptGrid}
function dijkstra(grid, start, end) {
  const cost = new Map([[start, 0]]);
  const cameFrom = new Map([[start, null]]);
  const finished = new Set();
  const queue = [[0, start]]; //#@start
  while (queue.length > 0) {
    // Simple, but a heap would be faster.
    queue.sort((a, b) => a[0] - b[0]);
    const square = queue.shift()[1]; //#@take
    if (finished.has(square)) continue;
    finished.add(square);
    if (square === end) break; //#@found
    for (const neighbor of neighbors(grid, square)) {
      const total = cost.get(square) + costOf(grid, neighbor);
      if (total < (cost.get(neighbor) ?? Infinity)) {
        cost.set(neighbor, total);
        cameFrom.set(neighbor, square);
        queue.push([total, neighbor]);
      }
    }
  }
  return pathTo(end, cameFrom); //#@end
}${javascriptHelpers}`,
  },
  'a-star': {
    python: `
from heapq import heappop, heappush
from math import inf
${pythonGrid}
def a_star(grid, start, end):${pythonDistance}
    cost = {start: 0}
    came_from = {start: None}
    finished = set()
    left = estimate(start)
    queue = [(left, left, start)] #@start
    while queue:
        _, _, square = heappop(queue) #@take
        if square in finished:
            continue
        finished.add(square)
        if square == end:
            break #@found
        for neighbor in neighbors(grid, square):
            row, col = neighbor
            total = cost[square] + grid[row][col]
            if total < cost.get(neighbor, inf):
                cost[neighbor] = total
                came_from[neighbor] = square
                left = estimate(neighbor)
                item = (total + left, left, neighbor)
                heappush(queue, item)
    return path_to(end, came_from) #@end${pythonHelpers}`,
    javascript: `${javascriptGrid}
function aStar(grid, start, end) {${javascriptDistance}
  const cost = new Map([[start, 0]]);
  const cameFrom = new Map([[start, null]]);
  const finished = new Set();
  const left = estimate(start);
  const queue = [[left, left, start]]; //#@start
  while (queue.length > 0) {
    // Simple, but a heap would be faster.
    queue.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const square = queue.shift()[2]; //#@take
    if (finished.has(square)) continue;
    finished.add(square);
    if (square === end) break; //#@found
    for (const neighbor of neighbors(grid, square)) {
      const total = cost.get(square) + costOf(grid, neighbor);
      if (total < (cost.get(neighbor) ?? Infinity)) {
        cost.set(neighbor, total);
        cameFrom.set(neighbor, square);
        const left = estimate(neighbor);
        queue.push([total + left, left, neighbor]);
      }
    }
  }
  return pathTo(end, cameFrom); //#@end
}${javascriptHelpers}`,
  },
  greedy: {
    python: `
from heapq import heappop, heappush
${pythonGrid}
def greedy_best_first(grid, start, end):${pythonDistance}
    came_from = {start: None}
    queue = [(estimate(start), start)] #@start
    while queue:
        _, square = heappop(queue) #@take
        if square == end:
            break #@found
        for neighbor in neighbors(grid, square):
            if neighbor not in came_from:
                came_from[neighbor] = square
                item = (estimate(neighbor), neighbor)
                heappush(queue, item)
    return path_to(end, came_from) #@end${pythonHelpers}`,
    javascript: `${javascriptGrid}
function greedyBestFirst(grid, start, end) {${javascriptDistance}
  const cameFrom = new Map([[start, null]]);
  const queue = [[estimate(start), start]]; //#@start
  while (queue.length > 0) {
    // Simple, but a heap would be faster.
    queue.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const square = queue.shift()[1]; //#@take
    if (square === end) break; //#@found
    for (const neighbor of neighbors(grid, square)) {
      if (!cameFrom.has(neighbor)) {
        cameFrom.set(neighbor, square);
        queue.push([estimate(neighbor), neighbor]);
      }
    }
  }
  return pathTo(end, cameFrom); //#@end
}${javascriptHelpers}`,
  },
};
