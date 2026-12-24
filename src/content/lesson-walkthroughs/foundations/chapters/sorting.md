## Sorting algorithms compared

Here n is the number of items, and k is the size of the range the values fall in.

<table>
  <thead><tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Extra space</th><th>Stable</th></tr></thead>
  <tbody>
    <tr><td>Bubble sort</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>Yes</td></tr>
    <tr><td>Selection sort</td><td>O(n²)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>No</td></tr>
    <tr><td>Insertion sort</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>O(1)</td><td>Yes</td></tr>
    <tr><td>Merge sort</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n)</td><td>Yes</td></tr>
    <tr><td>Quick sort</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n²)</td><td>O(log n) on average</td><td>No</td></tr>
    <tr><td>Heap sort</td><td>O(n log n)</td><td>O(n log n)</td><td>O(n log n)</td><td>O(1)</td><td>No</td></tr>
    <tr><td>Counting sort</td><td>O(n + k)</td><td>O(n + k)</td><td>O(n + k)</td><td>O(n + k)</td><td>Yes</td></tr>
  </tbody>
</table>

A **stable** sort keeps equal items in the order they started in. Say you have a list of people in alphabetical order, and you sort it by age. With a stable sort, people of the same age are still in alphabetical order. With an unstable one, they might not be.

## Which sorting algorithms to know for interviews

1. **Your language's built-in sort.** Know how to sort by a custom rule, such as by end time or by last name. This is the one you'll use most.
2. **Merge sort and quick sort.** If you're asked to write a sort yourself, write one of these. Their two main steps, merging sorted lists and splitting around a pivot, also turn up in other problems.
3. **Counting sort.** Reach for it when the values fall in a small known range, such as ages or test scores.
4. **Heap sort.** The idea is enough. The [heap](/patterns/heaps-and-priority-queues) behind it matters more, because that's how you find the k largest items without sorting everything.
5. **Bubble, selection and insertion sort.** Be able to say how each one works and why it's O(n²).

The code for each sort here is in the format of [Sort an Array](https://leetcode.com/problems/sort-an-array/) (LeetCode 912), so you can paste it in and test it. That problem asks for O(n log n), so expect bubble, selection and insertion sort to be too slow there.

## Merge sort code

Cut the array in half, sort each half the same way, then merge the two sorted halves. An array of one item is already sorted, so that's where the cutting stops.

All the real work is in the merge. The smallest item left is always at the front of one of the two halves, so you only ever compare the two fronts.

<Steps title="Merging two sorted halves" frames={[
  { text: 'Both halves are already sorted. Compare the two fronts, 2 and 1.', rows: [{ label: 'left', cells: [2, 5, 9], on: [0] }, { label: 'right', cells: [1, 5, 7], on: [0] }, { label: 'merged', cells: ['', '', '', '', '', ''] }] },
  { text: '1 is smaller, so it goes first. The front of the right half is now 5. Compare 2 and 5.', rows: [{ label: 'left', cells: [2, 5, 9], on: [0] }, { label: 'right', cells: [1, 5, 7], on: [1], off: [0] }, { label: 'merged', cells: [1, '', '', '', '', ''], done: [0] }] },
  { text: '2 is smaller. Now both fronts are 5.', rows: [{ label: 'left', cells: [2, 5, 9], on: [1], off: [0] }, { label: 'right', cells: [1, 5, 7], on: [1], off: [0] }, { label: 'merged', cells: [1, 2, '', '', '', ''], done: [0, 1] }] },
  { text: 'On a tie, take the one from the left. It came first in the original array, and this is what makes merge sort stable.', rows: [{ label: 'left', cells: [2, 5, 9], on: [2], off: [0, 1] }, { label: 'right', cells: [1, 5, 7], on: [1], off: [0] }, { label: 'merged', cells: [1, 2, 5, '', '', ''], done: [0, 1, 2] }] },
  { text: '5 is smaller than 9, and then 7 is smaller than 9. Both come from the right half, which is now empty.', rows: [{ label: 'left', cells: [2, 5, 9], on: [2], off: [0, 1] }, { label: 'right', cells: [1, 5, 7], off: [0, 1, 2] }, { label: 'merged', cells: [1, 2, 5, 5, 7, ''], done: [0, 1, 2, 3, 4] }] },
  { text: 'One half is empty, so copy over whatever is left in the other. The merge is done after looking at each item once.', rows: [{ label: 'left', cells: [2, 5, 9], off: [0, 1, 2] }, { label: 'right', cells: [1, 5, 7], off: [0, 1, 2] }, { label: 'merged', cells: [1, 2, 5, 5, 7, 9], done: [0, 1, 2, 3, 4, 5] }] }
]} />

<CodeTabs name="merge-sort">

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        if len(nums) <= 1:
            return nums
        middle = len(nums) // 2
        left = self.sortArray(nums[:middle])
        right = self.sortArray(nums[middle:])
        return self.merge(left, right)

    def merge(self, left: List[int], right: List[int]) -> List[int]:
        merged = []
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i])
                i += 1
            else:
                merged.append(right[j])
                j += 1
        # One side is empty, so the rest of the other side goes on the end.
        return merged + left[i:] + right[j:]
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        if (nums.length <= 1) {
            return nums;
        }
        int middle = nums.length / 2;
        int[] left = sortArray(Arrays.copyOfRange(nums, 0, middle));
        int[] right = sortArray(Arrays.copyOfRange(nums, middle, nums.length));
        return merge(left, right);
    }

    private int[] merge(int[] left, int[] right) {
        int[] merged = new int[left.length + right.length];
        int i = 0;
        int j = 0;
        for (int next = 0; next < merged.length; next++) {
            boolean takeLeft = j == right.length || (i < left.length && left[i] <= right[j]);
            merged[next] = takeLeft ? left[i++] : right[j++];
        }
        return merged;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        if (nums.size() <= 1) {
            return nums;
        }
        auto middle = nums.begin() + nums.size() / 2;
        vector<int> left(nums.begin(), middle);
        vector<int> right(middle, nums.end());
        return merge(sortArray(left), sortArray(right));
    }

