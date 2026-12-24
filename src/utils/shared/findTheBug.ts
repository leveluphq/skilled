type Value = any;

/** How an input is typed in, and what it becomes. */
export type InputKind = 'numbers' | 'number' | 'text' | 'pairs' | 'tree' | 'grid';

export interface BugLanguage {
  /** The broken code. `#@bug` marks a line to blame, and is never shown. */
  broken: string;
  fixed: string;
}

export interface Bug {
  id: string;
  level: 'Easy' | 'Medium' | 'Hard';
  name: string;
  task: string;
  inputs: { label: string; kind: InputKind }[];
  /** An input the broken code gets right, so it looks fine at first. */
  example: string[];
  /** An input that gives the bug away. */
  breaks: string[];
  /** Says why an input isn't allowed. */
  refuse?: (...input: Value[]) => string | false;
  hint: string;
  why: string;
  python: BugLanguage;
  javascript: BugLanguage;
  read: { title: string; path: string };
}

const isSorted = (nums: number[]) => nums.every((num, at) => at === 0 || nums[at - 1] < num);

export const bugs: Bug[] = [
  {
    id: 'largest-number',
    level: 'Easy',
    name: 'Largest number',
    task: 'Return the largest number in the list. The list has at least one number.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['3, 9, 4'],
    breaks: ['-5, -2'],
    refuse: (nums) => !nums.length && 'The list needs at least one number.',
    hint: 'Look at the value `best` starts with. When is that already larger than everything in the list?',
    why: '`best` starts at 0, which might not be in the list at all. When every number is negative, nothing beats it and you get 0. Start with the first number instead.',
    python: {
      broken: `
def largest(nums):
    best = 0 #@bug
    for num in nums:
        if num > best:
            best = num
    return best`,
      fixed: `
def largest(nums):
    best = nums[0]
    for num in nums:
        if num > best:
            best = num
    return best`,
    },
    javascript: {
      broken: `
function largest(nums) {
  let best = 0; //#@bug
  for (const num of nums) {
    if (num > best) best = num;
  }
  return best;
}`,
      fixed: `
function largest(nums) {
  let best = nums[0];
  for (const num of nums) {
    if (num > best) best = num;
  }
  return best;
}`,
    },
    read: { title: 'Array interview questions', path: '/topics/arrays' },
  },
  {
    id: 'average',
    level: 'Easy',
    name: 'Average',
    task: 'Return the average of the numbers. An empty list has an average of 0.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['2, 4, 9'],
    breaks: [''],
    hint: 'What is the smallest list you are allowed to pass?',
    why: 'With an empty list the last line divides 0 by 0. JavaScript gives you `NaN` and carries on, and Python stops with a ZeroDivisionError. Any time you divide, ask whether the bottom number can be 0.',
    python: {
      broken: `
def average(nums):
    total = 0
    for num in nums:
        total += num
    return total / len(nums) #@bug`,
      fixed: `
def average(nums):
    total = 0
    for num in nums:
        total += num
    return total / len(nums) if nums else 0`,
    },
    javascript: {
      broken: `
function average(nums) {
  let total = 0;
  for (const num of nums) {
    total += num;
  }
  return total / nums.length; //#@bug
}`,
      fixed: `
function average(nums) {
  let total = 0;
  for (const num of nums) {
    total += num;
  }
  return nums.length ? total / nums.length : 0;
}`,
    },
    read: { title: 'Edge cases by input type', path: '/guides/coding-interview-edge-cases' },
  },
  {
    id: 'leap-year',
    level: 'Easy',
    name: 'Leap year',
    task: 'Return whether a year is a leap year. Years that divide by 4 are, but not the ones that divide by 100, unless they also divide by 400.',
    inputs: [{ label: 'year', kind: 'number' }],
    example: ['1900'],
    breaks: ['2000'],
    refuse: (year) => (year < 1 || year > 9999) && 'Use a year from 1 to 9999.',
    hint: 'The task has three rules. Find the one with no code.',
    why: 'The code stops at the second rule, so it says 2000 is not a leap year. When a task lists exceptions, test one input for each of them.',
    python: {
      broken: `
def is_leap_year(year):
    return year % 4 == 0 and year % 100 != 0 #@bug`,
      fixed: `
def is_leap_year(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`,
    },
    javascript: {
      broken: `
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0; //#@bug
}`,
      fixed: `
function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}`,
    },
    read: { title: 'How to test your code', path: '/guides/coding-interview-edge-cases' },
  },
  {
    id: 'anagram',
    level: 'Easy',
    name: 'Valid anagram',
    task: 'Return whether two words use exactly the same letters, the same number of times.',
    inputs: [
      { label: 'a', kind: 'text' },
      { label: 'b', kind: 'text' },
    ],
    example: ['listen', 'silent'],
    breaks: ['aab', 'abb'],
    refuse: (a, b) => !/^[a-z]*$/.test(a + b) && 'Use lowercase letters only.',
    hint: 'The code checks that each letter is there. Does it check how many there are?',
    why: 'Every letter of "aab" appears somewhere in "abb", and the lengths match, so the code says yes. It never counts. Repeated letters are the case to try whenever a question is about which items appear.',
    python: {
      broken: `
def is_anagram(a, b):
    if len(a) != len(b):
        return False
    return all(letter in b for letter in a) #@bug`,
      fixed: `
def is_anagram(a, b):
    if len(a) != len(b):
        return False
    return sorted(a) == sorted(b)`,
    },
    javascript: {
      broken: `
function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  return [...a].every((letter) => b.includes(letter)); //#@bug
}`,
      fixed: `
function isAnagram(a, b) {
  if (a.length !== b.length) return false;
  return [...a].sort().join('') === [...b].sort().join('');
}`,
    },
    read: {
      title: 'Palindromes, permutations and anagrams',
      path: '/course/palindromes-permutataions-anagrams',
    },
  },
  {
    id: 'buy-and-sell',
    level: 'Easy',
    name: 'Best time to buy and sell stock',
    task: "Return the most you can earn by buying on one day and selling on a later day, or 0 if you can't earn anything.",
    inputs: [{ label: 'prices', kind: 'numbers' }],
    example: ['1, 4, 2, 8'],
    breaks: ['9, 1, 4'],
    refuse: (prices) =>
      (!prices.length || prices.some((price: number) => price < 0)) &&
      'Use at least one price, and no negative prices.',
    hint: "You can't sell before you buy. Where does the lowest price have to be?",
    why: 'The code takes the lowest price of all the days, even when it comes after the price you sell at. For 9, 1, 4 it buys at 1 and sells at 9, two days earlier. Keep the lowest price so far instead.',
    python: {
      broken: `
def max_profit(prices):
    lowest = min(prices) #@bug
    best = 0
    for price in prices:
        best = max(best, price - lowest)
    return best`,
      fixed: `
def max_profit(prices):
    lowest = prices[0]
    best = 0
    for price in prices:
        lowest = min(lowest, price)
        best = max(best, price - lowest)
    return best`,
    },
    javascript: {
      broken: `
function maxProfit(prices) {
  const lowest = Math.min(...prices); //#@bug
  let best = 0;
  for (const price of prices) {
    best = Math.max(best, price - lowest);
  }
  return best;
}`,
      fixed: `
function maxProfit(prices) {
  let lowest = prices[0];
  let best = 0;
  for (const price of prices) {
    lowest = Math.min(lowest, price);
    best = Math.max(best, price - lowest);
  }
  return best;
}`,
    },
    read: {
      title: 'Best Time to Buy and Sell Stock solution',
      path: '/course/best-time-to-buy-and-sell-stock/walkthrough',
    },
  },
  {
    id: 'two-sum',
    level: 'Medium',
    name: 'Two Sum',
    task: 'Return the positions of the two numbers that add up to the target, or an empty list. At most one pair adds up.',
    inputs: [
      { label: 'nums', kind: 'numbers' },
      { label: 'target', kind: 'number' },
    ],
    example: ['5, 2, 7, 1', '9'],
    breaks: ['2, 7', '9'],
    refuse: (nums: number[], target) => {
      const pairs = nums.flatMap((a, i) => nums.slice(i + 1).filter((b) => a + b === target));
      return (
        pairs.length > 1 && 'More than one pair adds up. Keep it to one, so there is one answer.'
      );
    },
    hint: 'The map gives back a position. Which position looks like "nothing there" to an `if`?',
    why: 'Position 0 counts as false in an `if`, so a pair that starts with the first number is thrown away. Ask whether the value is missing, not whether it is truthy.',
    python: {
      broken: `
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        j = seen.get(target - num)
        if j: #@bug
            return [j, i]
        seen[num] = i
    return []`,
      fixed: `
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        j = seen.get(target - num)
        if j is not None:
            return [j, i]
        seen[num] = i
    return []`,
    },
    javascript: {
      broken: `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j) return [j, i]; //#@bug
    seen.set(nums[i], i);
  }
  return [];
}`,
      fixed: `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    },
    read: { title: 'Two Sum solution', path: '/course/target-two-sum/walkthrough' },
  },
  {
    id: 'valid-parentheses',
    level: 'Medium',
    name: 'Valid parentheses',
    task: 'Return whether every bracket is closed by the right type, in the right order. The text has only ( ) [ ] { and }.',
    inputs: [{ label: 'text', kind: 'text' }],
    example: ['([]{})'],
    breaks: ['('],
    refuse: (text) => !/^[()[\]{}]*$/.test(text) && 'Use only brackets.',
    hint: 'The loop checks every closing bracket. Who checks the opening ones?',
    why: 'Nothing looks at the stack after the loop. If a bracket was opened and never closed, it is still in there, and the code says the text is fine. The text is valid only when the stack is empty at the end.',
    python: {
      broken: `
def is_valid(text):
    opener_for = {")": "(", "]": "[", "}": "{"}
    stack = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif not stack or stack.pop() != opener_for[char]:
            return False
    return True #@bug`,
      fixed: `
def is_valid(text):
    opener_for = {")": "(", "]": "[", "}": "{"}
    stack = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif not stack or stack.pop() != opener_for[char]:
            return False
    return not stack`,
    },
    javascript: {
      broken: `
function isValid(text) {
  const openerFor = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of text) {
    if ('([{'.includes(char)) stack.push(char);
    else if (stack.pop() !== openerFor[char]) return false;
  }
  return true; //#@bug
}`,
      fixed: `
function isValid(text) {
  const openerFor = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of text) {
    if ('([{'.includes(char)) stack.push(char);
    else if (stack.pop() !== openerFor[char]) return false;
  }
  return stack.length === 0;
}`,
    },
    read: { title: 'Valid Parentheses solution', path: '/course/valid-brackets/walkthrough' },
  },
  {
    id: 'remove-zeros',
    level: 'Medium',
    name: 'Remove the zeros',
    task: 'Remove every 0 from the list and return it.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['1, 0, 2, 0, 3'],
    breaks: ['0, 0'],
    hint: 'When you remove an item, the next one moves into its place. Where does the loop look next?',
    why: "After a removal, the next number slides into position `i`, and then `i` moves on without looking at it. So the second of two zeros in a row survives. Only move on when you didn't remove anything.",
    python: {
      broken: `
def remove_zeros(nums):
    i = 0
    while i < len(nums):
        if nums[i] == 0:
            nums.pop(i)
        i += 1 #@bug
    return nums`,
      fixed: `
def remove_zeros(nums):
    i = 0
    while i < len(nums):
        if nums[i] == 0:
            nums.pop(i)
        else:
            i += 1
    return nums`,
    },
    javascript: {
      broken: `
function removeZeros(nums) {
  let i = 0;
  while (i < nums.length) {
    if (nums[i] === 0) nums.splice(i, 1);
    i++; //#@bug
  }
  return nums;
}`,
      fixed: `
function removeZeros(nums) {
  let i = 0;
  while (i < nums.length) {
    if (nums[i] === 0) nums.splice(i, 1);
    else i++;
  }
  return nums;
}`,
    },
    read: { title: 'Read and write pointers', path: '/patterns/two-pointers' },
  },
  {
    id: 'binary-search',
    level: 'Medium',
    name: 'Binary search',
    task: "Return the position of the target in a sorted list, or -1 if it isn't there. No number repeats.",
    inputs: [
      { label: 'nums', kind: 'numbers' },
      { label: 'target', kind: 'number' },
    ],
    example: ['1, 3, 5, 7, 9', '5'],
    breaks: ['5', '5'],
    refuse: (nums) => !isSorted(nums) && 'The list has to go up, with no repeats.',
    hint: 'What happens when only one number is left to check?',
    why: 'The loop stops as soon as `lo` and `hi` meet, and the number they meet on is never compared with the target. Both ends are still possible answers here, so the loop has to run while `lo <= hi`.',
    python: {
      broken: `
def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi: #@bug
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      fixed: `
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
    },
    javascript: {
      broken: `
function search(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) { //#@bug
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      fixed: `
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
    read: { title: 'Binary search template', path: '/patterns/binary-search' },
  },
  {
    id: 'longest-run',
    level: 'Medium',
    name: 'Longest run',
    task: 'Return the length of the longest run of the same number in a row. An empty list gives 0.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['4, 4, 1'],
    breaks: ['1, 2, 2'],
    hint: 'A run is saved when the next one starts. Which run has no next one?',
    why: 'The code saves a run only when a different number comes along. Nothing comes after the last run, so it is never counted. Any loop that saves its work "on change" needs one more save at the end.',
    python: {
      broken: `
def longest_run(nums):
    best = 0
    run = 0
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            run += 1
        else:
            best = max(best, run)
            run = 1
    return best #@bug`,
      fixed: `
def longest_run(nums):
    best = 0
    run = 0
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            run += 1
        else:
            best = max(best, run)
            run = 1
    return max(best, run)`,
    },
    javascript: {
      broken: `
function longestRun(nums) {
  let best = 0;
  let run = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      run++;
    } else {
      best = Math.max(best, run);
      run = 1;
    }
  }
  return best; //#@bug
}`,
      fixed: `
function longestRun(nums) {
  let best = 0;
  let run = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      run++;
    } else {
      best = Math.max(best, run);
      run = 1;
    }
  }
  return Math.max(best, run);
}`,
    },
    read: { title: 'Sliding window algorithm', path: '/patterns/sliding-window' },
  },
  {
    id: 'merge-intervals',
    level: 'Medium',
    name: 'Merge intervals',
    task: 'Merge the intervals that overlap or touch, and return the result in order.',
    inputs: [{ label: 'intervals', kind: 'pairs' }],
    example: ['[1, 3], [2, 6], [8, 10]'],
    breaks: ['[1, 10], [2, 3]'],
    refuse: (intervals: number[][]) =>
      intervals.some(([start, end]) => start > end) &&
      'Every interval has to start before it ends.',
    hint: 'Two intervals can overlap in more than one way. Draw one that sits inside the other.',
    why: 'The code always takes the end of the newer interval. When the newer one sits inside the older one, that makes the result shorter, and 1 to 10 becomes 1 to 3. Keep whichever end is later.',
    python: {
      broken: `
def merge(intervals):
    intervals.sort(key=lambda interval: interval[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = end #@bug
        else:
            merged.append([start, end])
    return merged`,
      fixed: `
def merge(intervals):
    intervals.sort(key=lambda interval: interval[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    },
    javascript: {
      broken: `
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = end; //#@bug
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
      fixed: `
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`,
    },
    read: { title: 'Merge Intervals solution', path: '/course/interview-scheduler/walkthrough' },
  },
  {
    id: 'product-except-self',
    level: 'Medium',
    name: 'Product of array except self',
    task: 'For each position, return the product of all the other numbers.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['2, 3, 4'],
    breaks: ['1, 2, 0'],
    refuse: (nums) =>
      (nums.length > 10 || nums.some((num: number) => Math.abs(num) > 20)) &&
      'Use up to 10 numbers from -20 to 20, so the products stay exact.',
    hint: "The code multiplies everything, then divides one number back out. Which number can't you divide by?",
    why: "You can't divide by 0. JavaScript gives `NaN`, and Python stops with a ZeroDivisionError. Multiply what is on the left by what is on the right, and there is nothing to divide.",
    python: {
      broken: `
def product_except_self(nums):
    total = 1
    for num in nums:
        total *= num
    return [total // num for num in nums] #@bug`,
      fixed: `
def product_except_self(nums):
    result = [1] * len(nums)
    left = right = 1
    for i in range(len(nums)):
        result[i] *= left
        left *= nums[i]
    for i in reversed(range(len(nums))):
        result[i] *= right
        right *= nums[i]
    return result`,
    },
    javascript: {
      broken: `
function productExceptSelf(nums) {
  let total = 1;
  for (const num of nums) {
    total *= num;
  }
  return nums.map((num) => total / num); //#@bug
}`,
      fixed: `
function productExceptSelf(nums) {
  const result = nums.map(() => 1);
  let left = 1;
  let right = 1;
  for (let i = 0; i < nums.length; i++) {
    result[i] *= left;
    left *= nums[i];
  }
  for (let i = nums.length - 1; i >= 0; i--) {
    result[i] *= right;
    right *= nums[i];
  }
  return result;
}`,
    },
    read: {
      title: 'Product of Array Except Self solution',
      path: '/course/product-array/walkthrough',
    },
  },
  {
    id: 'last-at-most',
    level: 'Hard',
    name: 'Last number up to a target',
    task: 'Return the position of the last number that is no larger than the target. The list is sorted, and its first number is never larger than the target.',
    inputs: [
      { label: 'nums', kind: 'numbers' },
      { label: 'target', kind: 'number' },
    ],
    example: ['2, 4, 6', '3'],
    breaks: ['2, 4', '5'],
    refuse: (nums, target) =>
      (!nums.length || !isSorted(nums) || nums[0] > target) &&
      'The list has to go up, with no repeats, and start at or below the target.',
    hint: 'Try it with two numbers left. What is `mid`, and does `lo` move?',
    why: 'With two numbers left, `mid` rounds down to `lo`. If the code then sets `lo = mid`, nothing has changed and the loop never ends. When you write `lo = mid`, round `mid` up.',
    python: {
      broken: `
def last_at_most(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2 #@bug
        if nums[mid] <= target:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
      fixed: `
def last_at_most(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if nums[mid] <= target:
            lo = mid
        else:
            hi = mid - 1
    return lo`,
    },
    javascript: {
      broken: `
function lastAtMost(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2); //#@bug
    if (nums[mid] <= target) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}`,
      fixed: `
function lastAtMost(nums, target) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    if (nums[mid] <= target) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}`,
    },
    read: { title: 'Binary search template', path: '/patterns/binary-search' },
  },
  {
    id: 'rotated-minimum',
    level: 'Hard',
    name: 'Smallest number in a rotated list',
    task: 'A sorted list was cut somewhere and its two halves were swapped, or it was left alone. Return the smallest number. No number repeats.',
    inputs: [{ label: 'nums', kind: 'numbers' }],
    example: ['4, 5, 1, 2, 3'],
    breaks: ['1, 2, 3'],
    refuse: (nums: number[]) => {
      const drops = nums.filter((num, at) => num >= nums[(at + 1) % nums.length]).length;
      return (
        (!nums.length || drops > 1) &&
        'Use a list that goes up and drops at most once, like 4, 5, 1, 2.'
      );
    },
    hint: 'Reread the task. What if the list was never cut?',
    why: 'Comparing `mid` with the left end can\'t tell "the cut is further right" from "there is no cut". Compare it with the right end. If `mid` is larger than the last number, the smallest one is to the right. Otherwise it is at `mid` or to the left.',
    python: {
      broken: `
def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[lo]: #@bug
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
      fixed: `
def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
    },
    javascript: {
      broken: `
function findMin(nums) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] > nums[lo]) lo = mid + 1; //#@bug
    else hi = mid;
  }
  return nums[lo];
}`,
      fixed: `
