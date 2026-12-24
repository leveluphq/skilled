## Big O examples: what happens when the input doubles

The quickest way to get a feel for Big O is to double the input and see what happens to the work.

<Steps title="Going from 4 items to 8" frames={[
  { text: 'Read the first item. That takes 1 step for 4 items and 1 step for 8 items. The size of the input doesn\'t matter, so this is O(1).', rows: [{ label: '4 items', cells: [3, 9, 1, 7], on: [0] }, { label: '8 items', cells: [3, 9, 1, 7, 5, 2, 8, 6], on: [0] }], values: { 'steps for 4': 1, 'steps for 8': 1 } },
  { text: 'Cut the input in half until 1 item is left. 4 items take 2 cuts and 8 items take 3. Doubling the input adds one step, so this is O(log n).', rows: [{ label: '4 items', cells: [4, 2, 1], on: [1, 2] }, { label: '8 items', cells: [8, 4, 2, 1], on: [1, 2, 3] }], values: { 'steps for 4': 2, 'steps for 8': 3 } },
  { text: 'Look at every item once. That takes 4 steps, then 8. Twice the input is twice the work, so this is O(n).', rows: [{ label: '4 items', cells: [3, 9, 1, 7], on: [0, 1, 2, 3] }, { label: '8 items', cells: [3, 9, 1, 7, 5, 2, 8, 6], on: [0, 1, 2, 3, 4, 5, 6, 7] }], values: { 'steps for 4': 4, 'steps for 8': 8 } },
  { text: 'Pair every item with every item, using one loop inside another. For 4 items that is 4 rows of 4, or 16 steps.', grid: { cells: ['····', '····', '····', '····'], on: [[0,0],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[1,3],[2,0],[2,1],[2,2],[2,3],[3,0],[3,1],[3,2],[3,3]] }, values: { 'steps for 4': 16 } },
  { text: 'For 8 items it is 8 rows of 8, or 64 steps. The 16 steps we had for 4 items are now just one corner of it. Twice the input is four times the work, so this is O(n²).', grid: { cells: ['········', '········', '········', '········', '········', '········', '········', '········'], done: [[0,0],[0,1],[0,2],[0,3],[1,0],[1,1],[1,2],[1,3],[2,0],[2,1],[2,2],[2,3],[3,0],[3,1],[3,2],[3,3]], on: [[0,4],[0,5],[0,6],[0,7],[1,4],[1,5],[1,6],[1,7],[2,4],[2,5],[2,6],[2,7],[3,4],[3,5],[3,6],[3,7],[4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6],[4,7],[5,0],[5,1],[5,2],[5,3],[5,4],[5,5],[5,6],[5,7],[6,0],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7],[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6],[7,7]] }, values: { 'steps for 4': 16, 'steps for 8': 64 } },
  { text: 'List every group you could pick from the items, where each item is either in or out. 4 items have 16 groups and 8 items have 256. Every extra item doubles the work, so this is O(2ⁿ).', rows: [{ label: '4 items', cells: ['2 × 2 × 2 × 2', '=', 16], on: [2] }, { label: '8 items', cells: ['16 × 16', '=', 256], on: [2] }], values: { 'steps for 4': 16, 'steps for 8': 256 } }
]} />

<table>
  <thead><tr><th>Big O</th><th>Name</th><th>If the input doubles, the work</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td>O(1)</td><td>Constant</td><td>stays the same</td><td>Reading `arr[i]`</td></tr>
    <tr><td>O(log n)</td><td>Logarithmic</td><td>grows by one step</td><td>Binary search</td></tr>
    <tr><td>O(n)</td><td>Linear</td><td>doubles</td><td>One loop over the input</td></tr>
    <tr><td>O(n log n)</td><td>Log-linear</td><td>a little more than doubles</td><td>Merge sort</td></tr>
    <tr><td>O(n²)</td><td>Quadratic</td><td>is 4 times as big</td><td>Comparing every pair</td></tr>
    <tr><td>O(n³)</td><td>Cubic</td><td>is 8 times as big</td><td>Comparing every group of three</td></tr>
    <tr><td>O(2ⁿ)</td><td>Exponential</td><td>is squared</td><td>Listing every subset</td></tr>
    <tr><td>O(n!)</td><td>Factorial</td><td>explodes</td><td>Listing every ordering</td></tr>
  </tbody>
</table>

## One problem, three Big O's

Here is how this comes up in an interview. The question is LeetCode 217, Contains Duplicate: does any number appear twice in the array?

**O(n²): compare every pair.** It's the first idea most people have. It needs no extra memory, but the inner loop runs again for every item.

<CodeTabs name="nested-loops">

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] == nums[j]:
                    return True
        return False
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] == nums[j]) {
                    return true;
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
    bool containsDuplicate(vector<int>& nums) {
        for (size_t i = 0; i < nums.size(); i++) {
            for (size_t j = i + 1; j < nums.size(); j++) {
                if (nums[i] == nums[j]) {
                    return true;
                }
            }
        }
        return false;
    }
};
```

```javascript
function containsDuplicate(nums) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] === nums[j]) return true;
    }
  }
  return false;
}
```

</CodeTabs>

**O(n log n): sort first.** Sorting puts equal numbers next to each other, so one more pass finds them. The sort costs O(n log n) and the pass costs O(n). We keep the bigger one.

<CodeTabs name="sort-first">

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        nums.sort()
        for i in range(1, len(nums)):
            if nums[i] == nums[i - 1]:
                return True
        return False
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Arrays.sort(nums);
        for (int i = 1; i < nums.length; i++) {
            if (nums[i] == nums[i - 1]) {
                return true;
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        for (size_t i = 1; i < nums.size(); i++) {
            if (nums[i] == nums[i - 1]) {
                return true;
            }
        }
        return false;
    }
};
```

