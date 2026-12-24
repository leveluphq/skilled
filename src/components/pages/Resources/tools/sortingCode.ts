import { SortMethod } from 'utils/shared/sortingSteps';

/** The code beside each sort. `#@name` ties a line to the steps in sortingSteps.ts. */
export const sortingCode: Record<SortMethod, Record<string, string>> = {
  bubble: {
    python: `
def bubble_sort(nums): #@start
    for end in range(len(nums) - 1, 0, -1): #@pass
        swapped = False
        for i in range(end):
            if nums[i] > nums[i + 1]: #@compare
                nums[i], nums[i + 1] = nums[i + 1], nums[i] #@swap
                swapped = True
        if not swapped:
            break #@stop
    return nums #@end`,
    javascript: `
function bubbleSort(nums) { //#@start
  for (let end = nums.length - 1; end > 0; end--) { //#@pass
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (nums[i] > nums[i + 1]) { //#@compare
        [nums[i], nums[i + 1]] = [nums[i + 1], nums[i]]; //#@swap
        swapped = true;
      }
    }
    if (!swapped) break; //#@stop
  }
  return nums; //#@end
}`,
  },
  selection: {
    python: `
def selection_sort(nums): #@start
    for start in range(len(nums) - 1):
        smallest = start #@first
        for i in range(start + 1, len(nums)):
            if nums[i] < nums[smallest]: #@compare
                smallest = i
        nums[start], nums[smallest] = nums[smallest], nums[start] #@swap
    return nums #@end`,
    javascript: `
function selectionSort(nums) { //#@start
  for (let start = 0; start < nums.length - 1; start++) {
    let smallest = start; //#@first
    for (let i = start + 1; i < nums.length; i++) {
      if (nums[i] < nums[smallest]) smallest = i; //#@compare
    }
    [nums[start], nums[smallest]] = [nums[smallest], nums[start]]; //#@swap
  }
  return nums; //#@end
}`,
  },
  insertion: {
    python: `
def insertion_sort(nums): #@start
    for i in range(1, len(nums)):
        value = nums[i] #@take
        gap = i
        while gap > 0 and nums[gap - 1] > value: #@compare
            nums[gap] = nums[gap - 1] #@shift
            gap -= 1
        nums[gap] = value #@insert
    return nums #@end`,
    javascript: `
function insertionSort(nums) { //#@start
  for (let i = 1; i < nums.length; i++) {
    const value = nums[i]; //#@take
    let gap = i;
    while (gap > 0 && nums[gap - 1] > value) { //#@compare
      nums[gap] = nums[gap - 1]; //#@shift
      gap--;
    }
    nums[gap] = value; //#@insert
  }
  return nums; //#@end
}`,
  },
  merge: {
    python: `
def merge_sort(nums, left=0, right=None): #@start
    if right is None:
        right = len(nums) - 1
    if left >= right:
        return nums #@end
    middle = (left + right) // 2 #@split
    merge_sort(nums, left, middle)
    merge_sort(nums, middle + 1, right)

    a = nums[left:middle + 1] #@merge
    b = nums[middle + 1:right + 1]
    i = j = 0
    for at in range(left, right + 1):
        if j == len(b): #@rest
            take_left = True
        else:
            take_left = i < len(a) and a[i] <= b[j] #@compare
        if take_left:
            nums[at] = a[i]
            i += 1
        else:
            nums[at] = b[j]
            j += 1
    return nums`,
    javascript: `
function mergeSort(nums, left = 0, right = nums.length - 1) { //#@start
  if (left >= right) return nums; //#@end
  const middle = Math.floor((left + right) / 2); //#@split
  mergeSort(nums, left, middle);
  mergeSort(nums, middle + 1, right);

  const a = nums.slice(left, middle + 1); //#@merge
  const b = nums.slice(middle + 1, right + 1);
  let i = 0;
  let j = 0;
  for (let at = left; at <= right; at++) {
    if (j === b.length) nums[at] = a[i++]; //#@rest
    else if (i < a.length && a[i] <= b[j]) nums[at] = a[i++]; //#@compare
    else nums[at] = b[j++];
  }
  return nums;
}`,
  },
  quick: {
    python: `
def quicksort(nums, left=0, right=None): #@start
    if right is None:
        right = len(nums) - 1
    if left >= right:
        return nums #@single
    middle = (left + right) // 2
    nums[middle], nums[right] = nums[right], nums[middle]
    pivot = nums[right] #@pivot
    edge = left
    for i in range(left, right):
        if nums[i] < pivot: #@compare
            nums[i], nums[edge] = nums[edge], nums[i] #@swap
            edge += 1
    nums[edge], nums[right] = nums[right], nums[edge] #@place
    quicksort(nums, left, edge - 1)
    quicksort(nums, edge + 1, right)
    return nums #@end`,
    javascript: `
function quicksort(nums, left = 0, right = nums.length - 1) { //#@start
  if (left >= right) return nums; //#@single
  const middle = Math.floor((left + right) / 2);
  [nums[middle], nums[right]] = [nums[right], nums[middle]];
  const pivot = nums[right]; //#@pivot
  let edge = left;
  for (let i = left; i < right; i++) {
    if (nums[i] < pivot) { //#@compare
      [nums[i], nums[edge]] = [nums[edge], nums[i]]; //#@swap
      edge++;
    }
  }
  [nums[edge], nums[right]] = [nums[right], nums[edge]]; //#@place
  quicksort(nums, left, edge - 1);
  quicksort(nums, edge + 1, right);
  return nums; //#@end
}`,
  },
  heap: {
    python: `
def heap_sort(nums): #@start
    def sift_down(parent, end):
        while 2 * parent + 1 < end:
            child = 2 * parent + 1
            if child + 1 < end and nums[child + 1] > nums[child]:
                child += 1
            if nums[parent] >= nums[child]: #@compare
                return
            nums[parent], nums[child] = nums[child], nums[parent] #@sink
            parent = child

    for parent in range(len(nums) // 2 - 1, -1, -1):
        sift_down(parent, len(nums)) #@build
    for end in range(len(nums) - 1, 0, -1):
        nums[0], nums[end] = nums[end], nums[0] #@take
        sift_down(0, end)
    return nums #@end`,
    javascript: `
function heapSort(nums) { //#@start
  const siftDown = (parent, end) => {
    while (2 * parent + 1 < end) {
      let child = 2 * parent + 1;
      if (child + 1 < end && nums[child + 1] > nums[child]) child++;
      if (nums[parent] >= nums[child]) return; //#@compare
      [nums[parent], nums[child]] = [nums[child], nums[parent]]; //#@sink
      parent = child;
    }
  };

  for (let parent = Math.floor(nums.length / 2) - 1; parent >= 0; parent--) {
    siftDown(parent, nums.length); //#@build
  }
  for (let end = nums.length - 1; end > 0; end--) {
    [nums[0], nums[end]] = [nums[end], nums[0]]; //#@take
    siftDown(0, end);
  }
  return nums; //#@end
}`,
  },
  counting: {
    python: `
def counting_sort(nums): #@start
    counts = [0] * (max(nums, default=0) + 1)
    for value in nums:
        counts[value] += 1 #@count
    at = 0
    for value, count in enumerate(counts):
        for _ in range(count):
            nums[at] = value #@write
            at += 1
    return nums #@end`,
    javascript: `
function countingSort(nums) { //#@start
  const counts = Array(Math.max(0, ...nums) + 1).fill(0);
  for (const value of nums) {
    counts[value]++; //#@count
  }
  let at = 0;
  counts.forEach((count, value) => {
    for (let i = 0; i < count; i++) {
      nums[at++] = value; //#@write
    }
  });
  return nums; //#@end
}`,
  },
};
