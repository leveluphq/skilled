import { Flashcard } from './flashcards';

const deck = 'Code templates';

/** Cards whose answer is code, the same in every language. */
export const templateCards: Flashcard[] = [
  {
    id: 'code-two-pointers',
    deck,
    front: 'Write two pointers: find two numbers in a sorted array that add up to a target.',
    back: ['Too small: move left. Too big: move right. O(n) time, O(1) space.'],
    code: {
      python: `
def two_sum(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []`,
      java: `
int[] twoSum(int[] nums, int target) {
    int left = 0, right = nums.length - 1;
    while (left < right) {
        int total = nums[left] + nums[right];
        if (total == target) return new int[] {left, right};
        if (total < target) left++;
        else right--;
    }
    return new int[] {};
}`,
      cpp: `
vector<int> twoSum(vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        int total = nums[left] + nums[right];
        if (total == target) return {left, right};
        if (total < target) left++;
        else right--;
    }
    return {};
}`,
      javascript: `
function twoSum(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const total = nums[left] + nums[right];
    if (total === target) return [left, right];
    if (total < target) left++;
    else right--;
  }
  return [];
}`,
    },
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  },
  {
    id: 'code-sliding-window',
    deck,
    front:
      'Write a sliding window: the length of the longest part of a string without a repeated letter.',
    back: [
      'Add the letter on the right. While the window breaks the rule, remove from the left. O(n) time.',
    ],
    code: {
      python: `
def longest_unique(s):
    window = set()
    left = best = 0
    for right, c in enumerate(s):
        while c in window:
            window.remove(s[left])
            left += 1
        window.add(c)
        best = max(best, right - left + 1)
    return best`,
      java: `
int longestUnique(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        while (window.contains(s.charAt(right))) {
            window.remove(s.charAt(left));
            left++;
        }
        window.add(s.charAt(right));
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `
int longestUnique(string s) {
    unordered_set<char> window;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        while (window.count(s[right])) {
            window.erase(s[left]);
            left++;
        }
        window.insert(s[right]);
        best = max(best, right - left + 1);
    }
    return best;
}`,
      javascript: `
function longestUnique(s) {
  const window = new Set();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    while (window.has(s[right])) {
      window.delete(s[left]);
      left++;
    }
    window.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  },
  {
    id: 'code-binary-search',
    deck,
    front:
      'Write binary search for a boundary: the first position in a sorted array whose value is at least the target.',
    back: [
      'hi starts at n, one past the end, so “none” has an answer too. Keep mid when it might be the answer. O(log n) time.',
    ],
    code: {
      python: `
def lower_bound(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      java: `
int lowerBound(int[] nums, int target) {
    int lo = 0, hi = nums.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      cpp: `
int lowerBound(vector<int>& nums, int target) {
    int lo = 0, hi = nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
      javascript: `
function lowerBound(nums, target) {
  let lo = 0;
  let hi = nums.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    },
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'code-prefix-sums',
    deck,
    front: 'Write prefix sums with a hash map: count the runs of neighbors that add up to k.',
    back: [
      'Start the map with one total of 0, for runs that begin at the first number. Look up before you add. O(n) time and space.',
    ],
    code: {
      python: `
def count_runs(nums, k):
    seen = {0: 1}
    total = count = 0
    for num in nums:
        total += num
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,
      java: `
int countRuns(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);
    int total = 0, count = 0;
    for (int num : nums) {
        total += num;
        count += seen.getOrDefault(total - k, 0);
        seen.merge(total, 1, Integer::sum);
    }
    return count;
}`,
      cpp: `
int countRuns(vector<int>& nums, int k) {
    unordered_map<int, int> seen = {{0, 1}};
    int total = 0, count = 0;
    for (int num : nums) {
        total += num;
        if (seen.count(total - k)) count += seen[total - k];
        seen[total]++;
    }
    return count;
}`,
      javascript: `
function countRuns(nums, k) {
  const seen = new Map([[0, 1]]);
  let total = 0;
  let count = 0;
  for (const num of nums) {
    total += num;
    count += seen.get(total - k) || 0;
    seen.set(total, (seen.get(total) || 0) + 1);
  }
  return count;
}`,
    },
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  },
  {
    id: 'code-bfs',
    deck,
    front:
      'Write BFS: the fewest edges from start to goal, or -1. graph[node] lists the neighbors of a node.',
    back: [
      'Mark a node when you put it in the queue. If you wait until you take it out, it can be added twice. O(V + E) time.',
    ],
    code: {
      python: `
def fewest_edges(graph, start, goal):
    distance = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        if node == goal:
            return distance[node]
        for neighbor in graph[node]:
            if neighbor not in distance:
                distance[neighbor] = distance[node] + 1
                queue.append(neighbor)
    return -1`,
      java: `
int fewestEdges(int[][] graph, int start, int goal) {
    Map<Integer, Integer> distance = new HashMap<>();
    Queue<Integer> queue = new ArrayDeque<>();
    distance.put(start, 0);
    queue.add(start);
    while (!queue.isEmpty()) {
        int node = queue.remove();
        if (node == goal) return distance.get(node);
        for (int neighbor : graph[node]) {
            if (!distance.containsKey(neighbor)) {
                distance.put(neighbor, distance.get(node) + 1);
                queue.add(neighbor);
            }
        }
    }
    return -1;
}`,
      cpp: `
int fewestEdges(vector<vector<int>>& graph, int start, int goal) {
    unordered_map<int, int> distance = {{start, 0}};
    queue<int> waiting;
    waiting.push(start);
    while (!waiting.empty()) {
        int node = waiting.front();
        waiting.pop();
        if (node == goal) return distance[node];
        for (int neighbor : graph[node]) {
            if (!distance.count(neighbor)) {
                distance[neighbor] = distance[node] + 1;
                waiting.push(neighbor);
            }
        }
    }
    return -1;
}`,
      javascript: `
function fewestEdges(graph, start, goal) {
  const distance = new Map([[start, 0]]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    if (node === goal) return distance.get(node);
    for (const neighbor of graph[node]) {
      if (!distance.has(neighbor)) {
        distance.set(neighbor, distance.get(node) + 1);
        queue.push(neighbor);
      }
    }
  }
  return -1;
}`,
    },
    link: { href: '/guides/bfs-vs-dfs', title: 'BFS vs. DFS' },
  },
  {
    id: 'code-level-order',
    deck,
    front: 'Write level order traversal: the values of a binary tree, one list for each level.',
    back: [
      'The number of nodes in the queue at the start of a round is the size of that level. O(n) time.',
    ],
    code: {
      python: `
def level_order(root):
    levels = []
    queue = deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels`,
      java: `
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> levels = new ArrayList<>();
    Queue<TreeNode> queue = new ArrayDeque<>();
    if (root != null) queue.add(root);
    while (!queue.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        for (int size = queue.size(); size > 0; size--) {
            TreeNode node = queue.remove();
            level.add(node.val);
            if (node.left != null) queue.add(node.left);
            if (node.right != null) queue.add(node.right);
        }
        levels.add(level);
    }
    return levels;
}`,
      cpp: `
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> levels;
    queue<TreeNode*> waiting;
    if (root) waiting.push(root);
    while (!waiting.empty()) {
        vector<int> level;
        for (int size = waiting.size(); size > 0; size--) {
            TreeNode* node = waiting.front();
            waiting.pop();
            level.push_back(node->val);
            if (node->left) waiting.push(node->left);
            if (node->right) waiting.push(node->right);
        }
        levels.push_back(level);
    }
    return levels;
}`,
      javascript: `
function levelOrder(root) {
  const levels = [];
  let row = root ? [root] : [];
  while (row.length > 0) {
    levels.push(row.map((node) => node.val));
    const next = [];
    for (const node of row) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    row = next;
  }
  return levels;
}`,
    },
    link: { href: '/tools/binary-tree-visualizer', title: 'Tree traversal visualizer' },
  },
  {
    id: 'code-flood-fill',
    deck,
    front: 'Write DFS on a grid: count the groups of 1s that touch up, down, left or right.',
    back: [
      'Check the edges of the grid first, then the value, then mark the cell before you go on. O(rows × columns) time.',
    ],
    code: {
      python: `
def count_groups(grid):
    def visit(row, col):
        if row < 0 or row == len(grid) or col < 0 or col == len(grid[0]):
            return
        if grid[row][col] != 1:
            return
        grid[row][col] = 0
        visit(row + 1, col)
        visit(row - 1, col)
        visit(row, col + 1)
        visit(row, col - 1)

    count = 0
    for row in range(len(grid)):
        for col in range(len(grid[0])):
            if grid[row][col] == 1:
                count += 1
                visit(row, col)
    return count`,
      java: `
int countGroups(int[][] grid) {
    int count = 0;
    for (int row = 0; row < grid.length; row++) {
        for (int col = 0; col < grid[0].length; col++) {
            if (grid[row][col] == 1) {
                count++;
                visit(grid, row, col);
            }
        }
    }
    return count;
}

void visit(int[][] grid, int row, int col) {
    if (row < 0 || row == grid.length || col < 0 || col == grid[0].length) return;
    if (grid[row][col] != 1) return;
    grid[row][col] = 0;
    visit(grid, row + 1, col);
    visit(grid, row - 1, col);
    visit(grid, row, col + 1);
    visit(grid, row, col - 1);
}`,
      cpp: `
void visit(vector<vector<int>>& grid, int row, int col) {
    int rows = grid.size(), cols = grid[0].size();
    if (row < 0 || row == rows || col < 0 || col == cols) return;
    if (grid[row][col] != 1) return;
    grid[row][col] = 0;
    visit(grid, row + 1, col);
    visit(grid, row - 1, col);
    visit(grid, row, col + 1);
    visit(grid, row, col - 1);
}

int countGroups(vector<vector<int>>& grid) {
    int count = 0;
    for (size_t row = 0; row < grid.size(); row++) {
        for (size_t col = 0; col < grid[0].size(); col++) {
            if (grid[row][col] == 1) {
                count++;
                visit(grid, row, col);
            }
        }
    }
    return count;
}`,
      javascript: `
function countGroups(grid) {
  const visit = (row, col) => {
    if (row < 0 || row === grid.length || col < 0 || col === grid[0].length) return;
    if (grid[row][col] !== 1) return;
    grid[row][col] = 0;
    visit(row + 1, col);
    visit(row - 1, col);
    visit(row, col + 1);
    visit(row, col - 1);
  };
  let count = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (grid[row][col] === 1) {
        count++;
        visit(row, col);
      }
    }
  }
  return count;
}`,
    },
    link: { href: '/course/count-islands/walkthrough', title: 'Number of Islands solution' },
  },
  {
    id: 'code-subsets',
    deck,
    front: 'Write backtracking: every subset of a list of numbers.',
    back: [
      'Choose, explore, undo. Save a copy of the path, because the path itself keeps changing. O(n × 2ⁿ) time.',
    ],
    code: {
      python: `
def subsets(nums):
    result, path = [], []

    def explore(start):
        result.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            explore(i + 1)
            path.pop()

    explore(0)
    return result`,
      java: `
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, 0, new ArrayList<>(), result);
    return result;
}