function findMin(nums) {
  let lo = 0;
  let hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  return nums[lo];
}`,
    },
    read: {
      title: 'Search in Rotated Sorted Array solution',
      path: '/course/shifted-search/walkthrough',
    },
  },
  {
    id: 'longest-substring',
    level: 'Hard',
    name: 'Longest substring without repeating characters',
    task: 'Return the length of the longest piece of the text that has no repeated character.',
    inputs: [{ label: 'text', kind: 'text' }],
    example: ['abcab'],
    breaks: ['abba'],
    hint: 'Follow `left` as the window moves. It should only ever go forward.',
    why: 'In "abba", the second b moves `left` to 2. Then the last a was seen at 0, so `left` jumps back to 1, and the window now has two b\'s in it. An old position only counts if it is still inside the window.',
    python: {
      broken: `
def longest_unique(text):
    last_seen = {}
    left = 0
    best = 0
    for right, char in enumerate(text):
        if char in last_seen:
            left = last_seen[char] + 1 #@bug
        last_seen[char] = right
        best = max(best, right - left + 1)
    return best`,
      fixed: `
def longest_unique(text):
    last_seen = {}
    left = 0
    best = 0
    for right, char in enumerate(text):
        if char in last_seen:
            left = max(left, last_seen[char] + 1)
        last_seen[char] = right
        best = max(best, right - left + 1)
    return best`,
    },
    javascript: {
      broken: `
