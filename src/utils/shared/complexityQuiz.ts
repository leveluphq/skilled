import { QuizQuestion } from './quiz';

const guide = {
  href: '/guides/how-to-calculate-time-complexity',
  title: 'How to calculate time complexity',
};
const logarithms = {
  href: '/course/logarithms-and-time-complexity',
  title: 'Logarithms and time complexity',
};

export const complexityQuestions: QuizQuestion[] = [
  {
    id: 'one-loop',
    topic: 'Loops',
    level: 'Easy',
    title: 'One loop over an array',
    prompt: 'n is the length of the array. What is the time complexity?',
    code: {
      python: `
def total(nums):
    result = 0
    for num in nums:
        result += num
    return result`,
      java: `
int total(int[] nums) {
    int result = 0;
    for (int num : nums) {
        result += num;
    }
    return result;
}`,
      cpp: `
int total(vector<int>& nums) {
    int result = 0;
    for (int num : nums) {
        result += num;
    }
    return result;
}`,
      javascript: `
function total(nums) {
  let result = 0;
  for (const num of nums) {
    result += num;
  }
  return result;
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'The line inside the loop runs once for each number, so it runs n times. The lines outside the loop run once each, however long the array is.',
      'That is n steps plus a small fixed number. Twice as many numbers means twice as much work, which is O(n).',
    ],
    link: guide,
  },
  {
    id: 'loops-in-a-row',
    topic: 'Loops',
    level: 'Easy',
    title: 'Two loops, one after the other',
    prompt: 'n is the length of the array. What is the time complexity?',
    code: {
      python: `
def count_largest(nums):
    largest = nums[0]
    for num in nums:
        largest = max(largest, num)

    count = 0
    for num in nums:
        if num == largest:
            count += 1
    return count`,
      java: `
int countLargest(int[] nums) {
    int largest = nums[0];
    for (int num : nums) {
        largest = Math.max(largest, num);
    }

    int count = 0;
    for (int num : nums) {
        if (num == largest) count++;
    }
    return count;
}`,
      cpp: `
int countLargest(vector<int>& nums) {
    int largest = nums[0];
    for (int num : nums) {
        largest = max(largest, num);
    }

    int count = 0;
    for (int num : nums) {
        if (num == largest) count++;
    }
    return count;
}`,
      javascript: `
function countLargest(nums) {
  let largest = nums[0];
  for (const num of nums) {
    largest = Math.max(largest, num);
  }

  let count = 0;
  for (const num of nums) {
    if (num === largest) count++;
  }
  return count;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'The first loop finishes before the second one starts, so you add their steps: n + n = 2n.',
      'Drop the 2, because it doesn’t change how the work grows. Loops multiply only when one is inside the other.',
    ],
    link: guide,
  },
  {
    id: 'every-pair',
    topic: 'Loops',
    level: 'Easy',
    title: 'An inner loop that starts at i + 1',
    prompt: 'n is the length of the array. What is the time complexity?',
    code: {
      python: `
def count_zero_pairs(nums):
    count = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == 0:
                count += 1
    return count`,
      java: `
int countZeroPairs(int[] nums) {
    int count = 0;
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == 0) count++;
        }
    }
    return count;
}`,
      cpp: `
int countZeroPairs(vector<int>& nums) {
    int count = 0;
    for (size_t i = 0; i < nums.size(); i++) {
        for (size_t j = i + 1; j < nums.size(); j++) {
            if (nums[i] + nums[j] == 0) count++;
        }
    }
    return count;
}`,
      javascript: `
function countZeroPairs(nums) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === 0) count++;
    }
  }
  return count;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'],
    answer: 'O(n²)',
    explanation: [
      'The inner loop gets shorter each time: n - 1 passes, then n - 2, and so on down to 0. Added up, that is n(n - 1) / 2.',
      'For 1,000 numbers it makes 499,500 comparisons, about half of 1,000². The half is a number in front, so drop it. What is left is O(n²).',
    ],
    link: guide,
  },
  {
    id: 'fixed-loop',
    topic: 'Loops',
    level: 'Easy',
    title: 'A nested loop where one loop always runs 26 times',
    prompt:
      'The string has n lowercase letters. What is the time complexity of counting each letter this way?',
    code: {
      python: `
def letter_counts(s):
    counts = []
    for letter in "abcdefghijklmnopqrstuvwxyz":
        count = 0
        for c in s:
            if c == letter:
                count += 1
        counts.append(count)
    return counts`,
      java: `
int[] letterCounts(String s) {
    int[] counts = new int[26];
    for (int i = 0; i < 26; i++) {
        for (int j = 0; j < s.length(); j++) {
            if (s.charAt(j) == 'a' + i) counts[i]++;
        }
    }
    return counts;
}`,
      cpp: `
vector<int> letterCounts(string s) {
    vector<int> counts(26);
    for (int i = 0; i < 26; i++) {
        for (char c : s) {
            if (c == 'a' + i) counts[i]++;
        }
    }
    return counts;
}`,
      javascript: `
function letterCounts(s) {
  const counts = [];
  for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
    let count = 0;
    for (const c of s) {
      if (c === letter) count++;
    }
    counts.push(count);
  }
  return counts;
}`,
    },
    choices: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'The outer loop runs 26 times whether the string has 10 letters or 10 million. The inner loop runs n times, so the total is 26n.',
      '26 is a fixed number, so it drops out and leaves O(n). A loop inside a loop is O(n²) only when both of them grow with n.',
    ],
    link: guide,
  },
  {
    id: 'two-inputs',
    topic: 'Loops',
    level: 'Easy',
    title: 'Nested loops over two different arrays',
    prompt: 'The first array has n numbers and the second has m. What is the time complexity?',
    code: {
      python: `
def count_matches(a, b):
    count = 0
    for x in a:
        for y in b:
            if x == y:
                count += 1
    return count`,
      java: `
int countMatches(int[] a, int[] b) {
    int count = 0;
    for (int x : a) {
        for (int y : b) {
            if (x == y) count++;
        }
    }
    return count;
}`,
      cpp: `
int countMatches(vector<int>& a, vector<int>& b) {
    int count = 0;
    for (int x : a) {
        for (int y : b) {
            if (x == y) count++;
        }
    }
    return count;
}`,
      javascript: `
function countMatches(a, b) {
  let count = 0;
  for (const x of a) {
    for (const y of b) {
      if (x === y) count++;
    }
  }
  return count;
}`,
    },
    choices: ['O(n + m)', 'O(n × m)', 'O(n²)', 'O(n log m)'],
    answer: 'O(n × m)',
    explanation: [
      'For each of the n numbers in the first array, the inner loop goes through all m numbers in the second. That is n × m comparisons.',
      'Two inputs that can have different sizes need two letters. O(n²) would be right only if both arrays had the same length.',
    ],
    link: guide,
  },
  {
    id: 'square-root',
    topic: 'Loops',
    level: 'Medium',
    title: 'A loop that stops at the square root',
    prompt: 'n is the number itself. What is the time complexity in the worst case?',
    code: {
      python: `
def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True`,
      java: `
boolean isPrime(int n) {
    if (n < 2) return false;
    for (long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}`,
      cpp: `
bool isPrime(int n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}`,
      javascript: `
function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}`,
    },
    choices: ['O(log n)', 'O(√n)', 'O(n)', 'O(n²)'],
    answer: 'O(√n)',
    explanation: [
      'The worst case is a prime, because the loop never finds a factor and never stops early. It keeps going while i × i is at most n, which means until i reaches √n.',
      '1,000,003 is prime, and the loop checks it with 999 passes instead of a million.',
    ],
    link: guide,
  },
  {
    id: 'doubling',
    topic: 'Halving and doubling',
    level: 'Easy',
    title: 'A loop that doubles i',
    prompt: 'What is the time complexity in terms of n?',
    code: {
      python: `
def count_doublings(n):
    count = 0
    i = 1
    while i < n:
        i *= 2
        count += 1
    return count`,
      java: `
int countDoublings(int n) {
    int count = 0;
    for (long i = 1; i < n; i *= 2) {
        count++;
    }
    return count;
}`,
      cpp: `
int countDoublings(int n) {
    int count = 0;
    for (long long i = 1; i < n; i *= 2) {
        count++;
    }
    return count;
}`,
      javascript: `
function countDoublings(n) {
  let count = 0;
  for (let i = 1; i < n; i *= 2) {
    count++;
  }
  return count;
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)'],
    answer: 'O(log n)',
    explanation: [
      'i goes 1, 2, 4, 8, 16. After k passes it is 2ᵏ, so the question is how many doublings it takes to reach n. That number is log₂ n.',
      'For n = 1,000 the loop runs 10 times, because 2¹⁰ is 1,024. For n = 2,000 it runs only once more.',
    ],
    link: logarithms,
  },
  {
    id: 'binary-search',
    topic: 'Halving and doubling',
    level: 'Easy',
    title: 'Binary search',
    prompt: 'The array is sorted and has n numbers. What is the time complexity?',
    code: {
      python: `
def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      java: `
int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      cpp: `
int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
      javascript: `
function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 'O(log n)',
    explanation: [
      'Every pass looks at one number and throws away half of what is left: n, then n/2, then n/4, until nothing remains.',
      'You can halve 1,000,000 only about 20 times before you reach 1, so a million numbers need at most 20 passes. Halving on every pass is O(log n).',
    ],
    link: { href: '/course/searching-and-binary-search', title: 'How binary search works' },
  },
  {
    id: 'loop-times-log',
    topic: 'Halving and doubling',
    level: 'Medium',
    title: 'A doubling loop inside a normal loop',
    prompt: 'What is the time complexity in terms of n?',
    code: {
      python: `
def count_steps(n):
    count = 0
    for i in range(n):
        j = 1
        while j < n:
            j *= 2
            count += 1
    return count`,
      java: `
int countSteps(int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        for (long j = 1; j < n; j *= 2) {
            count++;
        }
    }
    return count;
}`,
      cpp: `
int countSteps(int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        for (long long j = 1; j < n; j *= 2) {
            count++;
        }
    }
    return count;
}`,
      javascript: `
function countSteps(n) {
  let count = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < n; j *= 2) {
      count++;
    }
  }
  return count;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n log n)',
    explanation: [
      'Work from the inside out. The inner loop doubles j until it reaches n, which takes about log₂ n passes. The outer loop repeats that n times.',
      'One is inside the other, so multiply: n × log n. For n = 1,000 the count is 10,000, a long way from the million that O(n²) would need.',
    ],
    link: logarithms,
  },
  {
    id: 'harmonic',
    topic: 'Halving and doubling',
    level: 'Hard',
    title: 'An inner loop that jumps by i',
    prompt: 'The inner loop takes steps of size i. What is the time complexity in terms of n?',
    code: {
      python: `
def count_multiples(n):
    count = 0
    for i in range(1, n + 1):
        for j in range(i, n + 1, i):
            count += 1
    return count`,
      java: `
int countMultiples(int n) {
    int count = 0;
    for (int i = 1; i <= n; i++) {
        for (int j = i; j <= n; j += i) {
            count++;
        }
    }
    return count;
}`,
      cpp: `
int countMultiples(int n) {
    int count = 0;
    for (int i = 1; i <= n; i++) {
        for (int j = i; j <= n; j += i) {
            count++;
        }
    }
    return count;
}`,
      javascript: `
function countMultiples(n) {
  let count = 0;
  for (let i = 1; i <= n; i++) {
    for (let j = i; j <= n; j += i) {
      count++;
    }
  }
  return count;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n√n)', 'O(n²)'],
    answer: 'O(n log n)',
    explanation: [
      'When i is 1 the inner loop runs n times. When i is 2 it runs n/2 times, then n/3, and so on. The total is n × (1 + 1/2 + 1/3 + ... + 1/n).',
      'The sum in the brackets grows like log n, so the total is O(n log n). For n = 1,000 the loop body runs 7,069 times.',
    ],
    link: logarithms,
  },
  {
    id: 'shrinking-work',
    topic: 'Halving and doubling',
    level: 'Hard',
    title: 'A loop whose work halves each time',
    prompt: 'What is the time complexity in terms of the starting value of n?',
    code: {
      python: `
def count_shrinking(n):
    count = 0
    while n > 0:
        for i in range(n):
            count += 1
        n //= 2
    return count`,
      java: `
int countShrinking(int n) {
    int count = 0;
    while (n > 0) {
        for (int i = 0; i < n; i++) {
            count++;
        }
        n /= 2;
    }
    return count;
}`,
      cpp: `
int countShrinking(int n) {
    int count = 0;
    while (n > 0) {
        for (int i = 0; i < n; i++) {
            count++;
        }
        n /= 2;
    }
    return count;
}`,
      javascript: `
function countShrinking(n) {
  let count = 0;
  while (n > 0) {
    for (let i = 0; i < n; i++) {
      count++;
    }
    n = Math.floor(n / 2);
  }
  return count;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'It looks like n log n, because a loop over n sits inside a loop that halves. But the inner loop halves too. The passes are n, then n/2, then n/4, and so on.',
      'n + n/2 + n/4 + ... never reaches 2n. For n = 1,000 the count is 1,994. So the total is O(n).',
    ],
    link: logarithms,
  },
  {
    id: 'sort-then-scan',
    topic: 'Built-in costs',
    level: 'Easy',
    title: 'Sort, then one pass',
    prompt: 'n is the length of the array. What is the time complexity?',
    code: {
      python: `
def has_duplicate(nums):
    nums.sort()
    for i in range(1, len(nums)):
        if nums[i] == nums[i - 1]:
            return True
    return False`,
      java: `
boolean hasDuplicate(int[] nums) {
    Arrays.sort(nums);
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] == nums[i - 1]) return true;
    }
    return false;
}`,
      cpp: `
bool hasDuplicate(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    for (size_t i = 1; i < nums.size(); i++) {
        if (nums[i] == nums[i - 1]) return true;
    }
    return false;
}`,
      javascript: `
function hasDuplicate(nums) {
  nums.sort((a, b) => a - b);
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) return true;
  }
  return false;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n² log n)'],
    answer: 'O(n log n)',
    explanation: [
      'The sort takes O(n log n) and the loop after it takes O(n). They run one after the other, so add them: n log n + n.',
      'Keep the part that grows fastest, which is n log n. The sort is one line of code, but it does most of the work.',
    ],
    link: { href: '/course/sorting', title: 'How sorting algorithms work' },
  },
  {
    id: 'list-lookup',
    topic: 'Built-in costs',
    level: 'Medium',
    title: 'Searching a list inside a loop',
    prompt: 'n is the length of the array. What is the time complexity in the worst case?',
    code: {
      python: `
def first_repeat(nums):
    seen = []
    for num in nums:
        if num in seen:
            return num
        seen.append(num)
    return -1`,
      java: `
int firstRepeat(int[] nums) {
    List<Integer> seen = new ArrayList<>();
    for (int num : nums) {
        if (seen.contains(num)) return num;
        seen.add(num);
    }
    return -1;
}`,
      cpp: `
int firstRepeat(vector<int>& nums) {
    vector<int> seen;
    for (int num : nums) {
        if (find(seen.begin(), seen.end(), num) != seen.end()) {
            return num;
        }
        seen.push_back(num);
    }
    return -1;
}`,
      javascript: `
function firstRepeat(nums) {
  const seen = [];
  for (const num of nums) {
    if (seen.includes(num)) return num;
    seen.push(num);
  }
  return -1;
}`,
    },
    choices: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n²)',
    explanation: [
      'You can see only one loop, but the search inside it has a loop of its own. To find out that a number isn’t in a list, the computer has to look at every item.',
      'With no repeats, the searches check 0, then 1, then 2, up to n - 1 items. That adds up to n(n - 1) / 2, which is O(n²).',
    ],
    link: { href: '/course/hash-tables', title: 'How hash tables work' },
  },
  {
    id: 'set-lookup',
    topic: 'Built-in costs',
    level: 'Easy',
    title: 'The same loop with a hash set',
    prompt: 'n is the length of the array. What is the time complexity on average?',
    code: {
      python: `
def first_repeat(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return num
        seen.add(num)
    return -1`,
      java: `
int firstRepeat(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int num : nums) {
        if (seen.contains(num)) return num;
        seen.add(num);
    }
    return -1;
}`,
      cpp: `
int firstRepeat(vector<int>& nums) {
    unordered_set<int> seen;
    for (int num : nums) {
        if (seen.count(num)) return num;
        seen.insert(num);
    }
    return -1;
}`,
      javascript: `
function firstRepeat(nums) {
  const seen = new Set();
  for (const num of nums) {
    if (seen.has(num)) return num;
    seen.add(num);
  }
  return -1;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'A hash set works out where a value belongs and looks there. Checking for a number and adding one each take O(1) on average, however many numbers are stored.',
      'n passes with a fixed amount of work in each is O(n). You pay for it with memory: the set can hold all n numbers.',
    ],
    link: { href: '/course/hash-tables', title: 'How hash tables work' },
  },
  {
    id: 'queue-front',
    topic: 'Built-in costs',
    level: 'Medium',
    title: 'Removing from the front of an array',
    prompt: 'The array starts with n numbers. What is the time complexity of emptying it this way?',
    code: {
      python: `
def drain(queue):
    total = 0
    while queue:
        total += queue.pop(0)
    return total`,
      java: `
int drain(List<Integer> queue) {
    int total = 0;
    while (!queue.isEmpty()) {
        total += queue.remove(0);
    }
    return total;
}`,
      cpp: `
int drain(vector<int>& queue) {
    int total = 0;
    while (!queue.empty()) {
        total += queue.front();
        queue.erase(queue.begin());
    }
    return total;
}`,
      javascript: `
function drain(queue) {
  let total = 0;
  while (queue.length > 0) {
    total += queue.shift();
  }
  return total;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n²)',
    explanation: [
      'An array has no gaps. When you remove the first item, every item after it moves one place to the left. The first removal moves n - 1 items, the next moves n - 2, and so on.',
      'That adds up to about n²/2 moves. A real queue, such as `deque` in Python and C++ or `ArrayDeque` in Java, removes from the front in O(1). JavaScript engines sometimes speed up `shift`, but the language doesn’t promise it.',
    ],
    link: { href: '/course/queues', title: 'How queues work' },
  },
  {
    id: 'sorted-insert',
    topic: 'Built-in costs',
    level: 'Hard',
    title: 'Binary search, then insert',
    prompt:
      'Each number is placed with binary search, so the result stays sorted. What is the time complexity for n numbers in the worst case?',
    code: {
      python: `
def sorted_copy(nums):
    result = []
    for num in nums:
        at = bisect_left(result, num)
        result.insert(at, num)
    return result`,
      java: `
List<Integer> sortedCopy(int[] nums) {
    List<Integer> result = new ArrayList<>();
    for (int num : nums) {
        int at = Collections.binarySearch(result, num);
        result.add(at < 0 ? -at - 1 : at, num);
    }
    return result;
}`,
      cpp: `
vector<int> sortedCopy(vector<int>& nums) {
    vector<int> result;
    for (int num : nums) {
        auto at = lower_bound(result.begin(), result.end(), num);
        result.insert(at, num);
    }
    return result;
}`,
      javascript: `
function sortedCopy(nums) {
  const result = [];
  for (const num of nums) {
    let lo = 0;
    let hi = result.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (result[mid] < num) lo = mid + 1;
      else hi = mid;
    }
    result.splice(lo, 0, num);
  }
  return result;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n² log n)'],
    answer: 'O(n²)',
    explanation: [
      'Finding the place takes O(log n), but putting the number there doesn’t. Everything after that place has to move over by one, which is up to n items.',
      'So each number costs log n + n, and n is the larger part. With n numbers that is O(n²). The worst case is an array in descending order, where every number goes to the front.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'top-k-heap',
    topic: 'Built-in costs',
    level: 'Medium',
    title: 'A heap that never holds more than k items',
    prompt: 'There are n numbers, and k is smaller than n. What is the time complexity?',
    code: {
      python: `
def kth_largest(nums, k):
    heap = []
    for num in nums:
        heappush(heap, num)
        if len(heap) > k:
            heappop(heap)
    return heap[0]`,
      java: `
int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int num : nums) {
        heap.add(num);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
      cpp: `
int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;
    for (int num : nums) {
        heap.push(num);
        if ((int)heap.size() > k) heap.pop();
    }
    return heap.top();
}`,
      javascript: `
// MinHeap is a binary heap with the smallest number on top.
function kthLargest(nums, k) {
  const heap = new MinHeap();
  for (const num of nums) {
    heap.push(num);
    if (heap.size() > k) heap.pop();
  }
  return heap.peek();
}`,
    },
    choices: ['O(n)', 'O(n log k)', 'O(n log n)', 'O(n × k)'],
    answer: 'O(n log k)',
    explanation: [
      'Pushing to a heap or popping from it takes O(log s), where s is the number of items in the heap. This heap never holds more than k + 1 items, so each of those costs O(log k).',
      'There are n pushes and fewer than n pops, which makes O(n log k). When k is much smaller than n, that beats sorting everything in O(n log n).',
    ],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'string-building',
    topic: 'Strings',
    level: 'Medium',
    title: 'Building a string one letter at a time',
    prompt:
      'Assume that joining two strings with + copies both of them into a new string. The string has n letters. What is the time complexity?',
    code: {
      python: `
def reverse(s):
    result = ""
    for c in s:
        result = c + result
    return result`,
      java: `
String reverse(String s) {
    String result = "";
    for (char c : s.toCharArray()) {
        result = c + result;
    }
    return result;
}`,
      cpp: `
string reverse(string s) {
    string result = "";
    for (char c : s) {
        result = c + result;
    }
    return result;
}`,
      javascript: `
function reverse(s) {
  let result = '';
  for (const c of s) {
    result = c + result;
  }
  return result;
}`,
    },
    choices: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n²)',
    explanation: [
      'The first pass copies 1 letter, the second copies 2, and the last copies all n. That is 1 + 2 + ... + n, or n(n + 1) / 2 letters copied.',
      'To avoid it, collect the letters in a list and join them once at the end, or use `StringBuilder` in Java. JavaScript engines often put off the copying, so this code can run faster there, but interviewers usually expect the O(n²) answer.',
    ],
    link: { href: '/course/strings', title: 'How strings work' },
  },
  {
    id: 'sort-each-word',
    topic: 'Strings',
    level: 'Medium',
    title: 'Sorting the letters of every word',
    prompt:
      'There are n words, and the longest has k letters. What is the time complexity of grouping the anagrams?',
    code: {
      python: `
def group_anagrams(words):
    groups = {}
    for word in words:
        key = "".join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())`,
      java: `
List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String word : words) {
        char[] letters = word.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters);
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(word);
    }
    return new ArrayList<>(groups.values());
}`,
      cpp: `
vector<vector<string>> groupAnagrams(vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const string& word : words) {
        string key = word;
        sort(key.begin(), key.end());
        groups[key].push_back(word);
    }
    vector<vector<string>> result;
    for (auto& [key, group] : groups) result.push_back(group);
    return result;
}`,
      javascript: `
function groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = word.split('').sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}`,
    },
    choices: ['O(n × k)', 'O(n × k log k)', 'O(n log n)', 'O(n² × k)'],
    answer: 'O(n × k log k)',
    explanation: [
      'Look at one word first. Sorting its k letters takes O(k log k), and using the key in a hash map takes O(k) on average, because the whole key has to be read. The sort is the larger part.',
      'Repeat that for n words and you get O(n × k log k). The words themselves are never sorted against each other, so there is no n log n.',
    ],
    link: {
      href: '/course/palindromes-permutataions-anagrams',
      title: 'Palindromes, permutations and anagrams',
    },
  },
  {
    id: 'every-substring',
    topic: 'Strings',
    level: 'Hard',
    title: 'Checking every substring',
    prompt:
      'The string has n letters. What is the time complexity in the worst case, such as "aaaa...a"?',
    code: {
      python: `
def count_palindromes(s):
    count = 0
    for start in range(len(s)):
        for end in range(start, len(s)):
            i, j = start, end
            while i < j and s[i] == s[j]:
                i += 1
                j -= 1
            if i >= j:
                count += 1
    return count`,
      java: `
int countPalindromes(String s) {
    int count = 0;
    for (int start = 0; start < s.length(); start++) {
        for (int end = start; end < s.length(); end++) {
            int i = start, j = end;
            while (i < j && s.charAt(i) == s.charAt(j)) {
                i++;
                j--;
            }
            if (i >= j) count++;
        }
    }
    return count;
}`,
      cpp: `
int countPalindromes(string s) {
    int count = 0, n = s.size();
    for (int start = 0; start < n; start++) {
        for (int end = start; end < n; end++) {
            int i = start, j = end;
            while (i < j && s[i] == s[j]) {
                i++;
                j--;
            }
            if (i >= j) count++;
        }
    }
    return count;
}`,
      javascript: `
function countPalindromes(s) {
  let count = 0;
  for (let start = 0; start < s.length; start++) {
    for (let end = start; end < s.length; end++) {
      let i = start;
      let j = end;
      while (i < j && s[i] === s[j]) {
        i++;
        j--;
      }
      if (i >= j) count++;
    }
  }
  return count;
}`,
    },
    choices: ['O(n²)', 'O(n² log n)', 'O(n³)', 'O(2ⁿ)'],
    answer: 'O(n³)',
    explanation: [
      'A string of n letters has n(n + 1) / 2 substrings, so the two outer loops are already O(n²).',
      'Checking one substring compares letters from both ends, up to n/2 pairs. In "aaaa...a" no check stops early, so multiply: n² × n is O(n³). Growing each palindrome from its middle brings it down to O(n²).',
    ],
    link: {
      href: '/course/palindromes-permutataions-anagrams',
      title: 'Palindromes, permutations and anagrams',
    },
  },
  {
    id: 'one-call',
    topic: 'Recursion',
    level: 'Easy',
    title: 'One recursive call with n - 1',
    prompt: 'What is the time complexity in terms of n?',
    code: {
      python: `
def sum_to(n):
    if n == 0:
        return 0
    return n + sum_to(n - 1)`,
      java: `
int sumTo(int n) {
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}`,
      cpp: `
int sumTo(int n) {
    if (n == 0) return 0;
    return n + sumTo(n - 1);
}`,
      javascript: `
function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n - 1);
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(2ⁿ)'],
    answer: 'O(n)',
    explanation: [
      'For a recursive function, count the calls and multiply by the work in each one. Each call makes one more call, with n smaller by 1, so there are n + 1 calls.',
      'Apart from the call it makes, each one does an addition and a comparison. n + 1 calls with a fixed amount of work is O(n).',
    ],
    link: { href: '/course/recursion', title: 'How recursion works' },
  },
  {
    id: 'two-calls',
    topic: 'Recursion',
    level: 'Easy',
    title: 'Fibonacci with two recursive calls',
    prompt: 'What is the time complexity in terms of n?',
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
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    answer: 'O(2ⁿ)',
    explanation: [
      'Draw the calls as a tree. Each call makes two more, so every level can have twice as many calls as the one above it, and the tree is n levels deep. That gives at most about 2ⁿ calls.',
      'The side with n - 2 runs out sooner, so the exact rate is closer to 1.6ⁿ. Either way it is exponential: n = 20 already takes 21,891 calls. O(2ⁿ) is the answer people expect.',
    ],
    link: {
      href: '/tools/recursion-visualizer',
      title: 'Watch the calls in the recursion visualizer',
    },
  },
  {
    id: 'memo',
    topic: 'Recursion',
    level: 'Medium',
    title: 'Fibonacci with saved answers',
    prompt: 'What is the time complexity in terms of n?',
    code: {
      python: `
def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]`,
      java: `
Map<Integer, Integer> memo = new HashMap<>();

int fib(int n) {
    if (n < 2) return n;
    if (!memo.containsKey(n)) {
        memo.put(n, fib(n - 1) + fib(n - 2));
    }
    return memo.get(n);
}`,
      cpp: `
unordered_map<int, int> memo;

int fib(int n) {
    if (n < 2) return n;
    if (!memo.count(n)) {
        int answer = fib(n - 1) + fib(n - 2);
        memo[n] = answer;
    }
    return memo[n];
}`,
      javascript: `
function fib(n, memo = new Map()) {
  if (n < 2) return n;
  if (!memo.has(n)) {
    memo.set(n, fib(n - 1, memo) + fib(n - 2, memo));
  }
  return memo.get(n);
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n²)', 'O(2ⁿ)'],
    answer: 'O(n)',
    explanation: [
      'Each value from 2 to n is worked out once. The next time it’s needed, it comes straight from the map.',
      'So there are n - 1 values to work out, and each one makes two calls. That is about 2n calls with a fixed amount of work in each, which is O(n). For any memoized function, multiply the number of different inputs by the work for one of them.',
    ],
    link: { href: '/course/memoization', title: 'How memoization works' },
  },
  {
    id: 'merge-sort',
    topic: 'Recursion',
    level: 'Medium',
    title: 'Merge sort',
    prompt: 'merge joins two sorted arrays in one pass over both. What is the time complexity?',
    code: {
      python: `
def merge_sort(nums):
    if len(nums) < 2:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    return merge(left, right)`,
      java: `
int[] mergeSort(int[] nums) {
    if (nums.length < 2) return nums;
    int mid = nums.length / 2;
    int[] left = mergeSort(Arrays.copyOfRange(nums, 0, mid));
    int[] right = mergeSort(Arrays.copyOfRange(nums, mid, nums.length));
    return merge(left, right);
}`,
      cpp: `
vector<int> mergeSort(vector<int> nums) {
    if (nums.size() < 2) return nums;
    auto mid = nums.begin() + nums.size() / 2;
    vector<int> left = mergeSort(vector<int>(nums.begin(), mid));
    vector<int> right = mergeSort(vector<int>(mid, nums.end()));
    return merge(left, right);
}`,
      javascript: `
function mergeSort(nums) {
  if (nums.length < 2) return nums;
  const mid = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  return merge(left, right);
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n log n)',
    explanation: [
      'Look at one level of the recursion at a time. The first call merges n numbers. The two calls below it merge n/2 each, which is n again. Every level merges n numbers in total.',
      'The array can be halved about log₂ n times, so there are about log n levels. n work on each of log n levels is O(n log n).',
    ],
    link: { href: '/tools/sorting-visualizer#merge', title: 'Watch merge sort step by step' },
  },
  {
    id: 'two-halves',
    topic: 'Recursion',
    level: 'Hard',
    title: 'Two calls on half the array, with no merging',
    prompt: 'The function starts with the whole array of n numbers. What is the time complexity?',
    code: {
      python: `
def largest(nums, lo, hi):
    if lo == hi:
        return nums[lo]
    mid = (lo + hi) // 2
    return max(largest(nums, lo, mid), largest(nums, mid + 1, hi))`,
      java: `
int largest(int[] nums, int lo, int hi) {
    if (lo == hi) return nums[lo];
    int mid = lo + (hi - lo) / 2;
    return Math.max(largest(nums, lo, mid), largest(nums, mid + 1, hi));
}`,
      cpp: `
int largest(vector<int>& nums, int lo, int hi) {
    if (lo == hi) return nums[lo];
    int mid = lo + (hi - lo) / 2;
    return max(largest(nums, lo, mid), largest(nums, mid + 1, hi));
}`,
      javascript: `
function largest(nums, lo, hi) {
  if (lo === hi) return nums[lo];
  const mid = Math.floor((lo + hi) / 2);
  return Math.max(largest(nums, lo, mid), largest(nums, mid + 1, hi));
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'It splits like merge sort, but each call does only a fixed amount of work: find the middle and compare two numbers. So count the calls.',
      'The levels have 1, 2, 4, 8 calls and so on, down to n calls that hold one number each. That adds up to 2n - 1 calls, which is O(n). Merge sort takes O(n log n) because its calls also merge.',
    ],
    link: guide,
  },
  {
    id: 'fast-power',
    topic: 'Recursion',
    level: 'Medium',
    title: 'Raising to a power with one call on n / 2',
    prompt: 'What is the time complexity in terms of n?',
    code: {
      python: `
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x`,
      java: `
double power(double x, int n) {
    if (n == 0) return 1;
    double half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}`,
      cpp: `
double power(double x, int n) {
    if (n == 0) return 1;
    double half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}`,
      javascript: `
function power(x, n) {
  if (n === 0) return 1;
  const half = power(x, Math.floor(n / 2));
  if (n % 2 === 0) return half * half;
  return half * half * x;
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 'O(log n)',
    explanation: [
      'Each call makes one call with half of n. Halving gets n down to 0 after about log₂ n calls, and each call does a few multiplications. That is O(log n).',
      'The variable matters. Writing `power(x, n / 2) * power(x, n / 2)` would work out the same half twice, and the number of calls would go up to O(n).',
    ],
    link: logarithms,
  },
  {
    id: 'slice-recursion',
    topic: 'Recursion',
    level: 'Hard',
    title: 'Recursion that copies the rest of the array',
    prompt: 'n is the length of the array. What is the time complexity?',
    code: {
      python: `
def total(nums):
    if not nums:
        return 0
    return nums[0] + total(nums[1:])`,
      java: `
int total(int[] nums) {
    if (nums.length == 0) return 0;
    int[] rest = Arrays.copyOfRange(nums, 1, nums.length);
    return nums[0] + total(rest);
}`,
      cpp: `
int total(vector<int> nums) {
    if (nums.empty()) return 0;
    vector<int> rest(nums.begin() + 1, nums.end());
    return nums[0] + total(rest);
}`,
      javascript: `
function total(nums) {
  if (nums.length === 0) return 0;
  return nums[0] + total(nums.slice(1));
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    answer: 'O(n²)',
    explanation: [
      'There are n + 1 calls, which looks like O(n). But each call copies everything except the first number, and a copy costs one step for each number.',
      'The copies have n - 1, then n - 2, then n - 3 numbers, which adds up to about n²/2. Pass an index instead of a copy and the function takes O(n).',
    ],
    link: guide,
  },
  {
    id: 'subsets',
    topic: 'Recursion',
    level: 'Hard',
    title: 'Every subset',
    prompt: 'The function returns every subset of n numbers. What is the time complexity?',
    code: {
      python: `
def subsets(nums):
    result = []
    path = []

    def choose(i):
        if i == len(nums):
            result.append(path[:])
            return
        choose(i + 1)
        path.append(nums[i])
        choose(i + 1)
        path.pop()

    choose(0)
    return result`,
      java: `
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    choose(nums, 0, new ArrayList<>(), result);
    return result;
}

void choose(int[] nums, int i, List<Integer> path, List<List<Integer>> result) {
    if (i == nums.length) {
        result.add(new ArrayList<>(path));
        return;
    }
    choose(nums, i + 1, path, result);
    path.add(nums[i]);
    choose(nums, i + 1, path, result);
    path.remove(path.size() - 1);
}`,
      cpp: `
void choose(vector<int>& nums, size_t i, vector<int>& path,
            vector<vector<int>>& result) {
    if (i == nums.size()) {
        result.push_back(path);
        return;
    }
    choose(nums, i + 1, path, result);
    path.push_back(nums[i]);
    choose(nums, i + 1, path, result);
    path.pop_back();
}

vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> result;
    vector<int> path;
    choose(nums, 0, path, result);
    return result;
}`,
      javascript: `
function subsets(nums) {
  const result = [];
  const path = [];
  const choose = (i) => {
    if (i === nums.length) {
      result.push([...path]);
      return;
    }
    choose(i + 1);
    path.push(nums[i]);
    choose(i + 1);
    path.pop();
  };
  choose(0);
  return result;
}`,
    },
    choices: ['O(n²)', 'O(2ⁿ)', 'O(n × 2ⁿ)', 'O(n!)'],
    answer: 'O(n × 2ⁿ)',
    explanation: [
      'Each number is either in the subset or not. With two choices for each of n numbers, there are 2ⁿ subsets.',
      'Every finished subset is copied into the result, and a subset holds n/2 numbers on average. So the copying alone takes n/2 × 2ⁿ steps. Drop the half, and the total is O(n × 2ⁿ).',
    ],
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'permutations',
    topic: 'Recursion',
    level: 'Hard',
    title: 'Every order',
    prompt: 'The function returns every order of n different numbers. What is the time complexity?',
    code: {
      python: `
def permutations(nums):
    result = []

    def place(i):
        if i == len(nums):
            result.append(nums[:])
            return
        for j in range(i, len(nums)):
            nums[i], nums[j] = nums[j], nums[i]
            place(i + 1)
            nums[i], nums[j] = nums[j], nums[i]

    place(0)
    return result`,
      java: `
List<List<Integer>> permutations(List<Integer> nums) {
    List<List<Integer>> result = new ArrayList<>();
    place(nums, 0, result);
    return result;
}

void place(List<Integer> nums, int i, List<List<Integer>> result) {
    if (i == nums.size()) {
        result.add(new ArrayList<>(nums));
        return;
    }
    for (int j = i; j < nums.size(); j++) {
        Collections.swap(nums, i, j);
        place(nums, i + 1, result);
        Collections.swap(nums, i, j);
    }
}`,
      cpp: `
void place(vector<int>& nums, size_t i, vector<vector<int>>& result) {
    if (i == nums.size()) {
        result.push_back(nums);
        return;
    }
    for (size_t j = i; j < nums.size(); j++) {
        swap(nums[i], nums[j]);
        place(nums, i + 1, result);
        swap(nums[i], nums[j]);
    }
}

vector<vector<int>> permutations(vector<int>& nums) {
    vector<vector<int>> result;
    place(nums, 0, result);
    return result;
}`,
      javascript: `
function permutations(nums) {
  const result = [];
  const place = (i) => {
    if (i === nums.length) {
      result.push([...nums]);
      return;
    }
    for (let j = i; j < nums.length; j++) {
      [nums[i], nums[j]] = [nums[j], nums[i]];
      place(i + 1);
      [nums[i], nums[j]] = [nums[j], nums[i]];
    }
  };
  place(0);
  return result;
}`,
    },
    choices: ['O(n³)', 'O(2ⁿ)', 'O(n × 2ⁿ)', 'O(n × n!)'],
    answer: 'O(n × n!)',
    explanation: [
      'There are n choices for the first place, n - 1 for the second, and so on. That is n × (n - 1) × ... × 1 = n! orders.',
      'Each finished order copies n numbers into the result, which takes n × n! steps. The swaps on the way add less than that, so the total is O(n × n!). For n = 10 that is already 36,288,000 numbers to write.',
    ],
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'doubling-array',
    topic: 'Amortized cost',
    level: 'Medium',
    title: 'An array that doubles when it is full',
    prompt:
      'This is how a dynamic array grows. What is the total time for adding n items, copying included?',
    code: {
      python: `
def fill(n):
    data = [None]
    size = 0
    for item in range(n):
        if size == len(data):
            bigger = [None] * (2 * len(data))
            for i in range(size):
                bigger[i] = data[i]
            data = bigger
        data[size] = item
        size += 1
    return len(data)`,
      java: `
int fill(int n) {
    int[] data = new int[1];
    int size = 0;
    for (int item = 0; item < n; item++) {
        if (size == data.length) {
            int[] bigger = new int[2 * data.length];
            for (int i = 0; i < size; i++) {
                bigger[i] = data[i];
            }
            data = bigger;
        }
        data[size] = item;
        size++;
    }
    return data.length;
}`,
      cpp: `
int fill(int n) {
    vector<int> data(1);
    size_t size = 0;
    for (int item = 0; item < n; item++) {
        if (size == data.size()) {
            vector<int> bigger(2 * data.size());
            for (size_t i = 0; i < size; i++) {
                bigger[i] = data[i];
            }
            data.swap(bigger);
        }
        data[size] = item;
        size++;
    }
    return data.size();
}`,
      javascript: `
function fill(n) {
  let data = new Array(1);
  let size = 0;
  for (let item = 0; item < n; item++) {
    if (size === data.length) {
      const bigger = new Array(2 * data.length);
      for (let i = 0; i < size; i++) {
        bigger[i] = data[i];
      }
      data = bigger;
    }
    data[size] = item;
    size++;
  }
  return data.length;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'Add up all the copying over the whole run. The array is copied when it holds 1, 2, 4, 8 items and so on. 1 + 2 + 4 + ... stays below 2n. For n = 1,000 it is 1,023 copies.',
      'n additions plus fewer than 2n copies is O(n) in total, or O(1) for each item on average. People call that amortized O(1). A single add can still take O(n), when it is the one that copies.',
    ],
    link: { href: '/course/arrays', title: 'How arrays work' },
  },
  {
    id: 'grow-by-ten',
    topic: 'Amortized cost',
    level: 'Hard',
    title: 'An array that grows by 10 when it is full',
    prompt:
      'Now the array gets 10 more places each time instead of doubling. What is the total time for adding n items?',
    code: {
      python: `
def fill(n):
    data = [None] * 10
    size = 0
    for item in range(n):
        if size == len(data):
            bigger = [None] * (len(data) + 10)
            for i in range(size):
                bigger[i] = data[i]
            data = bigger
        data[size] = item
        size += 1
    return len(data)`,
      java: `
int fill(int n) {
    int[] data = new int[10];
    int size = 0;
    for (int item = 0; item < n; item++) {
        if (size == data.length) {
            int[] bigger = new int[data.length + 10];
            for (int i = 0; i < size; i++) {
                bigger[i] = data[i];
            }
            data = bigger;
        }
        data[size] = item;
        size++;
    }
    return data.length;
}`,
      cpp: `
int fill(int n) {
    vector<int> data(10);
    size_t size = 0;
    for (int item = 0; item < n; item++) {
        if (size == data.size()) {
            vector<int> bigger(data.size() + 10);
            for (size_t i = 0; i < size; i++) {
                bigger[i] = data[i];
            }
            data.swap(bigger);
        }
        data[size] = item;
        size++;
    }
    return data.size();
}`,
      javascript: `
function fill(n) {
  let data = new Array(10);
  let size = 0;
  for (let item = 0; item < n; item++) {
    if (size === data.length) {
      const bigger = new Array(data.length + 10);
      for (let i = 0; i < size; i++) {
        bigger[i] = data[i];
      }
      data = bigger;
    }
    data[size] = item;
    size++;
  }
  return data.length;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(10ⁿ)'],
    answer: 'O(n²)',
    explanation: [
      'Now a copy happens after every 10 items, and each one is bigger than the last: 10 + 20 + 30 + ... up to n. That adds up to about n²/20.',
      'For n = 1,000 it is 49,500 copies, against 1,023 when the array doubles. A bigger fixed amount, such as 1,000, only changes the number in front. This is why real dynamic arrays multiply their size.',
    ],
    link: { href: '/course/arrays', title: 'How arrays work' },
  },
  {
    id: 'sliding-window',
    topic: 'Amortized cost',
    level: 'Medium',
    title: 'A while loop inside a for loop, with a sliding window',
    prompt: 'All n numbers are positive. What is the time complexity?',
    code: {
      python: `
def shortest_with_sum(nums, target):
    best = len(nums) + 1
    left = total = 0
    for right in range(len(nums)):
        total += nums[right]
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best > len(nums) else best`,
      java: `
int shortestWithSum(int[] nums, int target) {
    int best = nums.length + 1;
    int left = 0, total = 0;
    for (int right = 0; right < nums.length; right++) {
        total += nums[right];
        while (total >= target) {
            best = Math.min(best, right - left + 1);
            total -= nums[left];
            left++;
        }
    }
    return best > nums.length ? 0 : best;
}`,
      cpp: `
int shortestWithSum(vector<int>& nums, int target) {
    int n = nums.size();
    int best = n + 1;
    int left = 0, total = 0;
    for (int right = 0; right < n; right++) {
        total += nums[right];
        while (total >= target) {
            best = min(best, right - left + 1);
            total -= nums[left];
            left++;
        }
    }
    return best > n ? 0 : best;
}`,
      javascript: `
function shortestWithSum(nums, target) {
  let best = nums.length + 1;
  let left = 0;
  let total = 0;
  for (let right = 0; right < nums.length; right++) {
    total += nums[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= nums[left];
      left++;
    }
  }
  return best > nums.length ? 0 : best;
}`,
    },
    choices: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'Don’t multiply the loops. Ask how many times the inner line can run in the whole run of the function. Each pass moves `left` one place to the right, and `left` never moves back.',
      'So the while loop makes at most n passes in total, spread over all the passes of the for loop. n + n is 2n, which is O(n).',
    ],
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  },
  {
    id: 'next-greater',
    topic: 'Amortized cost',
    level: 'Medium',
    title: 'A while loop that pops a stack',
    prompt: 'The array has n temperatures. What is the time complexity?',
    code: {
      python: `
def days_until_warmer(temps):
    days = [0] * len(temps)
    stack = []
    for i, temp in enumerate(temps):
        while stack and temps[stack[-1]] < temp:
            j = stack.pop()
            days[j] = i - j
        stack.append(i)
    return days`,
      java: `
int[] daysUntilWarmer(int[] temps) {
    int[] days = new int[temps.length];
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < temps.length; i++) {
        while (!stack.isEmpty() && temps[stack.peek()] < temps[i]) {
            int j = stack.pop();
            days[j] = i - j;
        }
        stack.push(i);
    }
    return days;
}`,
      cpp: `
vector<int> daysUntilWarmer(vector<int>& temps) {
    int n = temps.size();
    vector<int> days(n);
    stack<int> waiting;
    for (int i = 0; i < n; i++) {
        while (!waiting.empty() && temps[waiting.top()] < temps[i]) {
            int j = waiting.top();
            waiting.pop();
            days[j] = i - j;
        }
        waiting.push(i);
    }
    return days;
}`,
      javascript: `
function daysUntilWarmer(temps) {
  const days = new Array(temps.length).fill(0);
  const stack = [];
  for (let i = 0; i < temps.length; i++) {
    while (stack.length && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      days[j] = i - j;
    }
    stack.push(i);
  }
  return days;
}`,
    },
    choices: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
    answer: 'O(n)',
    explanation: [
      'One day can pop many others, so a single pass may be slow. But a day has to be pushed before it can be popped, and each day is pushed once.',
      'That makes n pushes and at most n pops in the whole run, so the total is O(n).',
    ],
    link: { href: '/patterns/monotonic-stack', title: 'Monotonic stack' },
  },
  {
    id: 'bst-search',
    topic: 'Trees and graphs',
    level: 'Medium',
    title: 'Search in a binary search tree',
    prompt: 'The tree has n nodes and nothing keeps it balanced. What is the worst case?',
    code: {
      python: `
def contains(node, target):
    while node:
        if node.val == target:
            return True
        node = node.left if target < node.val else node.right
    return False`,
      java: `
boolean contains(TreeNode node, int target) {
    while (node != null) {
        if (node.val == target) return true;
        node = target < node.val ? node.left : node.right;
    }
    return false;
}`,
      cpp: `
bool contains(TreeNode* node, int target) {
    while (node) {
        if (node->val == target) return true;
        node = target < node->val ? node->left : node->right;
    }
    return false;
}`,
      javascript: `
function contains(node, target) {
  while (node) {
    if (node.val === target) return true;
    node = target < node.val ? node.left : node.right;
  }
  return false;
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answer: 'O(n)',
    explanation: [
      'Each pass goes one level down, so the time depends on the height of the tree. In a balanced tree that is about log n.',
      'But add 1, 2, 3, 4, 5 in order and every node goes to the right of the last one. That tree is a chain with height n, and the search may walk all of it. The worst case is O(n), and trees such as AVL and red-black rebalance themselves to keep it at O(log n).',
    ],
    link: { href: '/course/binary-search-trees', title: 'How binary search trees work' },
  },
  {
    id: 'bfs-list',
    topic: 'Trees and graphs',
    level: 'Medium',
    title: 'BFS with lists of neighbors',
    prompt:
      'The graph has V nodes and E edges, and graph[node] lists the neighbors of a node. What is the time complexity?',
    code: {
      python: `
def count_reachable(graph, start):
    seen = {start}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbor in graph[node]:
            if neighbor not in seen:
                seen.add(neighbor)
                queue.append(neighbor)
    return len(seen)`,
      java: `
int countReachable(int[][] graph, int start) {
    Set<Integer> seen = new HashSet<>();
    Queue<Integer> queue = new ArrayDeque<>();
    seen.add(start);
    queue.add(start);
    while (!queue.isEmpty()) {
        for (int neighbor : graph[queue.remove()]) {
            if (seen.add(neighbor)) queue.add(neighbor);
        }
    }
    return seen.size();
}`,
      cpp: `
int countReachable(vector<vector<int>>& graph, int start) {
    unordered_set<int> seen = {start};
    queue<int> waiting;
    waiting.push(start);
    while (!waiting.empty()) {
        int node = waiting.front();
        waiting.pop();
        for (int neighbor : graph[node]) {
            if (seen.insert(neighbor).second) waiting.push(neighbor);
        }
    }
    return seen.size();
}`,
      javascript: `
function countReachable(graph, start) {
  const seen = new Set([start]);
  const queue = [start];
  for (let i = 0; i < queue.length; i++) {
    for (const neighbor of graph[queue[i]]) {
      if (!seen.has(neighbor)) {
        seen.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return seen.size;
}`,
    },
    choices: ['O(V)', 'O(V + E)', 'O(V × E)', 'O(V²)'],
    answer: 'O(V + E)',
    explanation: [
      'Each node enters the queue at most once, because it is marked as seen when it goes in. That is up to V nodes.',
      'The inner loop goes through the neighbors of each node once. Over the whole run that is every edge, or every edge twice if they go both ways. Nodes plus edges is O(V + E). Don’t multiply, because the inner loop doesn’t see every edge on every pass.',
    ],
    link: { href: '/course/breadth-first-search', title: 'How breadth-first search works' },
  },
  {
    id: 'search-matrix',
    topic: 'Trees and graphs',
    level: 'Hard',
    title: 'DFS with a matrix of edges',
    prompt:
      'matrix[a][b] is 1 when there is an edge from a to b. The graph has V nodes and E edges. What is the worst case?',
    code: {
      python: `
def count_reachable(matrix, start):
    seen = {start}
    stack = [start]
    while stack:
        node = stack.pop()
        for other in range(len(matrix)):
            if matrix[node][other] == 1 and other not in seen:
                seen.add(other)
                stack.append(other)
    return len(seen)`,
      java: `
int countReachable(int[][] matrix, int start) {
    Set<Integer> seen = new HashSet<>();
    Deque<Integer> stack = new ArrayDeque<>();
    seen.add(start);
    stack.push(start);
    while (!stack.isEmpty()) {
        int node = stack.pop();
        for (int other = 0; other < matrix.length; other++) {
            if (matrix[node][other] == 1 && seen.add(other)) {
                stack.push(other);
            }
        }
    }
    return seen.size();
}`,
      cpp: `
int countReachable(vector<vector<int>>& matrix, int start) {
    int n = matrix.size();
    unordered_set<int> seen = {start};
    vector<int> waiting = {start};
    while (!waiting.empty()) {
        int node = waiting.back();
        waiting.pop_back();
        for (int other = 0; other < n; other++) {
            if (matrix[node][other] == 1 && seen.insert(other).second) {
                waiting.push_back(other);
            }
        }
    }
    return seen.size();
}`,
      javascript: `
function countReachable(matrix, start) {
  const seen = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const node = stack.pop();
    for (let other = 0; other < matrix.length; other++) {
      if (matrix[node][other] === 1 && !seen.has(other)) {
        seen.add(other);
        stack.push(other);
      }
    }
  }
  return seen.size;
}`,
    },
    choices: ['O(V)', 'O(V + E)', 'O(V²)', 'O(E²)'],
    answer: 'O(V²)',
    explanation: [
      'With a matrix you can’t jump straight to the neighbors of a node. You have to look along its whole row, which has V entries, even if it has only one neighbor.',
      'The worst case reaches all V nodes, and V rows of V entries is O(V²). With lists of neighbors the same search takes O(V + E), which is far less when there are few edges.',
    ],
    link: { href: '/course/graphs', title: 'Ways to store a graph' },
  },
  {
    id: 'flood-fill',
    topic: 'Trees and graphs',
    level: 'Medium',
    title: 'Four recursive calls on a grid',
    prompt: 'The grid has R rows and C columns. What is the worst case?',
    code: {
      python: `
def island_size(grid, row, col):
    if row < 0 or row == len(grid) or col < 0 or col == len(grid[0]):
        return 0
    if grid[row][col] != 1:
        return 0
    grid[row][col] = 2
    return (1 + island_size(grid, row + 1, col)
              + island_size(grid, row - 1, col)
              + island_size(grid, row, col + 1)
              + island_size(grid, row, col - 1))`,
      java: `
int islandSize(int[][] grid, int row, int col) {
    if (row < 0 || row == grid.length || col < 0 || col == grid[0].length) {
        return 0;
    }
    if (grid[row][col] != 1) return 0;
    grid[row][col] = 2;
    return 1 + islandSize(grid, row + 1, col)
             + islandSize(grid, row - 1, col)
             + islandSize(grid, row, col + 1)
             + islandSize(grid, row, col - 1);
}`,
      cpp: `
int islandSize(vector<vector<int>>& grid, int row, int col) {
    int rows = grid.size(), cols = grid[0].size();
    if (row < 0 || row == rows || col < 0 || col == cols) return 0;
    if (grid[row][col] != 1) return 0;
    grid[row][col] = 2;
    return 1 + islandSize(grid, row + 1, col)
             + islandSize(grid, row - 1, col)
             + islandSize(grid, row, col + 1)
             + islandSize(grid, row, col - 1);
}`,
      javascript: `
function islandSize(grid, row, col) {
  if (row < 0 || row === grid.length || col < 0 || col === grid[0].length) {
    return 0;
  }
  if (grid[row][col] !== 1) return 0;
  grid[row][col] = 2;
  return (
    1 +
    islandSize(grid, row + 1, col) +
    islandSize(grid, row - 1, col) +
    islandSize(grid, row, col + 1) +
    islandSize(grid, row, col - 1)
  );
}`,
    },
    choices: ['O(R + C)', 'O(R × C)', 'O((R × C)²)', 'O(4^(R × C))'],
    answer: 'O(R × C)',
    explanation: [
      'Four calls from every call looks exponential, but a cell can do that only once. After the first visit it holds 2, and any later call to it returns at once.',
      'So at most R × C cells make four calls each, which is at most 4 × R × C calls and the first one. That is O(R × C).',
    ],
    link: { href: '/course/count-islands/walkthrough', title: 'Number of Islands solution' },
  },
  {
    id: 'dijkstra',
    topic: 'Trees and graphs',
    level: 'Hard',
    title: 'Dijkstra with a binary heap',
    prompt:
      'graph[node] lists pairs of a neighbor and a distance. The graph has V nodes and E edges, with at most one edge from any node to another. What is the time complexity?',
    code: {
      python: `
def shortest_paths(graph, start):
    best = [float("inf")] * len(graph)
    best[start] = 0
    heap = [(0, start)]
    while heap:
        distance, node = heappop(heap)
        if distance > best[node]:
            continue
        for neighbor, length in graph[node]:
            if distance + length < best[neighbor]:
                best[neighbor] = distance + length
                heappush(heap, (best[neighbor], neighbor))
    return best`,
      java: `
int[] shortestPaths(int[][][] graph, int start) {
    int[] best = new int[graph.length];
    Arrays.fill(best, Integer.MAX_VALUE);
    best[start] = 0;
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);
    heap.add(new int[] {0, start});
    while (!heap.isEmpty()) {
        int[] top = heap.poll();
        int distance = top[0], node = top[1];
        if (distance > best[node]) continue;
        for (int[] edge : graph[node]) {
            if (distance + edge[1] < best[edge[0]]) {
                best[edge[0]] = distance + edge[1];
                heap.add(new int[] {best[edge[0]], edge[0]});
            }
        }
    }
    return best;
}`,
      cpp: `
vector<int> shortestPaths(vector<vector<vector<int>>>& graph, int start) {
    vector<int> best(graph.size(), INT_MAX);
    best[start] = 0;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
    heap.push({0, start});
    while (!heap.empty()) {
        auto [distance, node] = heap.top();
        heap.pop();
        if (distance > best[node]) continue;
        for (auto& edge : graph[node]) {
            if (distance + edge[1] < best[edge[0]]) {
                best[edge[0]] = distance + edge[1];
                heap.push({best[edge[0]], edge[0]});
            }
        }
    }
    return best;
}`,
      javascript: `
// MinHeap keeps the pair with the smallest distance on top.
function shortestPaths(graph, start) {
  const best = new Array(graph.length).fill(Infinity);
  best[start] = 0;
  const heap = new MinHeap();
  heap.push([0, start]);
  while (heap.size() > 0) {
    const [distance, node] = heap.pop();
    if (distance > best[node]) continue;
    for (const [neighbor, length] of graph[node]) {
      if (distance + length < best[neighbor]) {
        best[neighbor] = distance + length;
        heap.push([best[neighbor], neighbor]);
      }
    }
  }
  return best;
}`,
    },
    choices: ['O(V + E)', 'O((V + E) log V)', 'O(V × E)', 'O(V³)'],
    answer: 'O((V + E) log V)',
    explanation: [
      'Without the heap this would be a plain search, which is O(V + E). The heap adds a cost to every push and pop.',
      'An edge pushes at most one entry, so there are at most E + 1 pushes and pops, each O(log E). E is less than V², so log E is less than 2 log V, and people write O(log V). Together that is O((V + E) log V).',
    ],
    link: {
      href: '/tools/pathfinding-visualizer',
      title: 'Watch Dijkstra in the pathfinding visualizer',
    },
  },
  {
    id: 'reverse-in-place',
    topic: 'Space complexity',
    level: 'Easy',
    title: 'Memory for swapping in place',
    prompt: 'How much extra memory does it use, not counting the array it was given?',
    code: {
      python: `
def reverse(nums):
    left, right = 0, len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1`,
      java: `
void reverse(int[] nums) {
    int left = 0, right = nums.length - 1;
    while (left < right) {
        int kept = nums[left];
        nums[left] = nums[right];
        nums[right] = kept;
        left++;
        right--;
    }
}`,
      cpp: `
void reverse(vector<int>& nums) {
    int left = 0, right = (int)nums.size() - 1;
    while (left < right) {
        swap(nums[left], nums[right]);
        left++;
        right--;
    }
}`,
      javascript: `
function reverse(nums) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const kept = nums[left];
    nums[left] = nums[right];
    nums[right] = kept;
    left++;
    right--;
  }
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    answer: 'O(1)',
    explanation: [
      'Two positions and one value kept during the swap. An array of a billion numbers needs the same few variables as an array of ten.',
      'The time is O(n), because the pointers make n/2 swaps. Time and space are separate questions, so answer both in an interview.',
    ],
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  },
  {
    id: 'call-stack',
    topic: 'Space complexity',
    level: 'Easy',
    title: 'Memory for recursive calls',
    prompt: 'The function creates no arrays. How much extra memory does it use?',
    code: {
      python: `
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
      java: `
long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      cpp: `
long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
      javascript: `
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n!)'],
    answer: 'O(n)',
    explanation: [
      'A call can’t finish until the call it made returns, because it still has to multiply by n. So all the calls wait at the same time, and each one keeps its own n on the call stack.',
      'At the deepest point there are n of them, which is O(n) memory. A loop that keeps one running product would use O(1).',
    ],
    link: { href: '/tools/recursion-visualizer', title: 'Watch the call stack grow' },
  },
  {
    id: 'tree-depth',
    topic: 'Space complexity',
    level: 'Medium',
    title: 'Memory for walking a tree',
    prompt: 'The tree has n nodes and can have any shape. How much extra memory is the worst case?',
    code: {
      python: `
def max_depth(node):
    if not node:
        return 0
    return 1 + max(max_depth(node.left), max_depth(node.right))`,
      java: `
int maxDepth(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}`,
      cpp: `
int maxDepth(TreeNode* node) {
    if (!node) return 0;
    return 1 + max(maxDepth(node->left), maxDepth(node->right));
}`,
      javascript: `
function maxDepth(node) {
  if (!node) return 0;
  return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}`,
    },
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    answer: 'O(n)',
    explanation: [
      'The calls that wait are the ones on the path from the root to the current node, so the memory depends on the height of the tree.',
      'A balanced tree has a height of about log n. A tree where every node has one child is a chain of n nodes, and then n calls wait at once. That worst case is O(n). In an interview, say O(h), where h is the height, and give both cases.',
    ],
    link: {
      href: '/course/binary-tree-max-depth/walkthrough',
      title: 'Binary Tree Max Depth solution',
    },
  },
  {
    id: 'one-row',
    topic: 'Space complexity',
    level: 'Hard',
    title: 'Dynamic programming with one row',
    prompt:
      'It counts the paths from the top left to the bottom right of a grid with R rows and C columns. How much extra memory does it use?',
    code: {
      python: `
def unique_paths(rows, cols):
    row = [1] * cols
    for _ in range(1, rows):
        for col in range(1, cols):
            row[col] += row[col - 1]
    return row[-1]`,
      java: `
int uniquePaths(int rows, int cols) {
    int[] row = new int[cols];
    Arrays.fill(row, 1);
    for (int r = 1; r < rows; r++) {
        for (int col = 1; col < cols; col++) {
            row[col] += row[col - 1];
        }
    }
    return row[cols - 1];
}`,
      cpp: `
int uniquePaths(int rows, int cols) {
    vector<int> row(cols, 1);
    for (int r = 1; r < rows; r++) {
        for (int col = 1; col < cols; col++) {
            row[col] += row[col - 1];
        }
    }
    return row[cols - 1];
}`,
      javascript: `
function uniquePaths(rows, cols) {
  const row = new Array(cols).fill(1);
  for (let r = 1; r < rows; r++) {
    for (let col = 1; col < cols; col++) {
      row[col] += row[col - 1];
    }
  }
  return row[cols - 1];
}`,
    },
    choices: ['O(1)', 'O(C)', 'O(R + C)', 'O(R × C)'],
    answer: 'O(C)',
    explanation: [
      'The only thing that grows is `row`, which has one number for each column. It is reused for every row of the grid, so the number of rows doesn’t matter.',
      'The time is still O(R × C), because the loops visit every cell. A full table would also use O(R × C) memory, but each cell needs only the one above it and the one to its left.',
    ],
    link: { href: '/patterns/dynamic-programming', title: 'Dynamic programming patterns' },
  },
];