void explore(int[] nums, int start, List<Integer> path, List<List<Integer>> result) {
    result.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        explore(nums, i + 1, path, result);
        path.remove(path.size() - 1);
    }
}`,
      cpp: `
void explore(vector<int>& nums, size_t start, vector<int>& path,
             vector<vector<int>>& result) {
    result.push_back(path);
    for (size_t i = start; i < nums.size(); i++) {
        path.push_back(nums[i]);
        explore(nums, i + 1, path, result);
        path.pop_back();
    }
}

vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> result;
    vector<int> path;
    explore(nums, 0, path, result);
    return result;
}`,
      javascript: `
function subsets(nums) {
  const result = [];
  const path = [];
  const explore = (start) => {
    result.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      explore(i + 1);
      path.pop();
    }
  };
  explore(0);
  return result;
}`,
    },
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'code-permutations',
    deck,
    front: 'Write backtracking: every order of a list of different numbers.',
    back: [
      'Every place can take any number that isn’t in the path yet. Save the path when it is full. O(n × n!) time.',
    ],
    code: {
      python: `
def permutations(nums):
    result, path = [], []
    used = [False] * len(nums)

    def explore():
        if len(path) == len(nums):
            result.append(path[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            explore()
            path.pop()
            used[i] = False

    explore()
    return result`,
      java: `
List<List<Integer>> permutations(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    explore(nums, new boolean[nums.length], new ArrayList<>(), result);
    return result;
}

void explore(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> result) {
    if (path.size() == nums.length) {
        result.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(nums[i]);
        explore(nums, used, path, result);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}`,
      cpp: `
void explore(vector<int>& nums, vector<bool>& used, vector<int>& path,
             vector<vector<int>>& result) {
    if (path.size() == nums.size()) {
        result.push_back(path);
        return;
    }
    for (size_t i = 0; i < nums.size(); i++) {
        if (used[i]) continue;
        used[i] = true;
        path.push_back(nums[i]);
        explore(nums, used, path, result);
        path.pop_back();
        used[i] = false;
    }
}

vector<vector<int>> permutations(vector<int>& nums) {
    vector<vector<int>> result;
    vector<int> path;
    vector<bool> used(nums.size(), false);
    explore(nums, used, path, result);
    return result;
}`,
      javascript: `
function permutations(nums) {
  const result = [];
  const path = [];
  const used = new Array(nums.length).fill(false);
  const explore = () => {
    if (path.length === nums.length) {
      result.push([...path]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]);
      explore();
      path.pop();
      used[i] = false;
    }
  };
  explore();
  return result;
}`,
    },
    link: {
      href: '/course/generate-all-permutations/walkthrough',
      title: 'Permutations solution',
    },
  },
  {
    id: 'code-monotonic-stack',
    deck,
    front: 'Write a monotonic stack: the next larger number to the right of each number, or -1.',
    back: [
      'The stack holds positions that are still waiting. A larger number answers all the smaller ones on top. O(n) time, because each position is pushed once.',
    ],
    code: {
      python: `
def next_larger(nums):
    result = [-1] * len(nums)
    stack = []
    for i, num in enumerate(nums):
        while stack and nums[stack[-1]] < num:
            result[stack.pop()] = num
        stack.append(i)
    return result`,
      java: `
int[] nextLarger(int[] nums) {
    int[] result = new int[nums.length];
    Arrays.fill(result, -1);
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
            result[stack.pop()] = nums[i];
        }
        stack.push(i);
    }
    return result;
}`,
      cpp: `
