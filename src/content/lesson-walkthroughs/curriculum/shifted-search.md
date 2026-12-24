You are given a sorted array of unique integers that has been rotated: some number of values were moved from the front to the back, in order. Find a target in it and return its index, or -1 if it isn't there. The search has to take O(log n) time.

Rotating `[0, 1, 2, 4, 5, 6, 7]` can give you `[4, 5, 6, 7, 0, 1, 2]`. In that array, the target 0 is at index 4, and the target 3 gives -1. The course's version is the same problem, and it also tests an empty array, which gives -1.

## LeetCode 33 solution

One binary search in LeetCode's format, ready to paste in.

<CodeTabs name="one-pass">

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        start, end = 0, len(nums) - 1
        while start <= end:
            mid = (start + end) // 2
            if nums[mid] == target:
                return mid
            if nums[start] <= nums[mid]:  # The left half is in order
                if nums[start] <= target < nums[mid]:
                    end = mid - 1
                else:
                    start = mid + 1
            else:  # The right half is in order
                if nums[mid] < target <= nums[end]:
                    start = mid + 1
                else:
                    end = mid - 1
        return -1
```

```java
class Solution {
    public int search(int[] nums, int target) {
        int start = 0;
        int end = nums.length - 1;
        while (start <= end) {
            int mid = start + (end - start) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[start] <= nums[mid]) { // The left half is in order
                if (nums[start] <= target && target < nums[mid]) {
                    end = mid - 1;
                } else {
                    start = mid + 1;
                }
            } else { // The right half is in order
                if (nums[mid] < target && target <= nums[end]) {
                    start = mid + 1;
                } else {
                    end = mid - 1;
                }
            }
        }
        return -1;
    }
}
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int start = 0;
        int end = (int)nums.size() - 1;
        while (start <= end) {
            int mid = start + (end - start) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[start] <= nums[mid]) { // The left half is in order
                if (nums[start] <= target && target < nums[mid]) {
                    end = mid - 1;
                } else {
                    start = mid + 1;
                }
            } else { // The right half is in order
                if (nums[mid] < target && target <= nums[end]) {
                    start = mid + 1;
                } else {
                    end = mid - 1;
                }
            }
        }
        return -1;
    }
};
```

```javascript
function search(nums, target) {
  let start = 0;
  let end = nums.length - 1;
  while (start <= end) {
    const mid = Math.floor((start + end) / 2);
    if (nums[mid] === target) return mid;
    if (nums[start] <= nums[mid]) {
      // The left half is in order
      if (nums[start] <= target && target < nums[mid]) end = mid - 1;
      else start = mid + 1;
    } else {
      // The right half is in order
      if (nums[mid] < target && target <= nums[end]) start = mid + 1;
      else end = mid - 1;
    }
  }
  return -1;
}
```

</CodeTabs>

## How to solve Search in Rotated Sorted Array

You could check every value from left to right. That always works and takes O(n) time, but it ignores the fact that the array is almost sorted.

In a normal sorted array you would use binary search. Look at the middle value, compare it with the target, and you know which way to go.

<Picture src="/images/binary-search-shifted-search.png" alt="Binary search for 6 in the sorted array 0 to 9. The middle value is 4, so the search moves right. The next middle value is 7, so it moves left." width={2274} height={1402} caption="Ordinary binary search. One comparison is enough to pick a side." />

In a rotated array, that one comparison isn't enough. Take `[3, 4, 5, 6, 7, 8, 9, 0, 1, 2]` with the target 1. The middle value is 7, and 1 is smaller, but the 1 is on the right.

So look at the array the way binary search sees it, with a start, a middle, and an end. The rotation is the one place where a big value is followed by a small one, shown in red here. It can only be on one side of the middle.

<Picture src="/images/rotation-point-comparison-shifted-search.png" alt="Two rotated arrays. In 3 4 5 6 7 8 9 0 1 2 the drop from 9 to 0 is to the right of the middle value 7. In 7 8 9 0 1 2 3 4 5 6 the drop is to the left of the middle value 1." width={2274} height={1102} />

That means **at least one half is always in normal sorted order**. You can find it with one comparison:

- If the start value is less than or equal to the middle value, the left half is in order.
- Otherwise the rotation is in the left half, so the right half is in order.

The sorted half is the useful one. Its first and last values tell you exactly what range it covers, so you can check whether the target belongs there. If it does, search that half. If it doesn't, the target can only be in the other half.

Here is the case where the left half is in order. The target 6 is between 3 and 7, so go left. The target 1 isn't, so go right.

<Picture src="/images/left-correct-shifted-search.png" alt="The array 3 4 5 6 7 8 9 0 1 2 with its left half, 3 to 7, in order. For target 6 the search goes left because 6 is between 3 and 7. For target 1 it goes right." width={2274} height={1400} />

When the right half is in order, it works the same way in the other direction.

<Picture src="/images/right-correct-shifted-search.png" alt="The array 7 8 9 0 1 2 3 4 5 6 with its right half, 1 to 6, in order. For target 4 the search goes right because 4 is between 1 and 6. For target 0 it goes left." width={2274} height={1404} />

You never need to know where the rotation is. You only ask which half is in order and whether the target is inside it.

<Steps title="Searching for 1 in a rotated array" frames={[
  { text: 'Start with the whole array. The middle is index 4, which holds 7. That is not the target.', rows: [{ cells: [3,4,5,6,7,8,9,0,1,2], indexes: true, pointers: { start: 0, mid: 4, end: 9 }, on: [4] }], values: { target: 1 } },
  { text: 'The start value 3 is less than 7, so the left half is in order and covers 3 to 7. The target 1 is outside that range, so it must be on the right. Move start to index 5.', rows: [{ cells: [3,4,5,6,7,8,9,0,1,2], indexes: true, pointers: { start: 5, end: 9 }, off: [0,1,2,3,4] }], values: { target: 1 } },
  { text: 'The middle of index 5 and index 9 is index 7, which holds 0. That is not the target.', rows: [{ cells: [3,4,5,6,7,8,9,0,1,2], indexes: true, pointers: { start: 5, mid: 7, end: 9 }, on: [7], off: [0,1,2,3,4] }], values: { target: 1 } },
  { text: 'The start value 8 is greater than 0, so the rotation is on the left and the right half is in order. It covers 0 to 2. The target 1 is inside, so move start to index 8.', rows: [{ cells: [3,4,5,6,7,8,9,0,1,2], indexes: true, pointers: { start: 8, end: 9 }, off: [0,1,2,3,4,5,6,7] }], values: { target: 1 } },
  { text: 'The middle of index 8 and index 9 rounds down to index 8, which holds 1. That is the target, so return 8.', rows: [{ cells: [3,4,5,6,7,8,9,0,1,2], indexes: true, pointers: { start: 8, mid: 8, end: 9 }, done: [8], off: [0,1,2,3,4,5,6,7] }], values: { target: 1 } }
]} />

If the target is missing, the range keeps shrinking until `start` passes `end`. Then nothing is left to check, and the answer is -1.

This animation searches for 0 in an array rotated to a different spot.

<Picture src="/images/shifted-search.gif" alt="Animation of a search for 0 in 7 8 9 0 1 2 3 4 5 6. The right half from 1 to 6 is in order and doesn't hold 0, so it is ruled out. The search then narrows from 7 8 9 0 to 9 0 and finds 0 at index 3." width={1200} height={485} />

## Find the rotation first, then search

Some people find it easier to split the problem in two. First find the index of the smallest value, which is where the sorted order starts over. That cuts the array into two sorted pieces. Then run an ordinary binary search on the piece that can hold the target.

To find the smallest value, compare the middle with the end. If the middle is larger, the drop is somewhere to the right of it. If not, the smallest value is the middle or something before it. This first loop on its own finds the answer to LeetCode 153, Find Minimum in Rotated Sorted Array.

<CodeTabs name="two-pass">

```python
class Solution:
    def search(self, nums: List[int], target: int) -> int:
        low, high = 0, len(nums) - 1
        while low < high:
            mid = (low + high) // 2
            if nums[mid] > nums[high]:
                low = mid + 1
            else:
                high = mid
        smallest = low

        if target <= nums[-1]:
            low, high = smallest, len(nums) - 1
        else:
            low, high = 0, smallest - 1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return -1