function longestUnique(text) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    const char = text[right];
    if (lastSeen.has(char)) {
      left = lastSeen.get(char) + 1; //#@bug
    }
    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      fixed: `
function longestUnique(text) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    const char = text[right];
    if (lastSeen.has(char)) {
      left = Math.max(left, lastSeen.get(char) + 1);
    }
    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    },
    read: {
      title: 'Longest Substring Without Repeating Characters',
      path: '/guides/longest-substring-without-repeating-characters',
    },
  },
  {
    id: 'validate-bst',
    level: 'Hard',
    name: 'Validate a binary search tree',
    task: 'Return whether the tree is a binary search tree. Everything to the left of a node is smaller, and everything to the right is larger.',
    inputs: [{ label: 'tree', kind: 'tree' }],
    example: ['10, 5, 15'],
    breaks: ['10, 5, 15, null, null, 6, 20'],
    hint: 'The code compares a node with its children. The task says "everything".',
    why: 'Each node is only compared with its own children. In 10, 5, 15, null, null, 6, 20, the 6 is fine for its parent 15, but it sits to the right of 10. Pass the allowed range down the tree and check every node against it.',
    python: {
      broken: `
def is_bst(node):
    if node is None:
        return True
    if node.left and node.left.val >= node.val: #@bug
        return False
    if node.right and node.right.val <= node.val: #@bug
        return False
    return is_bst(node.left) and is_bst(node.right)`,
      fixed: `