vector<int> nextLarger(vector<int>& nums) {
    vector<int> result(nums.size(), -1);
    stack<int> waiting;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!waiting.empty() && nums[waiting.top()] < nums[i]) {
            result[waiting.top()] = nums[i];
            waiting.pop();
        }
        waiting.push(i);
    }
    return result;
}`,
      javascript: `
function nextLarger(nums) {
  const result = new Array(nums.length).fill(-1);
  const stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      result[stack.pop()] = nums[i];
    }
    stack.push(i);
  }
  return result;
}`,
    },
    link: { href: '/patterns/monotonic-stack', title: 'Monotonic stack' },
  },
  {
    id: 'code-heap',
    deck,
    front: 'Write top k with a heap: the k largest numbers of an array, in any order.',
    back: [
      'A min heap of size k. The smallest of the k is on top, ready to be thrown out. O(n log k) time. JavaScript has no built-in heap, so say that and assume one, or write it.',
    ],
    code: {
      python: `
def k_largest(nums, k):
    heap = []
    for num in nums:
        heappush(heap, num)
        if len(heap) > k:
            heappop(heap)
    return heap`,
      java: `
List<Integer> kLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int num : nums) {
        heap.add(num);
        if (heap.size() > k) heap.poll();
    }
    return new ArrayList<>(heap);
}`,
      cpp: `