private:
    vector<int> merge(const vector<int>& left, const vector<int>& right) {
        vector<int> merged;
        size_t i = 0;
        size_t j = 0;
        while (i < left.size() && j < right.size()) {
            if (left[i] <= right[j]) {
                merged.push_back(left[i++]);
            } else {
                merged.push_back(right[j++]);
            }
        }
        // One side is empty, so the rest of the other side goes on the end.
        merged.insert(merged.end(), left.begin() + i, left.end());
        merged.insert(merged.end(), right.begin() + j, right.end());
        return merged;
    }
};
```

```javascript
function sortArray(nums) {
  if (nums.length <= 1) return nums;
  const middle = Math.floor(nums.length / 2);
  return merge(sortArray(nums.slice(0, middle)), sortArray(nums.slice(middle)));
}

function merge(left, right) {
  const merged = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) merged.push(left[i++]);
    else merged.push(right[j++]);
  }
  // One side is empty, so the rest of the other side goes on the end.
  return [...merged, ...left.slice(i), ...right.slice(j)];
}
```

</CodeTabs>

The array can be cut in half about log n times, and the merges at each level touch all n items. That's where O(n log n) comes from.

## Quick sort code

Pick one item, called the pivot. Move everything smaller to its left and everything larger to its right. The pivot is now in its final place, so do the same to each side.

This version keeps three groups as it goes: smaller, equal, and larger. Putting every copy of the pivot in the middle at once keeps it fast when the array has many repeats.

<Steps title="Splitting an array around the pivot 5" frames={[
  { text: 'The pivot is 5. left marks where the next smaller item goes, right marks where the next larger item goes, and current is the item we look at. It starts on 5, which equals the pivot, so current moves on.', rows: [{ cells: [5, 8, 2, 9, 1, 6], pointers: { left: 0, current: 0, right: 5 }, on: [0] }], values: { pivot: 5 } },
  { text: '8 is larger than the pivot. Swap it with the item at right, then move right back by one. Leave current where it is, because we have not looked at the 6 that just arrived.', rows: [{ cells: [5, 8, 2, 9, 1, 6], pointers: { left: 0, current: 1, right: 5 }, on: [1] }], values: { pivot: 5 } },
  { text: '6 is larger too. Swap it with the 1 at right and move right back again.', rows: [{ cells: [5, 6, 2, 9, 1, 8], pointers: { left: 0, current: 1, right: 4 }, on: [1], done: [5] }], values: { pivot: 5 } },
  { text: '1 is smaller than the pivot. Swap it with the item at left, then move both left and current forward.', rows: [{ cells: [5, 1, 2, 9, 6, 8], pointers: { left: 0, current: 1, right: 3 }, on: [1], done: [4, 5] }], values: { pivot: 5 } },
  { text: '2 is smaller as well. Swap it with the 5 at left and move both forward.', rows: [{ cells: [1, 5, 2, 9, 6, 8], pointers: { left: 1, current: 2, right: 3 }, on: [2], done: [0, 4, 5] }], values: { pivot: 5 } },
  { text: '9 is larger. It is already at right, so the swap changes nothing, and right moves back.', rows: [{ cells: [1, 2, 5, 9, 6, 8], pointers: { left: 2, current: 3, right: 3 }, on: [3], done: [0, 1, 4, 5] }], values: { pivot: 5 } },
  { text: 'current has passed right, so every item has been placed. 5 is where it belongs. Now sort 1, 2 on its left and 9, 6, 8 on its right the same way.', rows: [{ cells: [1, 2, 5, 9, 6, 8], on: [2], done: [0, 1, 3, 4, 5] }], values: { pivot: 5 } }
]} />

<CodeTabs name="quick-sort">

```python
import random

