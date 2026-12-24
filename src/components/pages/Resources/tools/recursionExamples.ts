import { Wording } from 'utils/shared/recursionSteps';

type Code = { python: string; javascript: string };
export interface RecursionExample extends Wording {
  name: string;
  group: 'One call after another' | 'Repeated work' | 'Split in two' | 'Backtracking';
  /** The function's name, the same in both languages. */
  fn: string;
  /** Calls to try. The first one opens. */
  calls: string[];
  code: Code;
  /** The same function with a memo, where calls repeat. */
  memo?: Code;
  /** The list of answers the code keeps, and what we call it. */
  list?: { variable: string; label: string };
}

/**
 * The JavaScript here is what the tool runs, so the drawing always matches the
 * code beside it. `//#@name` marks a line that a step can highlight.
 */
export const recursionExamples: Record<string, RecursionExample> = {
  fibonacci: {
    name: 'Fibonacci',
    group: 'Repeated work',
    fn: 'fib',
    calls: ['fib(5)', 'fib(4)', 'fib(7)', 'fib(9)'],
    work: (_, got) => got.join(' + '),
    code: {
      python: `
def fib(n): #@call
    if n <= 1:
        return n #@base
    return fib(n - 1) + fib(n - 2) #@add`,
      javascript: `
function fib(n) { //#@call
  if (n <= 1) return n; //#@base
  return fib(n - 1) + fib(n - 2); //#@add
}`,
    },
    memo: {
      python: `
memo = {}

def fib(n): #@call
    if n <= 1:
        return n #@base
    if n in memo:
        return memo[n] #@memo
    memo[n] = fib(n - 1) + fib(n - 2) #@add
    return memo[n]`,
      javascript: `
const memo = {};

function fib(n) { //#@call
  if (n <= 1) return n; //#@base
  if (n in memo) return memo[n]; //#@memo
  memo[n] = fib(n - 1) + fib(n - 2); //#@add
  return memo[n];
}`,
    },
  },
  'climbing-stairs': {
    name: 'Climbing stairs',
    group: 'Repeated work',
    fn: 'climb',
    calls: ['climb(5)', 'climb(3)', 'climb(4)', 'climb(7)'],
    work: (_, got) => got.join(' + '),
    code: {
      python: `
# Ways to climb n stairs, 1 or 2 at a time
def climb(n): #@call
    if n <= 1:
        return 1 #@base
    return climb(n - 1) + climb(n - 2) #@add`,
      javascript: `
// Ways to climb n stairs, 1 or 2 at a time
function climb(n) { //#@call
  if (n <= 1) return 1; //#@base
  return climb(n - 1) + climb(n - 2); //#@add
}`,
    },
    memo: {
      python: `
memo = {}

def climb(n): #@call
    if n <= 1:
        return 1 #@base
    if n in memo:
        return memo[n] #@memo
    memo[n] = climb(n - 1) + climb(n - 2) #@add
    return memo[n]`,
      javascript: `
const memo = {};

function climb(n) { //#@call
  if (n <= 1) return 1; //#@base
  if (n in memo) return memo[n]; //#@memo
  memo[n] = climb(n - 1) + climb(n - 2); //#@add
  return memo[n];
}`,
    },
  },
  'coin-change': {
    name: 'Coin change (fewest coins)',
    group: 'Repeated work',
    fn: 'fewest',
    calls: ['fewest([1, 3, 4], 6)', 'fewest([1, 2, 5], 5)', 'fewest([2], 3)'],
    work: (_, got) => (got.length > 1 ? '1 + the smallest of them' : `1 + ${got[0]}`),
    code: {
      python: `
# The fewest coins that add up to the amount
def fewest(coins, amount): #@call
    if amount == 0:
        return 0 #@base
    best = float("inf")
    for coin in coins:
        if coin <= amount:
            best = min(best, 1 + fewest(coins, amount - coin)) #@try
    return best #@best`,
      javascript: `
// The fewest coins that add up to the amount
function fewest(coins, amount) { //#@call
  if (amount === 0) return 0; //#@base
  let best = Infinity;
  for (const coin of coins) {
    if (coin <= amount) {
      best = Math.min(best, 1 + fewest(coins, amount - coin)); //#@try
    }
  }
  return best; //#@best
}`,
    },
    memo: {
      python: `
memo = {}

def fewest(coins, amount): #@call
    if amount == 0:
        return 0 #@base
    if amount in memo:
        return memo[amount] #@memo
    best = float("inf")
    for coin in coins:
        if coin <= amount:
            best = min(best, 1 + fewest(coins, amount - coin)) #@try
    memo[amount] = best #@best
    return best`,
      javascript: `
const memo = {};

function fewest(coins, amount) { //#@call
  if (amount === 0) return 0; //#@base
  if (amount in memo) return memo[amount]; //#@memo
  let best = Infinity;
  for (const coin of coins) {
    if (coin <= amount) {
      best = Math.min(best, 1 + fewest(coins, amount - coin)); //#@try
    }
  }
  memo[amount] = best; //#@best
  return best;
}`,
    },
  },
  factorial: {
    name: 'Factorial',
    group: 'One call after another',
    fn: 'fact',
    calls: ['fact(5)', 'fact(3)', 'fact(8)', 'fact(-1)'],
    work: ([n], got) => `${n} × ${got[0]}`,
    code: {
      python: `
def fact(n): #@call
    if n == 0:
        return 1 #@base
    return n * fact(n - 1) #@multiply`,
      javascript: `
function fact(n) { //#@call
  if (n === 0) return 1; //#@base
  return n * fact(n - 1); //#@multiply
}`,
    },
  },
  'sum-digits': {
    name: 'Sum of digits',
    group: 'One call after another',
    fn: 'digits',
    calls: ['digits(6321)', 'digits(123)', 'digits(9876543)'],
    work: ([n], got) => `${n.slice(-1)} + ${got[0]}`,
    code: {
      python: `
def digits(n): #@call
    if n == 0:
        return 0 #@base
    return n % 10 + digits(n // 10) #@add`,
      javascript: `
function digits(n) { //#@call
  if (n === 0) return 0; //#@base
  return (n % 10) + digits(Math.floor(n / 10)); //#@add
}`,
    },
  },
  'reverse-string': {
    name: 'Reverse a string',
    group: 'One call after another',
    fn: 'flip',
    calls: ['flip("cat")', 'flip("skilled")', 'flip("a")'],
    work: ([text], got) => `${got[0]} + ${JSON.stringify(JSON.parse(text)[0])}`,
    code: {
      python: `
def flip(text): #@call
    if text == "":
        return "" #@base
    return flip(text[1:]) + text[0] #@add`,
      javascript: `
function flip(text) { //#@call
  if (text === "") return ""; //#@base
  return flip(text.slice(1)) + text[0]; //#@add
}`,
    },
  },
  power: {
    name: 'Power (fast exponentiation)',
    group: 'One call after another',
    fn: 'pow',
    calls: ['pow(2, 10)', 'pow(3, 5)', 'pow(2, 50)'],
    work: ([x, n], got) => `${got[0]} × ${got[0]}${Number(n) % 2 ? ` × ${x}` : ''}`,
    code: {
      python: `
def pow(x, n): #@call
    if n == 0:
        return 1 #@base
    half = pow(x, n // 2) #@half
    if n % 2 == 0:
        return half * half #@even
    return half * half * x #@odd`,
      javascript: `
function pow(x, n) { //#@call
  if (n === 0) return 1; //#@base
  const half = pow(x, Math.floor(n / 2)); //#@half
  if (n % 2 === 0) return half * half; //#@even
  return half * half * x; //#@odd
}`,
    },
  },
  'binary-search': {
    name: 'Binary search',
    group: 'One call after another',
    fn: 'search',
    calls: [
      'search([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 23, 0, 9)',
      'search([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 2, 0, 9)',
      'search([2, 5, 8, 12, 16, 23, 38, 56, 72, 91], 40, 0, 9)',
    ],
    note: ([list, target, low, high]) => {
      if (Number(low) > Number(high))
        return `Low ${low} has passed high ${high}, so nothing is left.`;
      const middle = JSON.parse(list)[Math.floor((Number(low) + Number(high)) / 2)];
      if (middle === Number(target)) return `The middle value is ${middle}, the target.`;
      return middle < Number(target)
        ? `The middle value, ${middle}, is less than ${target}, so look to its right.`
        : `The middle value, ${middle}, is more than ${target}, so look to its left.`;
    },
    code: {
      python: `
def search(nums, target, low, high): #@call
    if low > high:
        return -1 #@base-missing
    mid = (low + high) // 2
    if nums[mid] == target:
        return mid #@base-found
    if nums[mid] < target:
        return search(nums, target, mid + 1, high) #@right
    return search(nums, target, low, mid - 1) #@left`,
      javascript: `
function search(nums, target, low, high) { //#@call
  if (low > high) return -1; //#@base-missing
  const mid = Math.floor((low + high) / 2);
  if (nums[mid] === target) return mid; //#@base-found
  if (nums[mid] < target) {
    return search(nums, target, mid + 1, high); //#@right
  }
  return search(nums, target, low, mid - 1); //#@left
}`,
    },
  },
  'merge-sort': {
    name: 'Merge sort',
    group: 'Split in two',
    fn: 'sort',
    calls: ['sort([5, 2, 8, 1])', 'sort([7, 3])', 'sort([38, 27, 43, 3, 9, 82, 10])'],
    work: (_, got) => got.join(' merged with '),
    code: {
      python: `
def sort(nums): #@call
    if len(nums) <= 1:
        return nums #@base
    mid = len(nums) // 2
    left = sort(nums[:mid]) #@left
    right = sort(nums[mid:]) #@right
    return merge(left, right) #@merge

def merge(a, b):
    merged = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            merged.append(a[i])
            i += 1
        else:
            merged.append(b[j])
            j += 1
    return merged + a[i:] + b[j:]`,
      javascript: `
function sort(nums) { //#@call
  if (nums.length <= 1) return nums; //#@base
  const mid = Math.floor(nums.length / 2);
  const left = sort(nums.slice(0, mid)); //#@left
  const right = sort(nums.slice(mid)); //#@right
  return merge(left, right); //#@merge
}

function merge(a, b) {
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    merged.push(a[i] <= b[j] ? a[i++] : b[j++]);
  }
  return [...merged, ...a.slice(i), ...b.slice(j)];
}`,
    },
  },
  'tower-of-hanoi': {
    name: 'Tower of Hanoi',
    group: 'Split in two',
    fn: 'move',
    calls: ['move(3, "A", "C", "B")', 'move(2, "A", "C", "B")', 'move(5, "A", "C", "B")'],
    list: { variable: 'moves', label: 'Moves so far' },
    added: (value, label) => `${label} moves the top disk: ${JSON.parse(value)}.`,
    code: {
      python: `
moves = []

def move(disks, start, end, spare): #@call
    if disks == 1:
        moves.append(start + " to " + end) #@base
        return
    move(disks - 1, start, spare, end) #@first
    moves.append(start + " to " + end) #@middle
    move(disks - 1, spare, end, start) #@last`,
      javascript: `
const moves = [];

function move(disks, start, end, spare) { //#@call
  if (disks === 1) {
    moves.push(start + " to " + end); //#@base
    return;
  }
  move(disks - 1, start, spare, end); //#@first
  moves.push(start + " to " + end); //#@middle
  move(disks - 1, spare, end, start); //#@last
}`,
    },
  },
  subsets: {
    name: 'Subsets',
    group: 'Backtracking',
    fn: 'pick',
    calls: ['pick("abc", "")', 'pick("ab", "")', 'pick("abcd", "")'],
    list: { variable: 'found', label: 'Subsets found' },
    added: (value, label) => `${label} has no letters left to decide on, so ${value} is a subset.`,
    code: {
      python: `
found = []

# Each letter is either in the subset or not
def pick(left, chosen): #@call
    if left == "":
        found.append(chosen) #@base
        return
    pick(left[1:], chosen + left[0]) #@take
    pick(left[1:], chosen) #@skip`,
      javascript: `
const found = [];

// Each letter is either in the subset or not
function pick(left, chosen) { //#@call
  if (left === "") {
    found.push(chosen); //#@base
    return;
  }
  pick(left.slice(1), chosen + left[0]); //#@take
  pick(left.slice(1), chosen); //#@skip
}`,
    },
  },
  permutations: {
    name: 'Permutations',
    group: 'Backtracking',
    fn: 'order',
    calls: ['order("abc", "")', 'order("ab", "")', 'order("abcd", "")'],
    list: { variable: 'found', label: 'Permutations found' },
    added: (value, label) => `${label} has used every letter, so ${value} is a permutation.`,
    code: {
      python: `
found = []

# Try each letter that is left in the next place
def order(left, chosen): #@call
    if left == "":
        found.append(chosen) #@base
        return
    for i in range(len(left)):
        order(left[:i] + left[i + 1:], chosen + left[i]) #@try`,
      javascript: `
const found = [];

// Try each letter that is left in the next place
function order(left, chosen) { //#@call
  if (left === "") {
    found.push(chosen); //#@base
    return;
  }
  for (let i = 0; i < left.length; i++) {
    order(left.slice(0, i) + left.slice(i + 1), chosen + left[i]); //#@try
  }
}`,
    },
  },
  parentheses: {
    name: 'Generate parentheses',
    group: 'Backtracking',
    fn: 'build',
    calls: ['build(3, 3, "")', 'build(2, 2, "")', 'build(4, 4, "")'],
    list: { variable: 'found', label: 'Strings found' },
    added: (value, label) => `${label} has used every bracket, so ${value} is an answer.`,
    code: {
      python: `
found = []

# opens and closes are the brackets we still have
def build(opens, closes, text): #@call
    if closes == 0:
        found.append(text) #@base
        return
    if opens > 0:
        build(opens - 1, closes, text + "(") #@open
    if closes > opens:
        build(opens, closes - 1, text + ")") #@close`,
      javascript: `
const found = [];

// opens and closes are the brackets we still have
function build(opens, closes, text) { //#@call
  if (closes === 0) {
    found.push(text); //#@base
    return;
  }
  if (opens > 0) {
    build(opens - 1, closes, text + "("); //#@open
  }
  if (closes > opens) {
    build(opens, closes - 1, text + ")"); //#@close
  }
}`,
    },
  },
  'n-queens': {
    name: 'N-Queens',
    group: 'Backtracking',
    fn: 'place',
    calls: ['place(4, [])', 'place(5, [])', 'place(6, [])'],
    list: { variable: 'found', label: 'Boards found' },
    added: (value, label) => `${label} has a queen in every row, so ${value} is an answer.`,
    deadEnd: 'has no safe square in the next row. This is a dead end.',
    code: {
      python: `
found = []

# cols[row] is where that row's queen is
def place(n, cols): #@call
    if len(cols) == n:
        found.append(cols) #@base
        return
    for col in range(n): #@loop
        if safe(cols, col):
            place(n, cols + [col]) #@try

def safe(cols, col):
    return all(
        c != col and abs(c - col) != len(cols) - row
        for row, c in enumerate(cols)
    )`,
      javascript: `
const found = [];

// cols[row] is where that row's queen is
function place(n, cols) { //#@call
  if (cols.length === n) {
    found.push(cols); //#@base
    return;
  }
  for (let col = 0; col < n; col++) { //#@loop
    if (safe(cols, col)) {
      place(n, [...cols, col]); //#@try
    }
  }
}

function safe(cols, col) {
  return cols.every((c, row) => {
    return c !== col && Math.abs(c - col) !== cols.length - row;
  });
}`,
    },
  },
};
