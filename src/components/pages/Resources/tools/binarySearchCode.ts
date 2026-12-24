import { SearchKind } from 'utils/shared/binarySearchSteps';

/** The code beside each search. `#@name` ties a line to the steps in binarySearchSteps.ts. */
export const binarySearchCode: Record<SearchKind, Record<string, string>> = {
  exact: {
    python: `
def binary_search(nums, target):
    low, high = 0, len(nums) - 1 #@start
    while low <= high:
        mid = (low + high) // 2 #@look
        if nums[mid] == target:
            return mid #@found
        if nums[mid] < target:
            low = mid + 1 #@right
        else:
            high = mid - 1 #@left
    return -1 #@missing`,
    javascript: `
function binarySearch(nums, target) {
  let low = 0; //#@start
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2); //#@look
    if (nums[mid] === target) return mid; //#@found
    if (nums[mid] < target) low = mid + 1; //#@right
    else high = mid - 1; //#@left
  }
  return -1; //#@missing
}`,
  },
  first: {
    python: `
def first_position(nums, target):
    low, high = 0, len(nums) #@start
    while low < high:
        mid = (low + high) // 2 #@look
        if nums[mid] >= target:
            high = mid #@left
        else:
            low = mid + 1 #@right
    # low is now the lower bound.
    if low < len(nums) and nums[low] == target:
        return low #@found
    return -1 #@missing`,
    javascript: `
function firstPosition(nums, target) {
  let low = 0; //#@start
  let high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2); //#@look
    if (nums[mid] >= target) high = mid; //#@left
    else low = mid + 1; //#@right
  }
  // low is now the lower bound.
  if (nums[low] === target) return low; //#@found
  return -1; //#@missing
}`,
  },
  last: {
    python: `
def last_position(nums, target):
    low, high = 0, len(nums) #@start
    while low < high:
        mid = (low + high) // 2 #@look
        if nums[mid] > target:
            high = mid #@left
        else:
            low = mid + 1 #@right
    # low is now the upper bound.
    if low > 0 and nums[low - 1] == target:
        return low - 1 #@found
    return -1 #@missing`,
    javascript: `
function lastPosition(nums, target) {
  let low = 0; //#@start
  let high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2); //#@look
    if (nums[mid] > target) high = mid; //#@left
    else low = mid + 1; //#@right
  }
  // low is now the upper bound.
  if (nums[low - 1] === target) return low - 1; //#@found
  return -1; //#@missing
}`,
  },
  rotated: {
    python: `
def search_rotated(nums, target):
    low, high = 0, len(nums) - 1 #@start
    while low <= high:
        mid = (low + high) // 2 #@look
        if nums[mid] == target:
            return mid #@found
        if nums[low] <= nums[mid]: #@left-ordered
            if nums[low] <= target < nums[mid]:
                high = mid - 1 #@left-ordered-left
            else:
                low = mid + 1 #@left-ordered-right
        else: #@right-ordered
            if nums[mid] < target <= nums[high]:
                low = mid + 1 #@right-ordered-right
            else:
                high = mid - 1 #@right-ordered-left
    return -1 #@missing`,
    javascript: `
function searchRotated(nums, target) {
  let low = 0; //#@start
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2); //#@look
    if (nums[mid] === target) return mid; //#@found
    if (nums[low] <= nums[mid]) { //#@left-ordered
      if (nums[low] <= target && target < nums[mid]) {
        high = mid - 1; //#@left-ordered-left
      } else {
        low = mid + 1; //#@left-ordered-right
      }
    } else { //#@right-ordered
      if (nums[mid] < target && target <= nums[high]) {
        low = mid + 1; //#@right-ordered-right
      } else {
        high = mid - 1; //#@right-ordered-left
      }
    }
  }
  return -1; //#@missing
}`,
  },
  'bad-version': {
    python: `
def first_bad_version(n, is_bad):
    low, high = 1, n #@start
    while low < high:
        mid = (low + high) // 2 #@look
        if is_bad(mid):
            high = mid #@left
        else:
            low = mid + 1 #@right
    return low #@found`,
    javascript: `
function firstBadVersion(n, isBad) {
  let low = 1; //#@start
  let high = n;
  while (low < high) {
    const mid = Math.floor((low + high) / 2); //#@look
    if (isBad(mid)) high = mid; //#@left
    else low = mid + 1; //#@right
  }
  return low; //#@found
}`,
  },
};
