/** Functions to try in the Big O calculator. The first one runs when the page opens. */
export const bigOExamples = [
  {
    name: 'Nested loops',
    kind: 'array',
    code: `function hasDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}`,
  },
  {
    name: 'Hash map',
    kind: 'array',
    code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
  },
  {
    name: 'Binary search',
    kind: 'sorted',
    code: `function search(nums, target) {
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
  {
    name: 'Insertion sort',
    kind: 'array',
    code: `function insertionSort(nums) {
  for (let i = 1; i < nums.length; i++) {
    const current = nums[i];
    let j = i - 1;
    while (j >= 0 && nums[j] > current) {
      nums[j + 1] = nums[j];
      j--;
    }
    nums[j + 1] = current;
  }
  return nums;
}`,
  },
  {
    name: 'Merge sort',
    kind: 'array',
    code: `function mergeSort(nums) {
  if (nums.length < 2) return nums;
  const middle = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, middle));
  const right = mergeSort(nums.slice(middle));
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (j === right.length || left[i] <= right[j]) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  return merged;
}`,
  },
  {
    name: 'Fibonacci',
    kind: 'number',
    code: `function fib(n) {
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}`,
  },
];