vector<int> kLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;
    for (int num : nums) {
        heap.push(num);
        if ((int)heap.size() > k) heap.pop();
    }
    vector<int> result;
    for (; !heap.empty(); heap.pop()) result.push_back(heap.top());
    return result;
}`,
      javascript: `
function kLargest(nums, k) {
  const heap = new MinHeap();
  for (const num of nums) {
    heap.push(num);
    if (heap.size() > k) heap.pop();
  }
  const result = [];
  while (heap.size() > 0) result.push(heap.pop());
  return result;
}`,
    },
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'code-union-find',
    deck,
    front: 'Write union-find: count the groups in a graph with n nodes and a list of edges.',
    back: [
      'Each node points to a parent, and the top of the tree names the group. Every successful join makes one group fewer. Shortening the path in find keeps it fast.',
    ],
    code: {
      python: `
def count_components(n, edges):
    parent = list(range(n))

    def find(node):
        while parent[node] != node:
            parent[node] = parent[parent[node]]
            node = parent[node]
        return node

    count = n
    for a, b in edges:
        a, b = find(a), find(b)
        if a != b:
            parent[a] = b
            count -= 1
    return count`,
      java: `
int countComponents(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int count = n;
    for (int[] edge : edges) {
        int a = find(parent, edge[0]), b = find(parent, edge[1]);
        if (a != b) {
            parent[a] = b;
            count--;
        }
    }
    return count;
}