def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    if not low < node.val < high:
        return False
    return is_bst(node.left, low, node.val) and is_bst(node.right, node.val, high)`,
    },
    javascript: {
      broken: `
function isBst(node) {
  if (!node) return true;
  if (node.left && node.left.val >= node.val) return false; //#@bug
  if (node.right && node.right.val <= node.val) return false; //#@bug
  return isBst(node.left) && isBst(node.right);
}`,
      fixed: `
function isBst(node, low = -Infinity, high = Infinity) {
  if (!node) return true;
  if (node.val <= low || node.val >= high) return false;
  return isBst(node.left, low, node.val) && isBst(node.right, node.val, high);
}`,
    },
    read: {
      title: 'Validate Binary Search Tree solution',
      path: '/course/binary-search-tree-validate/walkthrough',
    },
  },
  {
    id: 'count-islands',
    level: 'Hard',
    name: 'Number of islands',
    task: 'Count the groups of 1s in the grid. Cells that touch side by side, across or down, are one group.',
    inputs: [{ label: 'grid', kind: 'grid' }],
    example: ['110\n010\n001'],
    breaks: ['01\n11'],
    hint: 'Each cell spreads to its neighbors. How many neighbors does a cell have, and how many does the code visit?',
    why: 'The search only goes down and right. An island that bends back to the left gets counted twice. It works on many small examples, because the loop also moves down and right.',
    python: {
      broken: `