class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def quick_sort(low, high):
            if low >= high:
                return
            pivot = nums[random.randint(low, high)]
            left, current, right = low, low, high
            while current <= right:
                if nums[current] < pivot:
                    nums[left], nums[current] = nums[current], nums[left]
                    left += 1
                    current += 1
                elif nums[current] > pivot:
                    nums[right], nums[current] = nums[current], nums[right]
                    right -= 1
                else:
                    current += 1
            quick_sort(low, left - 1)
            quick_sort(right + 1, high)

        quick_sort(0, len(nums) - 1)
        return nums
```

```java
class Solution {
    private final Random random = new Random();

    public int[] sortArray(int[] nums) {
        quickSort(nums, 0, nums.length - 1);
        return nums;
    }

    private void quickSort(int[] nums, int low, int high) {
        if (low >= high) {
            return;
        }
        int pivot = nums[low + random.nextInt(high - low + 1)];
        int left = low;
        int current = low;
        int right = high;
        while (current <= right) {
            if (nums[current] < pivot) {
                swap(nums, left++, current++);
            } else if (nums[current] > pivot) {
                swap(nums, right--, current);
            } else {
                current++;
            }
        }
        quickSort(nums, low, left - 1);
        quickSort(nums, right + 1, high);
    }

    private void swap(int[] nums, int a, int b) {
        int saved = nums[a];
        nums[a] = nums[b];
        nums[b] = saved;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        quickSort(nums, 0, (int)nums.size() - 1);
        return nums;
    }

private:
    void quickSort(vector<int>& nums, int low, int high) {
        if (low >= high) {
            return;
        }
        int pivot = nums[low + rand() % (high - low + 1)];
        int left = low;
        int current = low;
        int right = high;
        while (current <= right) {
            if (nums[current] < pivot) {
                swap(nums[left++], nums[current++]);
            } else if (nums[current] > pivot) {
                swap(nums[right--], nums[current]);
            } else {
                current++;
            }
        }
        quickSort(nums, low, left - 1);
        quickSort(nums, right + 1, high);
    }
};
```

```javascript
function sortArray(nums) {
  const swap = (a, b) => {
    [nums[a], nums[b]] = [nums[b], nums[a]];
  };

  function quickSort(low, high) {
    if (low >= high) return;
    const pivot = nums[low + Math.floor(Math.random() * (high - low + 1))];
    let left = low;
    let current = low;
    let right = high;
    while (current <= right) {
      if (nums[current] < pivot) swap(left++, current++);
      else if (nums[current] > pivot) swap(right--, current);
      else current++;
    }
    quickSort(low, left - 1);
    quickSort(right + 1, high);
  }

  quickSort(0, nums.length - 1);
  return nums;
}
```

</CodeTabs>

The pivot is random for a reason. If you always take the first item and the array is already sorted, every split puts nothing on one side and everything else on the other. That's the O(n²) worst case. A random pivot makes it very unlikely.

## Insertion sort code

Think of sorting a hand of cards. The cards on the left are in order. Take the next one, slide the larger cards over to make a gap, and drop it in.

<Steps title="Insertion sort on 5, 2, 8, 1" frames={[
  { text: 'One card is always in order, so the sorted part starts as just the 5.', rows: [{ cells: [5, 2, 8, 1], done: [0] }] },
  { text: 'Take the 2. The 5 is larger, so it slides right, and 2 goes in front of it.', rows: [{ cells: [2, 5, 8, 1], on: [0], done: [1] }] },
  { text: 'Take the 8. The 5 before it is smaller, so nothing moves. That took one comparison.', rows: [{ cells: [2, 5, 8, 1], on: [2], done: [0, 1] }] },
  { text: 'Take the 1. The 8, the 5 and the 2 are all larger, so all three slide right, and 1 goes at the front. The array is sorted.', rows: [{ cells: [1, 2, 5, 8], on: [0], done: [1, 2, 3] }] }
]} />

<CodeTabs name="insertion-sort">

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        for i in range(1, len(nums)):
            card = nums[i]
            gap = i
            while gap > 0 and nums[gap - 1] > card:
                nums[gap] = nums[gap - 1]
                gap -= 1
            nums[gap] = card
        return nums
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            int card = nums[i];
            int gap = i;
            while (gap > 0 && nums[gap - 1] > card) {
                nums[gap] = nums[gap - 1];
                gap--;
            }
            nums[gap] = card;
        }
        return nums;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (int i = 1; i < (int)nums.size(); i++) {
            int card = nums[i];
            int gap = i;
            while (gap > 0 && nums[gap - 1] > card) {
                nums[gap] = nums[gap - 1];
                gap--;
            }
            nums[gap] = card;
        }
        return nums;
    }
};
```