int find(int[] parent, int node) {
    while (parent[node] != node) {
        parent[node] = parent[parent[node]];
        node = parent[node];
    }
    return node;
}`,
      cpp: `
int find(vector<int>& parent, int node) {
    while (parent[node] != node) {
        parent[node] = parent[parent[node]];
        node = parent[node];
    }
    return node;
}

int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> parent(n);
    for (int i = 0; i < n; i++) parent[i] = i;
    int count = n;
    for (auto& edge : edges) {
        int a = find(parent, edge[0]), b = find(parent, edge[1]);
        if (a != b) {
            parent[a] = b;
            count--;
        }
    }
    return count;
}`,
      javascript: `
function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (node) => {
    while (parent[node] !== node) {
      parent[node] = parent[parent[node]];
      node = parent[node];
    }
    return node;
  };
  let count = n;
  for (const [x, y] of edges) {
    const a = find(x);
    const b = find(y);
    if (a !== b) {
      parent[a] = b;
      count--;
    }
  }
  return count;
}`,
    },
    link: { href: '/patterns/union-find', title: 'Union-find' },
  },
  {
    id: 'code-topological-sort',
    deck,
    front:
      'Write a topological sort: an order for n tasks, where each pair [a, b] says that a comes before b. Return an empty list if there is none.',
    back: [
      'Count how many tasks each one waits for. Start with those that wait for nothing. If some never get their turn, there is a cycle. O(V + E) time.',
    ],
    code: {
      python: `
def task_order(n, pairs):
    after = [[] for _ in range(n)]
    waiting = [0] * n
    for a, b in pairs:
        after[a].append(b)
        waiting[b] += 1

    order = [task for task in range(n) if waiting[task] == 0]
    for task in order:
        for other in after[task]:
            waiting[other] -= 1
            if waiting[other] == 0:
                order.append(other)
    return order if len(order) == n else []`,
      java: `
List<Integer> taskOrder(int n, int[][] pairs) {
    List<List<Integer>> after = new ArrayList<>();
    for (int i = 0; i < n; i++) after.add(new ArrayList<>());
    int[] waiting = new int[n];
    for (int[] pair : pairs) {
        after.get(pair[0]).add(pair[1]);
        waiting[pair[1]]++;
    }

    List<Integer> order = new ArrayList<>();
    for (int task = 0; task < n; task++) {
        if (waiting[task] == 0) order.add(task);
    }
    for (int i = 0; i < order.size(); i++) {
        for (int other : after.get(order.get(i))) {
            if (--waiting[other] == 0) order.add(other);
        }
    }
    return order.size() == n ? order : new ArrayList<>();
}`,
      cpp: `
