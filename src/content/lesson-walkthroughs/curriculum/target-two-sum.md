You are given a list of numbers and a target. Find the two numbers that add up to the target, and return their positions in the list. For `[4, 1, 5, 2]` and a target of 9, the answer is `[0, 2]`, because 4 + 5 = 9.

LeetCode promises there is exactly one answer, so you return a single pair. The course asks for every pair, in a list where no number repeats. The same idea solves both, and the code for each is below.

## LeetCode 1 solution

One pass with a hash map, in LeetCode's format, ready to paste in.

<CodeTabs name="hash-map">

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, num in enumerate(nums):
            need = target - num
            if need in seen:
                return [seen[need], i]
            seen[num] = i
        return []
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[] {seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); i++) {
            auto match = seen.find(target - nums[i]);
            if (match != seen.end()) {
                return {match->second, i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
```

```javascript
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
```

</CodeTabs>

## How to solve Two Sum

Imagine the list is 1,000 numbers on a piece of paper, and you have to find the pair by hand. You would probably start at the first number, work out which number would complete the pair, and read down the list looking for it. If it wasn't there, you would go to the second number and read the list all over again.

That works. The slow part is reading the same list again for every number. Two things let you avoid it:

1. **You know exactly what you're looking for.** If the target is 10 and you're on 2, only an 8 will do. In code that is `need = target - num`.
2. **You have already read the numbers before this one.** If you had written down each number and where you saw it, you could check your notes and leave the list alone.

A hash map is those notes. (Python calls it a dictionary.) It stores each number with its position, and finding a number in it takes about the same time whether it holds ten numbers or ten thousand.

So walk through the list once. At each number, check whether the one you need is in the map. If it is, you have both positions. If it isn't, store the current number and move on.

You only ever look backward, and that is enough. Whichever number of a pair comes second will find the first one waiting in the map.

<Steps title="Finding the pairs that add up to 10" frames={[
  { text: 'Start at 4. It needs a 6 to make 10. The map is still empty, so there is no match.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [0] }, { label: 'map', cells: [''] }], values: { need: 6 } },
  { text: 'Store 4 with its position, 0. The next number is -3, which needs 13. That isn\'t in the map.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [1] }, { label: 'map', cells: ['4 at 0'] }], values: { need: 13 } },
  { text: 'Store -3 at position 1. The next number is 80, which needs -70. That isn\'t in the map.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [2] }, { label: 'map', cells: ['4 at 0', '-3 at 1'] }], values: { need: -70 } },
  { text: 'Store 80. Now 2 needs an 8. There is one at the end of the list, but we haven\'t reached it. That\'s fine, because the 8 will find this 2 later.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [3] }, { label: 'map', cells: ['4 at 0', '-3 at 1', '80 at 2'] }], values: { need: 8 } },
  { text: 'Store 2. The next number is 9, which needs a 1. That isn\'t in the map.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [4] }, { label: 'map', cells: ['4 at 0', '-3 at 1', '80 at 2', '2 at 3'] }], values: { need: 1 } },
  { text: 'Store 9. Now 13 needs -3, and the map says -3 is at position 1. The pair is [1, 5]. On LeetCode you would return it here.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [5], done: [1] }, { label: 'map', cells: ['4 at 0', '-3 at 1', '80 at 2', '2 at 3', '9 at 4'], on: [1] }], values: { need: -3, pairs: '[1, 5]' } },
  { text: 'The course wants every pair, so store 13 and keep going. 5 needs another 5. It isn\'t in the map, because we look before we store. That is what stops a number from matching itself.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [6], done: [1, 5] }, { label: 'map', cells: ['4 at 0', '-3 at 1', '80 at 2', '2 at 3', '9 at 4', '13 at 5'] }], values: { need: 5, pairs: '[1, 5]' } },
  { text: 'Store 5. The last number, 8, needs the 2 we stored at position 3. The second pair is [3, 7], and the list is finished.', rows: [{ label: 'nums', cells: [4, -3, 80, 2, 9, 13, 5, 8], indexes: true, on: [7], done: [1, 3, 5] }, { label: 'map', cells: ['4 at 0', '-3 at 1', '80 at 2', '2 at 3', '9 at 4', '13 at 5', '5 at 6'], on: [3] }], values: { need: 2, pairs: '[1, 5], [3, 7]' } }
]} />

## Brute force solution

The paper version in code is two nested loops: take each number and add it to every number after it. It's a fine thing to say first in an interview, as long as you go on to improve it.

<CodeTabs name="brute-force">

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[] {i, j};
                }
            }
        }
        return new int[0];
    }
}
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        for (int i = 0; i < (int)nums.size(); i++) {
            for (int j = i + 1; j < (int)nums.size(); j++) {
                if (nums[i] + nums[j] == target) {
                    return {i, j};
                }
            }
        }
        return {};
    }
};
```

```javascript
function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [];
}
```

</CodeTabs>

The inner loop starts at `i + 1`, so no number is added to itself and no pair is checked twice. That halves the work, but half of n² still grows like n². A list of 10,000 numbers, the longest LeetCode allows, has almost 50 million pairs. The hash map needs at most 10,000 lookups.

## Two pointers solution

If the list is sorted, you don't need a hash map. Put one pointer on the smallest number and one on the largest, and add them. If the sum is too small, move the left pointer up. If it's too big, move the right pointer down.

This never skips the answer. When the sum is too small, the left number has just been added to the largest number still in play. Nothing still in play can make it big enough, so you can drop it for good. The same goes for the right number when the sum is too big.

LeetCode's list isn't sorted, and sorting it would lose the positions you have to return. So sort the positions instead, by the number at each one.

<CodeTabs name="two-pointers">

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        order = sorted(range(len(nums)), key=lambda i: nums[i])
        left, right = 0, len(nums) - 1
        while left < right:
            total = nums[order[left]] + nums[order[right]]
            if total == target:
                return [order[left], order[right]]
            if total < target:
                left += 1
            else:
                right -= 1
        return []
```

```java
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Integer[] order = new Integer[nums.length];
        for (int i = 0; i < nums.length; i++) {
            order[i] = i;
        }
        Arrays.sort(order, (a, b) -> Integer.compare(nums[a], nums[b]));

        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int total = nums[order[left]] + nums[order[right]];
            if (total == target) {
                return new int[] {order[left], order[right]};
            }
            if (total < target) {
                left++;
            } else {
                right--;
            }
        }
        return new int[0];
    }
}
```

```cpp
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        vector<int> order(nums.size());
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int a, int b) { return nums[a] < nums[b]; });

        int left = 0;
        int right = (int)nums.size() - 1;
        while (left < right) {
            int total = nums[order[left]] + nums[order[right]];
            if (total == target) {
                return {order[left], order[right]};
            }
            if (total < target) {
                left++;
            } else {
                right--;
            }
        }
        return {};
    }
};
```

```javascript
function twoSum(nums, target) {
  const order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b]);
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const total = nums[order[left]] + nums[order[right]];
    if (total === target) return [order[left], order[right]];
    if (total < target) left++;
    else right--;
  }
  return [];
}
```

</CodeTabs>

The sort makes this slower than the hash map on LeetCode 1. On LeetCode 167, Two Sum II, the list arrives sorted, and two pointers is the best answer. There you skip the sort, use no extra memory, and add 1 to each position, because that problem counts from 1. The [two pointers guide](/patterns/two-pointers) has more problems like it.

## How to return every pair

For the course's version, make two changes to the LeetCode code: add each pair to a list instead of returning it, and carry on to the end. That is all you need while no number repeats, because each number has only one possible partner.

If numbers can repeat, one position per number isn't enough. In `[3, 3, 3]` with a target of 6 there are three pairs. A map that keeps only the latest 3 finds two of them. Keep a list of positions for each number, and the same loop finds them all.

<CodeTabs name="all-pairs">

```python
class Solution:
    def allPairs(self, nums: List[int], target: int) -> List[List[int]]:
        positions = defaultdict(list)
        pairs = []
        for i, num in enumerate(nums):
            for earlier in positions.get(target - num, []):
                pairs.append([earlier, i])
            positions[num].append(i)
        return pairs