```javascript
function sortArray(nums) {
  for (let i = 1; i < nums.length; i++) {
    const card = nums[i];
    let gap = i;
    while (gap > 0 && nums[gap - 1] > card) {
      nums[gap] = nums[gap - 1];
      gap--;
    }
    nums[gap] = card;
  }
  return nums;
}
```

</CodeTabs>

It's O(n²) on a shuffled array, but O(n) on one that's already in order, and it's quick on short ones. That's why library sorts often use it for small pieces. C#'s `Array.Sort`, for example, switches to insertion sort for pieces of 16 items or fewer.

## Heap sort code

Turn the array into a max heap, which is a tree stored in an array where every parent is at least as large as its children. The largest item is now at the front. Swap it to the end, fix the heap, and repeat with one item fewer.

<CodeTabs name="heap-sort">

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def sink(parent, size):
            while True:
                largest = parent
                for child in (2 * parent + 1, 2 * parent + 2):
                    if child < size and nums[child] > nums[largest]:
                        largest = child
                if largest == parent:
                    return
                nums[parent], nums[largest] = nums[largest], nums[parent]
                parent = largest

        for parent in range(len(nums) // 2 - 1, -1, -1):
            sink(parent, len(nums))
        for end in range(len(nums) - 1, 0, -1):
            nums[0], nums[end] = nums[end], nums[0]
            sink(0, end)
        return nums
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        for (int parent = nums.length / 2 - 1; parent >= 0; parent--) {
            sink(nums, parent, nums.length);
        }
        for (int end = nums.length - 1; end > 0; end--) {
            swap(nums, 0, end);
            sink(nums, 0, end);
        }
        return nums;
    }

    private void sink(int[] nums, int parent, int size) {
        while (true) {
            int largest = parent;
            for (int child = 2 * parent + 1; child <= 2 * parent + 2; child++) {
                if (child < size && nums[child] > nums[largest]) {
                    largest = child;
                }
            }
            if (largest == parent) {
                return;
            }
            swap(nums, parent, largest);
            parent = largest;
        }
    }

    private void swap(int[] nums, int a, int b) {
        int saved = nums[a];
        nums[a] = nums[b];
        nums[b] = saved;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        int size = nums.size();
        for (int parent = size / 2 - 1; parent >= 0; parent--) {
            sink(nums, parent, size);
        }
        for (int end = size - 1; end > 0; end--) {
            swap(nums[0], nums[end]);
            sink(nums, 0, end);
        }
        return nums;
    }