```

```java
class Solution {
    public int search(int[] nums, int target) {
        int last = nums.length - 1;
        int smallest = findSmallest(nums);
        if (target <= nums[last]) {
            return binarySearch(nums, target, smallest, last);
        }
        return binarySearch(nums, target, 0, smallest - 1);
    }

    private int findSmallest(int[] nums) {
        int low = 0;
        int high = nums.length - 1;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] > nums[high]) {
                low = mid + 1;
            } else {
                high = mid;
            }
        }
        return low;
    }

    private int binarySearch(int[] nums, int target, int low, int high) {
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
}
```

```cpp
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int last = (int)nums.size() - 1;
        int smallest = findSmallest(nums);
        if (target <= nums[last]) {
            return binarySearch(nums, target, smallest, last);
        }
        return binarySearch(nums, target, 0, smallest - 1);
    }

private:
    int findSmallest(vector<int>& nums) {
        int low = 0;
        int high = (int)nums.size() - 1;
        while (low < high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] > nums[high]) {
                low = mid + 1;
            } else {
                high = mid;
            }
        }
        return low;
    }

    int binarySearch(vector<int>& nums, int target, int low, int high) {
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (nums[mid] == target) {
                return mid;
            }
            if (nums[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
};
```

```javascript
function search(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] > nums[high]) low = mid + 1;
    else high = mid;
  }
  const smallest = low;

  if (target <= nums[nums.length - 1]) {
    low = smallest;
    high = nums.length - 1;
  } else {
    low = 0;
    high = smallest - 1;
  }
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}
```

</CodeTabs>

The last value tells you which piece to search. Everything from the smallest value to the end is at most the last value, and everything before that is larger. This code reads the last value without checking for an empty array, because LeetCode always gives you at least one number.

## Search in Rotated Sorted Array II (duplicates)

LeetCode 81 is the same search on an array that can hold the same value more than once. It asks for true or false instead of an index.

Duplicates can hide which half is in order. In `[1, 0, 1, 1, 1]`, the start, middle and end are all 1, and nothing tells you that the 0 is on the left. When that happens, you only know that neither end is the target, because they match the middle and you already checked it. So drop one value from each end and try again.

<CodeTabs name="duplicates">

```python
class Solution:
    def search(self, nums: List[int], target: int) -> bool:
        start, end = 0, len(nums) - 1
        while start <= end:
            mid = (start + end) // 2
            if nums[mid] == target:
                return True
            if nums[start] == nums[mid] == nums[end]:
                start += 1
                end -= 1
            elif nums[start] <= nums[mid]:
                if nums[start] <= target < nums[mid]:
                    end = mid - 1
                else:
                    start = mid + 1
            else:
                if nums[mid] < target <= nums[end]:
                    start = mid + 1
                else:
                    end = mid - 1
        return False