def count_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(row, col):
        if row >= rows or col >= cols or grid[row][col] == 0:
            return
        grid[row][col] = 0
        sink(row + 1, col) #@bug
        sink(row, col + 1) #@bug

    islands = 0
    for row in range(rows):
        for col in range(cols):
            if grid[row][col] == 1:
                islands += 1
                sink(row, col)
    return islands`,
      fixed: `
def count_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(row, col):
        if not (0 <= row < rows and 0 <= col < cols) or grid[row][col] == 0:
            return
        grid[row][col] = 0
        sink(row + 1, col)
        sink(row - 1, col)
        sink(row, col + 1)
        sink(row, col - 1)

    islands = 0
    for row in range(rows):
        for col in range(cols):
            if grid[row][col] == 1:
                islands += 1
                sink(row, col)
    return islands`,
    },
    javascript: {
      broken: `
function countIslands(grid) {
  function sink(row, col) {
    if (!grid[row]?.[col]) return;
    grid[row][col] = 0;
    sink(row + 1, col); //#@bug
    sink(row, col + 1); //#@bug
  }

  let islands = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (grid[row][col] === 1) {
        islands++;
        sink(row, col);
      }
    }
  }
  return islands;
}`,
      fixed: `
function countIslands(grid) {
  function sink(row, col) {
    if (!grid[row]?.[col]) return;
    grid[row][col] = 0;
    sink(row + 1, col);
    sink(row - 1, col);
    sink(row, col + 1);
    sink(row, col - 1);
  }

  let islands = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (grid[row][col] === 1) {
        islands++;
        sink(row, col);
      }
    }
  }
  return islands;
}`,
    },
    read: { title: 'Number of Islands solution', path: '/course/count-islands/walkthrough' },
  },
  {
    id: 'coin-change',
    level: 'Hard',
    name: 'Coin change',
    task: 'Return the fewest coins that make the amount, or -1 if nothing does. You can use each coin as often as you like.',
    inputs: [
      { label: 'coins', kind: 'numbers' },
      { label: 'amount', kind: 'number' },
    ],
    example: ['1, 5, 10', '27'],
    breaks: ['1, 3, 4', '6'],
    refuse: (coins, amount) =>
      (coins.some((coin: number) => coin < 1 || coin > 500) || amount < 0 || amount > 500) &&
      'Use coins from 1 to 500 and an amount from 0 to 500.',
    hint: 'The code always grabs the largest coin. Find coins where that leaves you with an awkward rest.',
    why: 'Taking the largest coin first works for the coins in your pocket, not for every set. For 6 with 1, 3 and 4, it takes 4, 1, 1. Two 3s are better. Work out the best answer for every smaller amount first, and build on those.',
    python: {
      broken: `