private:
    void sink(vector<int>& nums, int parent, int size) {
        while (true) {
            int largest = parent;
            for (int child = 2 * parent + 1; child <= 2 * parent + 2; child++) {
                if (child < size && nums[child] > nums[largest]) {
                    largest = child;
                }
            }
            if (largest == parent) {
                return;
            }
            swap(nums[parent], nums[largest]);
            parent = largest;
        }
    }
};
```

```javascript
function sortArray(nums) {
  const swap = (a, b) => {
    [nums[a], nums[b]] = [nums[b], nums[a]];
  };

  function sink(parent, size) {
    while (true) {
      let largest = parent;
      for (const child of [2 * parent + 1, 2 * parent + 2]) {
        if (child < size && nums[child] > nums[largest]) largest = child;
      }
      if (largest === parent) return;
      swap(parent, largest);
      parent = largest;
    }
  }

  for (let parent = Math.floor(nums.length / 2) - 1; parent >= 0; parent--) {
    sink(parent, nums.length);
  }
  for (let end = nums.length - 1; end > 0; end--) {
    swap(0, end);
    sink(0, end);
  }
  return nums;
}
```

</CodeTabs>

## Bubble sort and selection sort code

Bubble sort swaps neighbors that are out of order. After each pass the largest item left has reached the end. If a pass makes no swaps, the array is sorted and you can stop, which is how it gets its O(n) best case.

<CodeTabs name="bubble-sort">

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        for end in range(len(nums) - 1, 0, -1):
            swapped = False
            for i in range(end):
                if nums[i] > nums[i + 1]:
                    nums[i], nums[i + 1] = nums[i + 1], nums[i]
                    swapped = True
            if not swapped:
                break
        return nums
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        for (int end = nums.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int i = 0; i < end; i++) {
                if (nums[i] > nums[i + 1]) {
                    int saved = nums[i];
                    nums[i] = nums[i + 1];
                    nums[i + 1] = saved;
                    swapped = true;
                }
            }
            if (!swapped) {
                break;
            }
        }
        return nums;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (int end = (int)nums.size() - 1; end > 0; end--) {
            bool swapped = false;
            for (int i = 0; i < end; i++) {
                if (nums[i] > nums[i + 1]) {
                    swap(nums[i], nums[i + 1]);
                    swapped = true;
                }
            }
            if (!swapped) {
                break;
            }
        }
        return nums;
    }
};
```

```javascript
function sortArray(nums) {
  for (let end = nums.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (nums[i] > nums[i + 1]) {
        [nums[i], nums[i + 1]] = [nums[i + 1], nums[i]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return nums;
}
```

</CodeTabs>

Selection sort finds the smallest item left and swaps it to the front. It always looks at everything, so a sorted array takes just as long as a shuffled one.

<CodeTabs name="selection-sort">

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        for start in range(len(nums)):
            smallest = start
            for i in range(start + 1, len(nums)):
                if nums[i] < nums[smallest]:
                    smallest = i
            nums[start], nums[smallest] = nums[smallest], nums[start]
        return nums
