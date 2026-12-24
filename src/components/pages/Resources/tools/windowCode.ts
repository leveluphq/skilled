import { WindowKind } from 'utils/shared/windowSteps';

/** The code beside each drawing. `#@name` ties a line to the steps in windowSteps.ts. */
export const windowCode: Record<WindowKind, Record<string, string>> = {
  'max-sum': {
    python: `
def max_sum(nums, k):
    total = sum(nums[:k]) #@first
    best = total
    for right in range(k, len(nums)):
        total += nums[right] - nums[right - k] #@slide
        best = max(best, total) #@best
    return best #@end`,
    javascript: `
function maxSum(nums, k) {
  let total = 0;
  for (let i = 0; i < k; i++) total += nums[i]; //#@first
  let best = total;
  for (let right = k; right < nums.length; right++) {
    total += nums[right] - nums[right - k]; //#@slide
    best = Math.max(best, total); //#@best
  }
  return best; //#@end
}`,
  },
  'longest-unique': {
    python: `
def longest_unique(text):
    window = set() #@start
    left = best = 0
    for right in range(len(text)):
        while text[right] in window: #@repeat
            window.remove(text[left]) #@remove
            left += 1
        window.add(text[right]) #@add
        best = max(best, right - left + 1)
    return best #@end`,
    javascript: `
function longestUnique(text) {
  const window = new Set(); //#@start
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (window.has(text[right])) { //#@repeat
      window.delete(text[left]); //#@remove
      left++;
    }
    window.add(text[right]); //#@add
    best = Math.max(best, right - left + 1);
  }
  return best; //#@end
}`,
  },
  'shortest-sum': {
    python: `
def shortest_sum(nums, target):
    left = total = 0 #@start
    best = len(nums) + 1
    for right in range(len(nums)):
        total += nums[right] #@add
        while total >= target:
            best = min(best, right - left + 1) #@best
            total -= nums[left] #@remove
            left += 1
    return best if best <= len(nums) else 0 #@end`,
    javascript: `
function shortestSum(nums, target) {
  let left = 0; //#@start
  let total = 0;
  let best = nums.length + 1;
  for (let right = 0; right < nums.length; right++) {
    total += nums[right]; //#@add
    while (total >= target) {
      best = Math.min(best, right - left + 1); //#@best
      total -= nums[left]; //#@remove
      left++;
    }
  }
  return best <= nums.length ? best : 0; //#@end
}`,
  },
  'pair-sum': {
    python: `
def pair_sum(nums, target):
    left, right = 0, len(nums) - 1 #@start
    while left < right:
        total = nums[left] + nums[right] #@look
        if total == target:
            return [left, right] #@found
        if total < target:
            left += 1 #@left
        else:
            right -= 1 #@right
    return [] #@end`,
    javascript: `
function pairSum(nums, target) {
  let left = 0; //#@start
  let right = nums.length - 1;
  while (left < right) {
    const total = nums[left] + nums[right]; //#@look
    if (total === target) return [left, right]; //#@found
    if (total < target) left++; //#@left
    else right--; //#@right
  }
  return []; //#@end
}`,
  },
  'most-water': {
    python: `
def most_water(heights):
    left, right = 0, len(heights) - 1 #@start
    best = 0
    while left < right:
        height = min(heights[left], heights[right])
        best = max(best, height * (right - left)) #@area
        if heights[left] < heights[right]:
            left += 1 #@left
        else:
            right -= 1 #@right
    return best #@end`,
    javascript: `
function mostWater(heights) {
  let left = 0; //#@start
  let right = heights.length - 1;
  let best = 0;
  while (left < right) {
    const height = Math.min(heights[left], heights[right]);
    best = Math.max(best, height * (right - left)); //#@area
    if (heights[left] < heights[right]) left++; //#@left
    else right--; //#@right
  }
  return best; //#@end
}`,
  },
  'remove-duplicates': {
    python: `
def remove_duplicates(nums):
    write = 0 #@start
    for read in range(len(nums)):
        if write > 0 and nums[read] == nums[write - 1]:
            continue #@skip
        nums[write] = nums[read] #@keep
        write += 1
    return write #@end`,
    javascript: `
function removeDuplicates(nums) {
  let write = 0; //#@start
  for (let read = 0; read < nums.length; read++) {
    if (write > 0 && nums[read] === nums[write - 1]) continue; //#@skip
    nums[write] = nums[read]; //#@keep
    write++;
  }
  return write; //#@end
}`,
  },
  'three-sum': {
    python: `
def three_sum(nums):
    nums.sort() #@start
    found = []
    for i in range(len(nums) - 2):
        if nums[i] > 0:
            break #@stop
        if i > 0 and nums[i] == nums[i - 1]:
            continue #@skip
        left, right = i + 1, len(nums) - 1 #@fix
        while left < right:
            total = nums[i] + nums[left] + nums[right] #@look
            if total < 0:
                left += 1
            elif total > 0:
                right -= 1
            else:
                found.append([nums[i], nums[left], nums[right]]) #@found
                left += 1
                right -= 1
                while left < right and nums[left] == nums[left - 1]:
                    left += 1 #@again
    return found #@end`,
    javascript: `
function threeSum(nums) {
  nums.sort((a, b) => a - b); //#@start
  const found = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) break; //#@stop
    if (i > 0 && nums[i] === nums[i - 1]) continue; //#@skip
    let left = i + 1; //#@fix
    let right = nums.length - 1;
    while (left < right) {
      const total = nums[i] + nums[left] + nums[right]; //#@look
      if (total < 0) left++;
      else if (total > 0) right--;
      else {
        found.push([nums[i], nums[left], nums[right]]); //#@found
        left++;
        right--;
        while (left < right && nums[left] === nums[left - 1]) left++; //#@again
      }
    }
  }
  return found; //#@end
}`,
  },
};