```

```java
class Solution {
    public boolean search(int[] nums, int target) {
        int start = 0;
        int end = nums.length - 1;
        while (start <= end) {
            int mid = start + (end - start) / 2;
            if (nums[mid] == target) {
                return true;
            }
            if (nums[start] == nums[mid] && nums[mid] == nums[end]) {
                start++;
                end--;
            } else if (nums[start] <= nums[mid]) {
                if (nums[start] <= target && target < nums[mid]) {
                    end = mid - 1;
                } else {
                    start = mid + 1;
                }
            } else {
                if (nums[mid] < target && target <= nums[end]) {
                    start = mid + 1;
                } else {
                    end = mid - 1;
                }
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool search(vector<int>& nums, int target) {
        int start = 0;
        int end = (int)nums.size() - 1;
        while (start <= end) {
            int mid = start + (end - start) / 2;
            if (nums[mid] == target) {
                return true;
            }
            if (nums[start] == nums[mid] && nums[mid] == nums[end]) {
                start++;
                end--;
            } else if (nums[start] <= nums[mid]) {
                if (nums[start] <= target && target < nums[mid]) {
                    end = mid - 1;
                } else {
                    start = mid + 1;
                }
            } else {
                if (nums[mid] < target && target <= nums[end]) {
                    start = mid + 1;
                } else {
                    end = mid - 1;
                }
            }
        }
        return false;
    }
};
```

```javascript
function search(nums, target) {
  let start = 0;
  let end = nums.length - 1;
  while (start <= end) {
    const mid = Math.floor((start + end) / 2);
    if (nums[mid] === target) return true;
    if (nums[start] === nums[mid] && nums[mid] === nums[end]) {
      start++;
      end--;
    } else if (nums[start] <= nums[mid]) {
      if (nums[start] <= target && target < nums[mid]) end = mid - 1;
      else start = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[end]) start = mid + 1;
      else end = mid - 1;
    }
  }
  return false;
}
```

</CodeTabs>

This is usually still fast. In the worst case, such as looking for 0 in an array of all 1s, you remove two values at a time, so it takes O(n) time. No approach can avoid that, because a 0 could be in any spot you haven't checked.

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>One binary search</td><td>O(log n)</td><td>O(1)</td><td>You want the standard interview answer</td></tr>
    <tr><td>Find the smallest value, then search</td><td>O(log n)</td><td>O(1)</td><td>You find two plain searches easier to get right, or you also need the rotation point</td></tr>
    <tr><td>With duplicates (LeetCode 81)</td><td>Often O(log n), but O(n) at worst</td><td>O(1)</td><td>Values can repeat</td></tr>
    <tr><td>Check every value</td><td>O(n)</td><td>O(1)</td><td>The array is tiny, or you need a simple version to test against</td></tr>
  </tbody>
</table>

The extra check for the sorted half is a fixed amount of work, and each step still throws away about half of what's left. That keeps it at O(log n), just like ordinary binary search. The two-part version runs two of those searches one after the other, which is still O(log n).

All of them are loops that keep a few indexes, so there is no call stack to count. A recursive version would use O(log n) space.

## Common mistakes

- **Writing `nums[start] < nums[mid]`.** When two values are left, `start` and `mid` are the same index, so the values are equal. With `<`, searching for 1 in `[3, 1]` returns -1. Use `<=`.
- **Leaving out the ends of the sorted half.** The target can be the first or last value of a half, so use `nums[start] <= target` and `target <= nums[end]`. The middle has already been checked, so leave it out.
- **Comparing the target with the middle first.** That's the habit from ordinary binary search. Here a smaller target can be on the right. Find the sorted half before you pick a side.
- **Keeping the middle in the range.** You know it isn't the target. If you write `start = mid`, a range of two values can repeat forever.
- **Sorting the array first.** That takes O(n log n) time and changes the indexes, and the index is what you have to return.

## Questions people ask

### What if the array isn't rotated at all?

The same code works. The left half is in order on every step, so it behaves like ordinary binary search.

### How do I find how many places the array was rotated?

Find the index of the smallest value with the first loop of the two-part solution. In `[4, 5, 6, 7, 0, 1, 2]` the smallest value is at index 4, so the array was rotated to the right by four places. That's the same as moving three values from the front to the back, because the array has seven values.

### Which solution should I give in an interview?

The single binary search is the best known answer, and it's less code. The two-part version takes O(log n) time too, so use it if you can explain it more clearly. Either way, say that you're relying on the values being unique. "What if there are duplicates?" is an easy follow-up to ask.

### Why is one half always sorted?

There is only one drop in the whole array, from the largest value to the smallest. Wherever you cut, that drop falls on one side of the cut or right at it. The side without the drop goes up from start to finish.

## What to practice next

- [First Bad Version](/course/first-bad-version/walkthrough) is a gentler binary search, where you look for the place good turns to bad.
- [Search a 2D Matrix II](/course/sorted-matrix-search/walkthrough) searches data that is sorted in two directions.
- [Binary search](/course/searching-and-binary-search) explains the ordinary version from the start.
- [The binary search pattern](/patterns/binary-search) shows how to get the bounds right in other problems.
- [The binary search visualizer](/tools/binary-search-visualizer#rotated) shows low, middle and high move as the search runs.