```

```java
class Solution {
    public int[] sortArray(int[] nums) {
        for (int start = 0; start < nums.length; start++) {
            int smallest = start;
            for (int i = start + 1; i < nums.length; i++) {
                if (nums[i] < nums[smallest]) {
                    smallest = i;
                }
            }
            int saved = nums[start];
            nums[start] = nums[smallest];
            nums[smallest] = saved;
        }
        return nums;
    }
}
```

```cpp
class Solution {
public:
    vector<int> sortArray(vector<int>& nums) {
        for (size_t start = 0; start < nums.size(); start++) {
            size_t smallest = start;
            for (size_t i = start + 1; i < nums.size(); i++) {
                if (nums[i] < nums[smallest]) {
                    smallest = i;
                }
            }
            swap(nums[start], nums[smallest]);
        }
        return nums;
    }
};
```

```javascript
function sortArray(nums) {
  for (let start = 0; start < nums.length; start++) {
    let smallest = start;
    for (let i = start + 1; i < nums.length; i++) {
      if (nums[i] < nums[smallest]) smallest = i;
    }
    [nums[start], nums[smallest]] = [nums[smallest], nums[start]];
  }
  return nums;
}
```

</CodeTabs>

You can watch both of these next to insertion sort on your own numbers in the [sorting visualizer](/tools/sorting-visualizer). Counting sort has [its own page](/course/age-sort/walkthrough), with the problem it's made for.

## Which sort does your language use?

All of these take O(n log n) time on average. What changes is whether equal items keep their order.

<table>
  <thead><tr><th>Language</th><th>Call</th><th>What it uses</th><th>Stable</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>`sorted(nums)`, `nums.sort()`</td><td>Timsort, a merge sort that takes advantage of runs already in order</td><td>Yes</td></tr>
    <tr><td>Java, primitives</td><td>`Arrays.sort(int[])`</td><td>Quick sort with two pivots</td><td>Doesn't matter, equal numbers look the same</td></tr>
    <tr><td>Java, objects</td><td>`list.sort(comparator)`</td><td>Merge sort (Timsort)</td><td>Yes</td></tr>
    <tr><td>JavaScript, TypeScript</td><td>`nums.sort((a, b) => a - b)`</td><td>Up to the engine</td><td>Yes, since ES2019</td></tr>
    <tr><td>C++</td><td>`sort(begin, end)`</td><td>Up to the library, usually quick sort with a heap sort fallback</td><td>No, use `stable_sort`</td></tr>
    <tr><td>C#</td><td>`Array.Sort(nums)`</td><td>Quick sort with a heap sort fallback</td><td>No, use `OrderBy`</td></tr>
    <tr><td>Go</td><td>`slices.Sort(nums)`</td><td>A quick sort variant</td><td>No, use `slices.SortStableFunc`</td></tr>
    <tr><td>Kotlin</td><td>`nums.sorted()`</td><td>Java's sort for objects, on the JVM</td><td>Yes</td></tr>
    <tr><td>Swift</td><td>`nums.sorted()`</td><td>Timsort</td><td>Yes</td></tr>
    <tr><td>Rust</td><td>`nums.sort()`</td><td>A mix of merge sort and quick sort</td><td>Yes, `sort_unstable` isn't</td></tr>
  </tbody>
</table>

## Common mistakes

- **Leaving the sort out of your complexity.** Sorting and then looping once is O(n log n), not O(n).
- **Sorting when you don't need to.** The largest item takes one O(n) pass. The k largest take O(n log k) with a heap.
- **Losing the original positions.** If the answer needs indexes, sort pairs of value and index.
- **Changing the caller's array.** Many sorts work in place. Copy the array first if anyone still needs the old order.
- **Using the result of `nums.sort()` in Python.** It sorts the list and returns `None`. Use `sorted(nums)` when you want a new list back.
- **Subtracting in a comparator.** In Java, `a - b` overflows when the numbers are far apart, and the order comes out wrong. Use `Integer.compare(a, b)`.
- **Writing `<=` in a C++ comparator.** It must return false for equal items. With `<=` the behavior is undefined, and `sort` can crash.

## Questions people ask

### What is the fastest sorting algorithm?

There isn't one for every input. On general data, merge sort, quick sort and heap sort are all O(n log n), and a well-written quick sort is often the fastest of the three because it works in place on items that sit close together in memory. On short or nearly sorted data, insertion sort wins. On a small range of whole numbers, counting sort wins.

### What's the difference between merge sort and quick sort?

Merge sort splits down the middle and does its work when it puts the halves back together. Quick sort does its work first, by splitting around a pivot, and has nothing to put back together. Merge sort is always O(n log n) and stable, but needs O(n) extra space. Quick sort needs less space, but it's O(n²) if the pivots are bad.

### Can you sort faster than O(n log n)?

Not by comparing items with each other. Any sort that works that way needs about n log n comparisons in the worst case. Counting sort and radix sort get around it by using the values themselves as positions, which only works when the values are whole numbers or can be turned into them.

### What's the difference between counting sort, bucket sort and radix sort?

Counting sort counts how many times each value appears, then writes them out in order. Bucket sort puts a range of values in each bucket and then sorts inside each bucket. Radix sort runs a stable sort such as counting sort once per digit, so it can handle larger numbers without a huge array of counts.

### What is the space complexity of a built-in sort?

It depends on the language. Python's sort can use O(n) extra space. C++'s `sort` typically uses O(log n) for its recursion. In an interview, say which one you're using and that a built-in sort is not always O(1) space.

## What to practice next

1. [Merge Intervals](/course/interview-scheduler/walkthrough) gets easy once the input is sorted by start time.
2. [Counting Sort](/course/age-sort/walkthrough) sorts ages in O(n).
3. [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) is the merge step on its own, with linked lists.
4. [Binary search](/course/searching-and-binary-search) is what sorted data makes possible.