```

```java
class Solution {
    public List<List<Integer>> allPairs(int[] nums, int target) {
        Map<Integer, List<Integer>> positions = new HashMap<>();
        List<List<Integer>> pairs = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            for (int earlier : positions.getOrDefault(target - nums[i], List.of())) {
                pairs.add(List.of(earlier, i));
            }
            positions.computeIfAbsent(nums[i], key -> new ArrayList<>()).add(i);
        }
        return pairs;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> allPairs(vector<int>& nums, int target) {
        unordered_map<int, vector<int>> positions;
        vector<vector<int>> pairs;
        for (int i = 0; i < (int)nums.size(); i++) {
            auto match = positions.find(target - nums[i]);
            if (match != positions.end()) {
                for (int earlier : match->second) {
                    pairs.push_back({earlier, i});
                }
            }
            positions[nums[i]].push_back(i);
        }
        return pairs;
    }
};
```

```javascript
function allPairs(nums, target) {
  const positions = new Map();
  const pairs = [];
  for (let i = 0; i < nums.length; i++) {
    for (const earlier of positions.get(target - nums[i]) ?? []) {
      pairs.push([earlier, i]);
    }
    if (!positions.has(nums[i])) positions.set(nums[i], []);
    positions.get(nums[i]).push(i);
  }
  return pairs;
}
```

</CodeTabs>

The course's own solution, higher up this page, takes two passes. The first loop stores every number, and the second looks for partners. One loop runs after the other, so it's still O(n). By the second loop every number is in the map, including the one you're on, so that version has to check that the two positions are different. It also marks both numbers as used, or it would find each pair twice.

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Hash map</td><td>O(n) on average</td><td>O(n)</td><td>The list isn't sorted. This is the answer to give for LeetCode 1</td></tr>
    <tr><td>Two pointers</td><td>O(n)</td><td>O(1)</td><td>The list is already sorted</td></tr>
    <tr><td>Sort, then two pointers</td><td>O(n log n)</td><td>O(n) for the positions</td><td>You can't use a hash map</td></tr>
    <tr><td>Brute force</td><td>O(n²)</td><td>O(1)</td><td>The list is tiny, or you need a starting point to improve</td></tr>
  </tbody>
</table>

The hash map solution visits each number at most once, for one lookup and one insert, and both take constant time on average. In the worst case the pair is found at the very last number, and by then the map holds everything before it. That is the O(n) space. You are paying memory to save time, and it's worth saying so out loud in an interview.

Returning every pair takes O(n + p) time, where p is the number of pairs. With no repeats p is at most n / 2. If every number is the same and two of them make the target, every pair matches, and just writing the answer down takes O(n²).

## Common mistakes

- **Storing the number before you look.** With `[3, 2, 4]` and a target of 6, the 3 finds itself and you return `[0, 0]`. Look first, then store.
- **Treating position 0 as "not found".** Zero counts as false in Python and JavaScript, so `if seen.get(need):` misses every pair that starts at the front of the list. Ask whether the key exists, with `need in seen` or `seen.has(need)`.
- **Searching the list inside the loop.** `if need in nums` and `nums.indexOf(need)` look like a single step, but each one reads the list again. That is the O(n²) solution in disguise.
- **Returning the numbers.** The question asks for positions.
- **Sorting the list and returning the new positions.** The answer has to be where the numbers were in the original list.
- **Skipping numbers bigger than the target.** That breaks when there are negative numbers. In the drawing, 13 is bigger than 10 and still pairs with -3.

## Questions people ask

### Does this work with duplicate numbers?

Yes. For `[3, 3]` and a target of 6, the first 3 is already in the map when the second one looks for it, so you get `[0, 1]`. LeetCode only wants one pair, so it doesn't matter that a later copy of a number replaces the earlier one in the map.

### Is a hash map lookup really O(1)?

On average, yes. Different keys can land in the same slot, and a map with a lot of these collisions slows down. If every key collided, a lookup could take O(n) and the whole solution O(n²). That is rare in practice, so the usual answer is "O(n) time on average". [How hash tables work](/course/hash-tables) shows where collisions come from.

### Can you solve it with O(1) extra space?

Only by giving something up. Brute force uses no extra memory and takes O(n²) time. If the list is already sorted, two pointers takes O(n) time and O(1) space. If you only need the two numbers, without their positions, you can sort the list in place and then use two pointers. The only extra memory is what the sort uses.

### What if I only need to know whether a pair exists?

Keep a set of the numbers you've seen, and return true as soon as the one you need is in it. To count the pairs, keep a map from each number to how many times you've seen it. At each number, add the count of the one you need to your total.

### How does Two Sum help with 3Sum?

Pick one number, and the other two have to add up to whatever is left. That is Two Sum again. Doing it for every number takes O(n²). 3Sum, LeetCode 15, also asks you not to repeat the same three values, so most people sort the list, use two pointers for the inner step, and skip over equal neighbors.

## What to practice next

- [Most frequent element in an array](/course/catch-the-hacker/walkthrough) uses the same kind of map, with a count for each value.
- [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) is about choosing what the key should be.
- [Product of Array Except Self](/course/product-array/walkthrough) also replaces a nested loop by remembering what came before.
- [Hash table interview questions](/topics/hashtables) lists the rest, with the order to do them in.
- [The hash table visualizer](/tools/hash-table-visualizer) shows how the map finds a number without looking through the list.
