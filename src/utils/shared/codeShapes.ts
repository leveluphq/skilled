export interface CodeShape {
  name: string;
  growth: string;
  why: string;
  code: Record<string, string>;
}

/** Pieces of code that many solutions are made of. `nums` has n items and `other` has m. */
export const codeShapes: CodeShape[] = [
  {
    name: 'One loop',
    growth: 'O(n)',
    why: 'The line inside runs once for each item.',
    code: {
      python: `
for num in nums:
    total += num`,
      java: `
for (int num : nums) {
    total += num;
}`,
      cpp: `
for (int num : nums) {
    total += num;
}`,
      javascript: `
for (const num of nums) {
  total += num;
}`,
    },
  },
  {
    name: 'Two loops, one after the other',
    growth: 'O(n)',
    why: 'That is n steps and then n more. 2n still grows in step with n, so the 2 is dropped.',
    code: {
      python: `
for num in nums:
    largest = max(largest, num)
for num in nums:
    count += num == largest`,
      java: `
for (int num : nums) {
    largest = Math.max(largest, num);
}
for (int num : nums) {
    if (num == largest) count++;
}`,
      cpp: `
for (int num : nums) {
    largest = max(largest, num);
}
for (int num : nums) {
    if (num == largest) count++;
}`,
      javascript: `
for (const num of nums) {
  largest = Math.max(largest, num);
}
for (const num of nums) {
  if (num === largest) count++;
}`,
    },
  },
  {
    name: 'A loop inside a loop',
    growth: 'O(n²)',
    why: 'The inner loop goes over all n items, and it does that n times.',
    code: {
      python: `
for i in range(len(nums)):
    for j in range(len(nums)):
        total += nums[i] * nums[j]`,
      java: `
for (int i = 0; i < nums.length; i++) {
    for (int j = 0; j < nums.length; j++) {
        total += nums[i] * nums[j];
    }
}`,
      cpp: `
for (size_t i = 0; i < nums.size(); i++) {
    for (size_t j = 0; j < nums.size(); j++) {
        total += nums[i] * nums[j];
    }
}`,
      javascript: `
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < nums.length; j++) {
    total += nums[i] * nums[j];
  }
}`,
    },
  },
  {
    name: 'An inner loop that starts at i + 1',
    growth: 'O(n²)',
    why: 'It looks at every pair once, and there are n(n - 1) / 2 pairs. That is about half of n², and the half is dropped.',
    code: {
      python: `
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] == nums[j]:
            count += 1`,
      java: `
for (int i = 0; i < nums.length; i++) {
    for (int j = i + 1; j < nums.length; j++) {
        if (nums[i] == nums[j]) count++;
    }
}`,
      cpp: `
for (size_t i = 0; i < nums.size(); i++) {
    for (size_t j = i + 1; j < nums.size(); j++) {
        if (nums[i] == nums[j]) count++;
    }
}`,
      javascript: `
for (let i = 0; i < nums.length; i++) {
  for (let j = i + 1; j < nums.length; j++) {
    if (nums[i] === nums[j]) count++;
  }
}`,
    },
  },
  {
    name: 'A loop over one list inside a loop over another',
    growth: 'O(n × m)',
    why: 'The lists have different lengths, so each length keeps its own letter.',
    code: {
      python: `
for a in nums:
    for b in other:
        if a == b:
            count += 1`,
      java: `
for (int a : nums) {
    for (int b : other) {
        if (a == b) count++;
    }
}`,
      cpp: `
for (int a : nums) {
    for (int b : other) {
        if (a == b) count++;
    }
}`,
      javascript: `
for (const a of nums) {
  for (const b of other) {
    if (a === b) count++;
  }
}`,
    },
  },
  {
    name: 'A number that is halved until it runs out',
    growth: 'O(log n)',
    why: 'Twice the number needs only one more pass. Doubling up to n is the same.',
    code: {
      python: `
while n > 1:
    n //= 2
    count += 1`,
      java: `
while (n > 1) {
    n /= 2;
    count++;
}`,
      cpp: `
while (n > 1) {
    n /= 2;
    count++;
}`,
      javascript: `
while (n > 1) {
  n = Math.floor(n / 2);
  count++;
}`,
    },
  },
  {
    name: 'A halving loop inside a loop',
    growth: 'O(n log n)',
    why: 'The inner loop takes about log n passes, and it runs n times.',
    code: {
      python: `
for num in nums:
    size = len(nums)
    while size > 1:
        size //= 2
        count += 1`,
      java: `
for (int num : nums) {
    for (int size = nums.length; size > 1; size /= 2) {
        count++;
    }
}`,
      cpp: `
for (size_t i = 0; i < nums.size(); i++) {
    for (size_t size = nums.size(); size > 1; size /= 2) {
        count++;
    }
}`,
      javascript: `
for (const num of nums) {
  for (let size = nums.length; size > 1; size = Math.floor(size / 2)) {
    count++;
  }
}`,
    },
  },
  {
    name: 'A loop that stops at the square root',
    growth: 'O(√n)',
    why: 'i × i passes n when i passes the square root of n.',
    code: {
      python: `
i = 2
while i * i <= n:
    if n % i == 0:
        count += 1
    i += 1`,
      java: `
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) count++;
}`,
      cpp: `
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) count++;
}`,
      javascript: `
for (let i = 2; i * i <= n; i++) {
  if (n % i === 0) count++;
}`,
    },
  },
  {
    name: 'A sort, then one loop',
    growth: 'O(n log n)',
    why: 'The sort takes n log n and the loop takes n. The larger of the two decides.',
    code: {
      python: `
nums.sort()
for i in range(1, len(nums)):
    if nums[i] == nums[i - 1]:
        count += 1`,
      java: `
Arrays.sort(nums);
for (int i = 1; i < nums.length; i++) {
    if (nums[i] == nums[i - 1]) count++;
}`,
      cpp: `
sort(nums.begin(), nums.end());
for (size_t i = 1; i < nums.size(); i++) {
    if (nums[i] == nums[i - 1]) count++;
}`,
      javascript: `
nums.sort((a, b) => a - b);
for (let i = 1; i < nums.length; i++) {
  if (nums[i] === nums[i - 1]) count++;
}`,
    },
  },
  {
    name: 'A search in a list, inside a loop',
    growth: 'O(n × m)',
    why: 'The search is a loop that you don’t see. It can go over all m items each time.',
    code: {
      python: `
for num in nums:
    if num in other:
        count += 1`,
      java: `
// other is a List<Integer>
for (int num : nums) {
    if (other.contains(num)) count++;
}`,
      cpp: `
for (int num : nums) {
    if (find(other.begin(), other.end(), num) != other.end()) {
        count++;
    }
}`,
      javascript: `
for (const num of nums) {
  if (other.includes(num)) count++;
}`,
    },
  },
  {
    name: 'The same search with a hash set',
    growth: 'O(n + m)',
    why: 'Filling the set takes m steps. After that, each look-up takes O(1) on average.',
    code: {
      python: `
seen = set(other)
for num in nums:
    if num in seen:
        count += 1`,
      java: `
Set<Integer> seen = new HashSet<>(other);
for (int num : nums) {
    if (seen.contains(num)) count++;
}`,
      cpp: `
unordered_set<int> seen(other.begin(), other.end());
for (int num : nums) {
    if (seen.count(num)) count++;
}`,
      javascript: `
const seen = new Set(other);
for (const num of nums) {
  if (seen.has(num)) count++;
}`,
    },
  },
  {
    name: 'Taking items from the front of an array',
    growth: 'O(n²)',
    why: 'Each removal moves all the items that are left. With a deque or an index, the loop takes O(n).',
    code: {
      python: `
while nums:
    total += nums.pop(0)`,
      java: `
// items is an ArrayList<Integer>
while (!items.isEmpty()) {
    total += items.remove(0);
}`,
      cpp: `
while (!nums.empty()) {
    total += nums.front();
    nums.erase(nums.begin());
}`,
      javascript: `
while (nums.length) {
  total += nums.shift();
}`,
    },
  },
  {
    name: 'A heap that keeps the k largest',
    growth: 'O(n log k)',
    why: 'The heap never has more than k + 1 items, so each push and pop takes about log k steps.',
    code: {
      python: `
heap = []
for num in nums:
    heapq.heappush(heap, num)
    if len(heap) > k:
        heapq.heappop(heap)`,
      java: `
PriorityQueue<Integer> heap = new PriorityQueue<>();
for (int num : nums) {
    heap.add(num);
    if (heap.size() > k) heap.poll();
}`,
      cpp: `
priority_queue<int, vector<int>, greater<int>> heap;
for (int num : nums) {
    heap.push(num);
    if ((int)heap.size() > k) heap.pop();
}`,
      javascript: `
// MinHeap is a class of your own
const heap = new MinHeap();
for (const num of nums) {
  heap.push(num);
  if (heap.size() > k) heap.pop();
}`,
    },
  },
  {
    name: 'A function that calls itself once',
    growth: 'O(n)',
    why: 'n goes down by 1 each time, so there are n calls. They all wait for each other, so it also takes O(n) memory.',
    code: {
      python: `
def add_up(n):
    if n == 0:
        return 0
    return n + add_up(n - 1)`,
      java: `
int addUp(int n) {
    if (n == 0) return 0;
    return n + addUp(n - 1);
}`,
      cpp: `
int addUp(int n) {
    if (n == 0) return 0;
    return n + addUp(n - 1);
}`,
      javascript: `
function addUp(n) {
  if (n === 0) return 0;
  return n + addUp(n - 1);
}`,
    },
  },
  {
    name: 'A function that calls itself twice',
    growth: 'O(2ⁿ)',
    why: 'Each call makes two more, and they are only one or two smaller. If you store each answer, it takes O(n).',
    code: {
      python: `
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
      java: `
int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}`,
      cpp: `
int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}`,
      javascript: `
function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}`,
    },
  },
];