def fewest_coins(coins, amount):
    coins.sort(reverse=True)
    count = 0
    for coin in coins:
        count += amount // coin #@bug
        amount %= coin #@bug
    return count if amount == 0 else -1`,
      fixed: `
def fewest_coins(coins, amount):
    fewest = [0] + [float("inf")] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                fewest[total] = min(fewest[total], fewest[total - coin] + 1)
    return fewest[amount] if fewest[amount] != float("inf") else -1`,
    },
    javascript: {
      broken: `
function fewestCoins(coins, amount) {
  coins.sort((a, b) => b - a);
  let count = 0;
  for (const coin of coins) {
    count += Math.floor(amount / coin); //#@bug
    amount %= coin; //#@bug
  }
  return amount === 0 ? count : -1;
}`,
      fixed: `
function fewestCoins(coins, amount) {
  const fewest = Array(amount + 1).fill(Infinity);
  fewest[0] = 0;
  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total) {
        fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
      }
    }
  }
  return fewest[amount] === Infinity ? -1 : fewest[amount];
}`,
    },
    read: { title: 'Coin Change solution', path: '/course/vending-machine/walkthrough' },
  },
];

const mark = /\s*(?:\/\/)?#@bug$/;
/** The lines of a function, and whether each one is to blame. */
export const codeLines = (code: string) =>
  code
    .trim()
    .split('\n')
    .map((line) => ({ text: line.replace(mark, ''), isBug: mark.test(line) }));
export const plainCode = (code: string) =>
  codeLines(code)
    .map(({ text }) => text)
    .join('\n');

const MAX_ITEMS = 50;
const whole = (text: string) => {
  if (!/^-?\d{1,6}$/.test(text.trim())) throw new Error();
  return Number(text);
};
const items = (text: string) => {
  const inside = text.trim().replace(/^\[|\]$/g, '');
  return inside.trim() ? inside.split(/[\s,]+/).filter(Boolean) : [];
};
const kinds: Record<InputKind, { help: string; parse: (text: string) => Value }> = {
  number: { help: 'Type a whole number, like 7.', parse: whole },
  numbers: {
    help: 'Type whole numbers with commas between them, like 3, 1, 2. Leave it blank for an empty list.',
    parse: (text) => items(text).map(whole),
  },
  text: { help: 'Type the text itself, without quotes.', parse: (text) => text },
  pairs: {
    help: 'Type pairs in brackets, like [1, 3], [2, 6].',
    parse: (text) => {
      const pairs = JSON.parse(
        `[${text
          .trim()
          .replace(/^\[\s*\[/, '[')
          .replace(/\]\s*\]$/, ']')}]`,
      );
      if (!pairs.every((pair: Value) => Array.isArray(pair) && pair.length === 2))
        throw new Error();
      return pairs.map((pair: Value[]) => pair.map((item) => whole(String(item))));
    },
  },
  tree: {
    help: 'Type the tree row by row, with null for a missing child, like 10, 5, 15, null, 7.',
    parse: (text) => {
      const values = items(text).map((item) => (item === 'null' ? null : whole(item)));
      if (values[0] === null) throw new Error();
      return values;
    },
  },
  grid: {
    help: 'Type rows of 0s and 1s, all the same length, one row on each line.',
    parse: (text) => {
      const rows = text.trim().split(/\s+/);
      if (rows.some((row) => !/^[01]{1,12}$/.test(row) || row.length !== rows[0].length))
        throw new Error();
      return rows.map((row) => Array.from(row, Number));
    },
  },
};
export const inputHelp = (kind: InputKind) => kinds[kind].help;

/** Turns what someone typed into values, or throws an error that says what to change. */
export const readInput = (bug: Bug, typed: string[]) => {
  const values = bug.inputs.map(({ label, kind }, at) => {
    let value;
    try {
      value = kinds[kind].parse(typed[at]);
    } catch {
      throw new Error(`${label}: ${kinds[kind].help}`);
    }
    if (value.length > MAX_ITEMS) throw new Error(`${label}: keep it to ${MAX_ITEMS} items.`);
    return value;
  });
  const problem = bug.refuse?.(...values);
  if (problem) throw new Error(problem);
  return values;
};

interface Node {
  val: number;
  left: Node | null;
  right: Node | null;
}
/** Builds a tree from its rows, the way LeetCode writes them. */
const toTree = (values: (number | null)[]) => {
  const node = (val?: number | null): Node | null =>
    val === null || val === undefined ? null : { val, left: null, right: null };
  const root = node(values[0]);
  const waiting = [root];
  for (let at = 1; at < values.length && waiting.length; at += 2) {
    const parent = waiting.shift();
    parent!.left = node(values[at]);
    parent!.right = node(values[at + 1]);
    waiting.push(...[parent!.left, parent!.right].filter(Boolean));
  }
  return root;
};

const MAX_TURNS = 20000;
/** Runs one version on a copy of the input, and gives up on a loop that never ends. */
export const runVersion = (bug: Bug, version: keyof BugLanguage, input: Value[]) => {
  const code = plainCode(bug.javascript[version]);
  const name = /function (\w+)/.exec(code)![1];
  let turns = 0;
  const turn = () => {
    turns += 1;
    if (turns > MAX_TURNS) throw new Error('never finishes');
  };
  const counted = code.replace(/^\s*(?:for|while) \(.*\) \{$/gm, '$& turn();');
  // This is our own code from the list above. What the reader types is only ever data.
  // eslint-disable-next-line no-new-func
  const run = new Function('turn', `${counted}\nreturn ${name};`)(turn);
  const copy = JSON.parse(JSON.stringify(input)).map((value: Value, at: number) =>
    bug.inputs[at].kind === 'tree' ? toTree(value) : value,
  );
  try {
    return showValue(run(...copy));
  } catch (error) {
    return (error as Error).message === 'never finishes' ? 'It never finishes' : 'It crashed';
  }
};

export const showValue = (value: Value): string => {
  if (Array.isArray(value)) return `[${value.map(showValue).join(', ')}]`;
  if (typeof value === 'string') return `"${value}"`;
  return String(value === 0 ? 0 : value);
};

export const tryInput = (bug: Bug, typed: string[]) => {
  const input = readInput(bug, typed);
  const right = runVersion(bug, 'fixed', input);
  const got = runVersion(bug, 'broken', input);
  return { input: input.map(showValue).join(', '), right, got, isBroken: right !== got };
};