```javascript
function containsDuplicate(nums) {
  nums.sort((a, b) => a - b);
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) return true;
  }
  return false;
}
```

</CodeTabs>

**O(n): remember what you've seen.** A set answers "have I seen this number?" in O(1) on average, so one pass is enough. The price is O(n) memory for the set.

<CodeTabs name="hash-set">

```python
class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        seen = set()
        for num in nums:
            if num in seen:
                return True
            seen.add(num)
        return False
```

```java
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int num : nums) {
            // add returns false when the number is already in the set.
            if (!seen.add(num)) {
                return true;
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int num : nums) {
            // insert says whether the number was new.
            if (!seen.insert(num).second) {
                return true;
            }
        }
        return false;
    }
};
```

```javascript
function containsDuplicate(nums) {
  const seen = new Set();
  for (const num of nums) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}
```

</CodeTabs>

This is roughly how much work each one does when there is no duplicate to find:

<table>
  <thead><tr><th>Solution</th><th>Time</th><th>Extra space</th><th>Steps for 1,000 numbers</th><th>Steps for 100,000 numbers</th></tr></thead>
  <tbody>
    <tr><td>Compare every pair</td><td>O(n²)</td><td>O(1)</td><td>499,500</td><td>4,999,950,000</td></tr>
    <tr><td>Sort first</td><td>O(n log n)</td><td>Depends on the sort</td><td>About 10,000</td><td>About 1,700,000</td></tr>
    <tr><td>Remember in a set</td><td>O(n)</td><td>O(n)</td><td>1,000</td><td>100,000</td></tr>
  </tbody>
</table>

Trading memory for speed like this is the most common way to improve a slow answer.

## When one loop is O(n²)

The ten-language example above has a single loop, but it isn't O(n). Each pass copies the rest of the array. For `[2, 5, 9]` it copies 3 values, then 2, then 1, which is 6 in total. For 1,000 values it copies 1,000 + 999 + ... + 1 = 500,500.

That sum is n × (n + 1) / 2. Drop the constants and the smaller term, and you get O(n²). The copies are all kept in the result, so it takes O(n²) space too.

Before you say a loop is O(n), check what each line inside it does. These lines all have a loop hiding in them:

- Slicing or copying an array or string
- Checking `x in some_list` in Python, or `includes` and `indexOf` in JavaScript
- Inserting or deleting at the front of an array
- Sorting
- Adding to a long string, in languages where strings can't change

## Space complexity examples

Space complexity counts the extra memory you use at the busiest moment, on top of the input.

- **O(1):** a few variables, such as a counter or two indexes.
- **O(n):** a copy of the array, a set of everything you've seen, or a recursive function that goes n calls deep. Each call that hasn't finished takes a spot on the call stack.
- **O(log n):** recursion that halves the input every time, such as recursive binary search.
- **O(n²):** a grid with a cell for every pair of items.

Interviewers don't always agree on whether the answer you return counts. Say which way you're counting: "O(1) extra space, not including the output."

## Common mistakes

- **Counting loops instead of work.** Two loops, one inside the other, aren't always O(n²). If the inner loop always runs 26 times, once per letter, it's O(n). In a [sliding window](/patterns/sliding-window), both ends only ever move forward, so it's O(n) too.
- **Calling two inputs n.** Looping over one array inside a loop over another is O(n × m). It's only O(n²) if they're the same length.
- **Leaving the constant in.** O(2n) and O(n / 2) are both O(n).
- **Forgetting the call stack.** A recursive function can use O(n) space without creating a single array.
- **Forgetting to say what n is.** Is it the length of the string, the number of words, or the number of nodes? Say it out loud before you give your answer.

## Questions people ask

### Is Big O always the worst case?

In interviews, yes, unless someone says otherwise. Strictly, they're two separate ideas. The worst case is which input you're talking about. Big O is a limit on how fast the work grows. You can also give a Big O for the average case: looking up a key in a [hash table](/course/hash-tables) is O(1) on average and O(n) at worst.

### What's the difference between Big O, Big Omega, and Big Theta?

Big O says the work grows no faster than this. Big Omega (Ω) says it grows at least this fast. Big Theta (Θ) says both, so it's the exact rate. A single loop is O(n), Ω(n), and Θ(n). It would also be correct to call it O(n²), because it doesn't grow faster than that, but nobody would find that useful. When an interviewer asks for the Big O, give the closest one you can.

### Is O(1) always faster than O(n)?

No. O(1) means the time doesn't grow with the input. It can still be a long time. For a handful of items, looping over an array is often faster than using a hash table. Big O tells you which one wins once the input is large.

### What's the difference between time complexity and space complexity?

Time complexity is how the number of steps grows with the input. Space complexity is how the extra memory grows. Both use Big O, and you'll usually be asked for both.

### What does the O in Big O stand for?

It stands for "order", from the German word *Ordnung*. The mathematician Paul Bachmann introduced it in 1894. You say O(n²) as "O of n squared" or "order n squared".

## What to practice next

1. [What O(log n) means](/course/logarithms-and-time-complexity) covers the one that confuses people most.
2. [How to calculate time and space complexity](/guides/how-to-calculate-time-complexity) works through more code, including recursion.
3. [Complexity practice](/tools/big-o-practice-problems) shows you code and asks for its Big O.
4. [The Big O visualizer](/tools/big-o-calculator) draws the growth curves next to each other.
5. [The time complexity reference](/reference/big-o-cheat-sheet) lists the cost of every common data structure and sort.