vector<int> taskOrder(int n, vector<vector<int>>& pairs) {
    vector<vector<int>> after(n);
    vector<int> waiting(n);
    for (auto& pair : pairs) {
        after[pair[0]].push_back(pair[1]);
        waiting[pair[1]]++;
    }

    vector<int> order;
    for (int task = 0; task < n; task++) {
        if (waiting[task] == 0) order.push_back(task);
    }
    for (size_t i = 0; i < order.size(); i++) {
        for (int other : after[order[i]]) {
            if (--waiting[other] == 0) order.push_back(other);
        }
    }
    if ((int)order.size() < n) return {};
    return order;
}`,
      javascript: `
function taskOrder(n, pairs) {
  const after = Array.from({ length: n }, () => []);
  const waiting = new Array(n).fill(0);
  for (const [a, b] of pairs) {
    after[a].push(b);
    waiting[b]++;
  }

  const order = [];
  for (let task = 0; task < n; task++) {
    if (waiting[task] === 0) order.push(task);
  }
  for (const task of order) {
    for (const other of after[task]) {
      waiting[other]--;
      if (waiting[other] === 0) order.push(other);
    }
  }
  return order.length === n ? order : [];
}`,
    },
    link: { href: '/topics/graphs', title: 'Graph problems' },
  },
  {
    id: 'code-reverse-list',
    deck,
    front: 'Write the loop that reverses a linked list.',
    back: [
      'Save the next node before you change the link, or you lose the rest of the list. Return prev, because the current node ends at null.',
    ],
    code: {
      python: `
def reverse_list(head):
    prev = None
    while head:
        rest = head.next
        head.next = prev
        prev = head
        head = rest
    return prev`,
      java: `
ListNode reverseList(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode rest = head.next;
        head.next = prev;
        prev = head;
        head = rest;
    }
    return prev;
}`,
      cpp: `
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* rest = head->next;
        head->next = prev;
        prev = head;
        head = rest;
    }
    return prev;
}`,
      javascript: `
function reverseList(head) {
  let prev = null;
  while (head) {
    const rest = head.next;
    head.next = prev;
    prev = head;
    head = rest;
  }
  return prev;
}`,
    },
    link: {
      href: '/course/reverse-a-linked-list/walkthrough',
      title: 'Reverse Linked List solution',
    },
  },
  {
    id: 'code-middle-node',
    deck,
    front: 'Write fast and slow pointers: the middle node of a linked list.',
    back: [
      'Fast moves two nodes while slow moves one, so slow is halfway when fast runs out. With an even length this gives the second of the two middle nodes.',
    ],
    code: {
      python: `
def middle_node(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow`,
      java: `
ListNode middleNode(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}`,
      cpp: `
ListNode* middleNode(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}`,
      javascript: `
function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}`,
    },
    link: { href: '/tools/linked-list-visualizer', title: 'Linked list visualizer' },
  },
  {
    id: 'code-merge-intervals',
    deck,
    front: 'Write merge intervals: join the ones that overlap.',
    back: [
      'Sort by start. Keep the larger of the two ends, because the second interval can lie inside the first. O(n log n) time.',
    ],
    code: {
      python: `
def merge(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
      java: `
int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> merged = new ArrayList<>();
    for (int[] interval : intervals) {
        int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
        if (last != null && interval[0] <= last[1]) {
            last[1] = Math.max(last[1], interval[1]);
        } else {
            merged.add(interval.clone());
        }
    }
    return merged.toArray(new int[0][]);
}`,
      cpp: `
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (auto& interval : intervals) {
        if (!merged.empty() && interval[0] <= merged.back()[1]) {
            merged.back()[1] = max(merged.back()[1], interval[1]);
        } else {
            merged.push_back(interval);
        }
    }
    return merged;
}`,
      javascript: `
function merge(intervals) {
  const merged = [];
  for (const [start, end] of [...intervals].sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}`,
    },
    link: { href: '/course/interview-scheduler/walkthrough', title: 'Merge Intervals solution' },
  },
  {
    id: 'code-trie',
    deck,
    front: 'Write a trie: insert(word), search(word) and startsWith(prefix).',
    back: [
      'One map of letters for each node, and a flag for the end of a word. Without the flag, search("app") would say yes when only "apple" was added.',
    ],
    code: {
      python: `
class Trie:
    def __init__(self):
        self.children = {}
        self.is_word = False

    def insert(self, word):
        node = self
        for c in word:
            node = node.children.setdefault(c, Trie())
        node.is_word = True

    def find(self, prefix):
        node = self
        for c in prefix:
            if c not in node.children:
                return None
            node = node.children[c]
        return node

    def search(self, word):
        node = self.find(word)
        return node is not None and node.is_word

    def startsWith(self, prefix):
        return self.find(prefix) is not None`,
      java: `
class Trie {
    Map<Character, Trie> children = new HashMap<>();
    boolean isWord;

    void insert(String word) {
        Trie node = this;
        for (char c : word.toCharArray()) {
            node = node.children.computeIfAbsent(c, k -> new Trie());
        }
        node.isWord = true;
    }

    Trie find(String prefix) {
        Trie node = this;
        for (char c : prefix.toCharArray()) {
            node = node.children.get(c);
            if (node == null) return null;
        }
        return node;
    }

    boolean search(String word) {
        Trie node = find(word);
        return node != null && node.isWord;
    }

    boolean startsWith(String prefix) {
        return find(prefix) != null;
    }
}`,
      cpp: `
class Trie {
    unordered_map<char, Trie*> children;
    bool isWord = false;

    Trie* find(const string& prefix) {
        Trie* node = this;
        for (char c : prefix) {
            if (!node->children.count(c)) return nullptr;
            node = node->children[c];
        }
        return node;
    }

public:
    void insert(string word) {
        Trie* node = this;
        for (char c : word) {
            if (!node->children.count(c)) node->children[c] = new Trie();
            node = node->children[c];
        }
        node->isWord = true;
    }

    bool search(string word) {
        Trie* node = find(word);
        return node && node->isWord;
    }

    bool startsWith(string prefix) {
        return find(prefix) != nullptr;
    }
};`,
      javascript: `
class Trie {
  constructor() {
    this.children = new Map();
    this.isWord = false;
  }

  insert(word) {
    let node = this;
    for (const c of word) {
      if (!node.children.has(c)) node.children.set(c, new Trie());
      node = node.children.get(c);
    }
    node.isWord = true;
  }

  find(prefix) {
    let node = this;
    for (const c of prefix) {
      node = node.children.get(c);
      if (!node) return null;
    }
    return node;
  }

  search(word) {
    const node = this.find(word);
    return node !== null && node.isWord;
  }

  startsWith(prefix) {
    return this.find(prefix) !== null;
  }
}`,
    },
    link: { href: '/patterns/tries', title: 'Tries' },
  },
  {
    id: 'code-coin-change',
    deck,
    front: 'Write bottom-up dynamic programming: the fewest coins that add up to an amount, or -1.',
    back: [
      'fewest[a] is the answer for the amount a. Try each coin as the last one. Start everything at “impossible” except 0. O(amount × coins) time.',
    ],
    code: {
      python: `
def coin_change(coins, amount):
    fewest = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:
                fewest[a] = min(fewest[a], fewest[a - coin] + 1)
    return fewest[amount] if fewest[amount] < float("inf") else -1`,
      java: `
int coinChange(int[] coins, int amount) {
    int[] fewest = new int[amount + 1];
    Arrays.fill(fewest, amount + 1);
    fewest[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int coin : coins) {
            if (coin <= a) {
                fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);
            }
        }
    }
    return fewest[amount] <= amount ? fewest[amount] : -1;
}`,
      cpp: `
int coinChange(vector<int>& coins, int amount) {
    vector<int> fewest(amount + 1, amount + 1);
    fewest[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int coin : coins) {
            if (coin <= a) {
                fewest[a] = min(fewest[a], fewest[a - coin] + 1);
            }
        }
    }
    return fewest[amount] <= amount ? fewest[amount] : -1;
}`,
      javascript: `
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) {
        fewest[a] = Math.min(fewest[a], fewest[a - coin] + 1);
      }
    }
  }
  return fewest[amount] < Infinity ? fewest[amount] : -1;
}`,
    },
    link: { href: '/course/vending-machine/walkthrough', title: 'Coin Change solution' },
  },
];
