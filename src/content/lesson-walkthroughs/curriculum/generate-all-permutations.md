You are given a string. Return every permutation of it, which means every order its letters can be arranged in. For `'dev'` there are six: `'dev'`, `'dve'`, `'edv'`, `'evd'`, `'vde'` and `'ved'`.

LeetCode 46, Permutations, asks for the same thing with a list of different numbers. The course uses a string that can repeat a letter, and it keeps the repeated results: `'bob'` gives six strings, although only three of them are different.

## LeetCode 46 solution

Fill one position at a time, and undo each choice so you can try the next one. This is called backtracking.

<CodeTabs name="backtracking">

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        result = []
        current = []
        used = [False] * len(nums)

        def fill():
            if len(current) == len(nums):
                result.append(current[:])
                return
            for i in range(len(nums)):
                if used[i]:
                    continue
                used[i] = True
                current.append(nums[i])
                fill()
                current.pop()
                used[i] = False

        fill()
        return result
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        fill(nums, new boolean[nums.length], new ArrayList<>(), result);
        return result;
    }

    private void fill(int[] nums, boolean[] used, List<Integer> current, List<List<Integer>> result) {
        if (current.size() == nums.length) {
            result.add(new ArrayList<>(current));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) {
                continue;
            }
            used[i] = true;
            current.add(nums[i]);
            fill(nums, used, current, result);
            current.remove(current.size() - 1);
            used[i] = false;
        }
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result;
        vector<int> current;
        vector<bool> used(nums.size(), false);
        fill(nums, used, current, result);
        return result;
    }

private:
    void fill(vector<int>& nums, vector<bool>& used, vector<int>& current, vector<vector<int>>& result) {
        if (current.size() == nums.size()) {
            result.push_back(current);
            return;
        }
        for (size_t i = 0; i < nums.size(); i++) {
            if (used[i]) {
                continue;
            }
            used[i] = true;
            current.push_back(nums[i]);
            fill(nums, used, current, result);
            current.pop_back();
            used[i] = false;
        }
    }
};
```

```javascript
function permute(nums) {
  const result = [];
  const current = [];
  const used = new Array(nums.length).fill(false);

  function fill() {
    if (current.length === nums.length) {
      result.push([...current]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      current.push(nums[i]);
      fill();
      current.pop();
      used[i] = false;
    }
  }

  fill();
  return result;
}
```

</CodeTabs>

For a string, the same code works on its letters. Join them back together when you save a result.

## How to solve Permutations of a String

This gets confusing fast if you try to track every arrangement at once. Start with the smallest cases and build up.

An empty string or a single letter has only one arrangement, itself. Two letters have two: `'de'` gives `'de'` and `'ed'`.

Now try three letters, `'ode'`:

```text
o + de     d + oe     e + od
o + ed     d + eo     e + do
```

Put one letter in front, and what's left is the two-letter case you already solved. Do that once for each letter. With four letters, `'code'`, you put `c` in front of every arrangement of `'ode'`, then `o` in front of every arrangement of `'cde'`, and so on.

So the whole problem is one step, repeated:

1. Choose a letter for the front.
2. Find every arrangement of the letters that are left, in the same way.
3. Put the chosen letter in front of each one.
4. Do the same for every other letter.

It stops when there is only one letter left, or none.

The course's solution is written exactly like that. It's easy to read, but it builds a new, shorter string for every choice. Backtracking makes the same choices with one shared list. It adds a letter, carries on to the next position, then takes the letter off again and tries another.

<Steps title="Backtracking through the permutations of 'abc'" frames={[
  { text: 'Nothing is chosen yet. All three letters are free, and there are three positions to fill.', rows: [{ label: 'letters', cells: ['a','b','c'] }, { label: 'current', cells: ['','',''] }], values: { saved: 'none' } },
  { text: 'Choose the first free letter, a, and mark it as used.', rows: [{ label: 'letters', cells: ['a','b','c'], on: [0] }, { label: 'current', cells: ['a','',''], on: [0] }], values: { saved: 'none' } },
  { text: 'For the second position, a is used, so the first free letter is b.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [0], on: [1] }, { label: 'current', cells: ['a','b',''], on: [1] }], values: { saved: 'none' } },
  { text: 'Only c is left for the third position. The list is full, so save a copy of it: abc.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [0,1], on: [2] }, { label: 'current', cells: ['a','b','c'], done: [0,1,2] }], values: { saved: 'abc' } },
  { text: 'Now undo. Take off c, which has no other letter to replace it. Take off b too, so the second position can try something else.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [0] }, { label: 'current', cells: ['a','',''] }], values: { saved: 'abc' } },
  { text: 'The next letter to try in the second position is c. That leaves b for the third. Save acb.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [0,2], on: [1] }, { label: 'current', cells: ['a','c','b'], done: [0,1,2] }], values: { saved: 'abc, acb' } },
  { text: 'Undo b, c and a. Everything that starts with a is done, so the first position moves on to b.', rows: [{ label: 'letters', cells: ['a','b','c'], on: [1] }, { label: 'current', cells: ['b','',''], on: [0] }], values: { saved: 'abc, acb' } },
  { text: 'Starting with b gives bac and bca in the same way.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [1,2], on: [0] }, { label: 'current', cells: ['b','c','a'], done: [0,1,2] }], values: { saved: 'abc, acb, bac, bca' } },
  { text: 'Starting with c gives cab and cba. There were 3 choices, then 2, then 1, which makes 6 permutations.', rows: [{ label: 'letters', cells: ['a','b','c'], off: [2,1], on: [0] }, { label: 'current', cells: ['c','b','a'], done: [0,1,2] }], values: { saved: 'abc, acb, bac, bca, cab, cba' } }
]} />

## Swapping in place

You can drop both the `used` list and the `current` list. Treat the front of the array as the positions you've filled and the rest as the numbers that are still free. To choose a number, swap it into the next position. To undo, swap it back.

This version uses the least memory. The results don't come out in sorted order, so use the version above if the order matters.

<CodeTabs name="swap">

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        result = []

        def fill(position):
            if position == len(nums):
                result.append(nums[:])
                return
            for i in range(position, len(nums)):
                nums[position], nums[i] = nums[i], nums[position]
                fill(position + 1)
                nums[position], nums[i] = nums[i], nums[position]

        fill(0)
        return result
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        fill(nums, 0, result);
        return result;
    }

    private void fill(int[] nums, int position, List<List<Integer>> result) {
        if (position == nums.length) {
            List<Integer> copy = new ArrayList<>();
            for (int num : nums) {
                copy.add(num);
            }
            result.add(copy);
            return;
        }
        for (int i = position; i < nums.length; i++) {
            swap(nums, position, i);
            fill(nums, position + 1, result);
            swap(nums, position, i);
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
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result;
        fill(nums, 0, result);
        return result;
    }

private:
    void fill(vector<int>& nums, size_t position, vector<vector<int>>& result) {
        if (position == nums.size()) {
            result.push_back(nums);
            return;
        }
        for (size_t i = position; i < nums.size(); i++) {
            swap(nums[position], nums[i]);
            fill(nums, position + 1, result);
            swap(nums[position], nums[i]);
        }
    }
};
```

```javascript
function permute(nums) {
  const result = [];

  function fill(position) {
    if (position === nums.length) {
      result.push([...nums]);
      return;
    }
    for (let i = position; i < nums.length; i++) {
      [nums[position], nums[i]] = [nums[i], nums[position]];
      fill(position + 1);
      [nums[position], nums[i]] = [nums[i], nums[position]];
    }
  }

  fill(0);
  return result;
}
```

</CodeTabs>

## Iterative solution

You can also build the answer up without recursion. Start with one empty arrangement. Take the numbers one at a time, and put each into every possible gap of every arrangement you have so far.

From `[1]`, adding 2 gives `[2, 1]` and `[1, 2]`. Adding 3 to `[2, 1]` gives `[3, 2, 1]`, `[2, 3, 1]` and `[2, 1, 3]`, and the same happens to `[1, 2]`.

<CodeTabs name="insert">

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        result = [[]]
        for num in nums:
            longer = []
            for current in result:
                for gap in range(len(current) + 1):
                    longer.append(current[:gap] + [num] + current[gap:])
            result = longer
        return result
```

```java
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        result.add(new ArrayList<>());
        for (int num : nums) {
            List<List<Integer>> longer = new ArrayList<>();
            for (List<Integer> current : result) {
                for (int gap = 0; gap <= current.size(); gap++) {
                    List<Integer> next = new ArrayList<>(current);
                    next.add(gap, num);
                    longer.add(next);
                }
            }
            result = longer;
        }
        return result;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> result = {{}};
        for (int num : nums) {
            vector<vector<int>> longer;
            for (const vector<int>& current : result) {
                for (size_t gap = 0; gap <= current.size(); gap++) {
                    vector<int> next = current;
                    next.insert(next.begin() + gap, num);
                    longer.push_back(next);
                }
            }
            result = longer;
        }
        return result;
    }
};
```

```javascript
function permute(nums) {
  let result = [[]];
  for (const num of nums) {
    const longer = [];
    for (const current of result) {
      for (let gap = 0; gap <= current.length; gap++) {
        longer.push([...current.slice(0, gap), num, ...current.slice(gap)]);
      }
    }
    result = longer;
  }
  return result;
}
```

</CodeTabs>

## Permutations of a string with repeated characters

With `'bob'`, the code so far treats the two b's as different letters, so each result shows up twice. That's what the course asks for. If you want each different string once, you could put the results in a set, but you'd still do all the extra work first.

It's better not to make the repeats at all. Sort the letters so that equal ones sit together. Then, when you fill a position, only take a letter if the equal letter before it is already used. The b's always go in from left to right, so each result is built in only one way.

<CodeTabs name="unique">

```python
class Solution:
    def uniquePermutations(self, s: str) -> List[str]:
        letters = sorted(s)
        used = [False] * len(letters)
        current = []
        result = []

        def fill():
            if len(current) == len(letters):
                result.append("".join(current))
                return
            for i in range(len(letters)):
                if used[i]:
                    continue
                # An equal letter before this one is still free, so it goes first.
                if i > 0 and letters[i] == letters[i - 1] and not used[i - 1]:
                    continue
                used[i] = True
                current.append(letters[i])
                fill()
                current.pop()
                used[i] = False

        fill()
        return result
```

```java
class Solution {
    public List<String> uniquePermutations(String s) {
        char[] letters = s.toCharArray();
        Arrays.sort(letters);
        List<String> result = new ArrayList<>();
        fill(letters, new boolean[letters.length], new StringBuilder(), result);
        return result;
    }

    private void fill(char[] letters, boolean[] used, StringBuilder current, List<String> result) {
        if (current.length() == letters.length) {
            result.add(current.toString());
            return;
        }
        for (int i = 0; i < letters.length; i++) {
            if (used[i]) {
                continue;
            }
            // An equal letter before this one is still free, so it goes first.
            if (i > 0 && letters[i] == letters[i - 1] && !used[i - 1]) {
                continue;
            }
            used[i] = true;
            current.append(letters[i]);
            fill(letters, used, current, result);
            current.deleteCharAt(current.length() - 1);
            used[i] = false;
        }
    }
}
```

```cpp
class Solution {
public:
    vector<string> uniquePermutations(string s) {
        sort(s.begin(), s.end());
        vector<string> result;
        vector<bool> used(s.size(), false);
        string current;
        fill(s, used, current, result);
        return result;
    }

private:
    void fill(const string& letters, vector<bool>& used, string& current, vector<string>& result) {
        if (current.size() == letters.size()) {
            result.push_back(current);
            return;
        }
        for (size_t i = 0; i < letters.size(); i++) {
            if (used[i]) {
                continue;
            }
            // An equal letter before this one is still free, so it goes first.
            if (i > 0 && letters[i] == letters[i - 1] && !used[i - 1]) {
                continue;
            }
            used[i] = true;
            current.push_back(letters[i]);
            fill(letters, used, current, result);
            current.pop_back();
            used[i] = false;
        }
    }
};
```

```javascript
function uniquePermutations(s) {
  const letters = [...s].sort();
  const used = new Array(letters.length).fill(false);
  const current = [];
  const result = [];

  function fill() {
    if (current.length === letters.length) {
      result.push(current.join(''));
      return;
    }
    for (let i = 0; i < letters.length; i++) {
      if (used[i]) continue;
      // An equal letter before this one is still free, so it goes first.
      if (i > 0 && letters[i] === letters[i - 1] && !used[i - 1]) continue;
      used[i] = true;
      current.push(letters[i]);
      fill();
      current.pop();
      used[i] = false;
    }
  }

  fill();
  return result;
}
```

</CodeTabs>

For a list of numbers, this is LeetCode 47, Permutations II. Sort the numbers and keep the same check.

## Time and space complexity

There are n choices for the first position, n - 1 for the second, and so on down to 1. Multiplied together that is n!, or n factorial. Each result has n letters, so writing out the answer takes n × n! steps, and no solution can be faster than that.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Space besides the answer</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Backtracking with a used list</td><td>O(n × n!)</td><td>O(n)</td><td>Start here. It also gives sorted results when the input is sorted</td></tr>
    <tr><td>Swapping in place</td><td>O(n × n!)</td><td>O(n) call stack</td><td>You want the least memory, and the order doesn't matter</td></tr>
    <tr><td>Inserting into every gap</td><td>O(n × n!)</td><td>O(n!) for the previous round</td><td>You want no recursion</td></tr>
    <tr><td>Choose a letter, then permute the rest (the course's solution)</td><td>O(n² × n!)</td><td>O(n!) for the shorter results</td><td>You want code that reads like the explanation</td></tr>
  </tbody>
</table>

The course's version has an extra n because every level of the recursion copies its strings again. For the short strings this problem can handle, you won't notice.

The answer grows very quickly. LeetCode never gives you more than 6 numbers.

<table>
  <thead><tr><th>Letters</th><th>Permutations</th></tr></thead>
  <tbody>
    <tr><td>3</td><td>6</td></tr>
    <tr><td>6</td><td>720</td></tr>
    <tr><td>8</td><td>40,320</td></tr>
    <tr><td>10</td><td>3,628,800</td></tr>
    <tr><td>12</td><td>479,001,600</td></tr>
  </tbody>
</table>

If you only need to look at each permutation once, hand them out one at a time (with `yield` in Python or JavaScript) instead of storing them all. That saves the memory, not the time.

## Common mistakes

- **Saving the list without copying it.** In Python, Java and JavaScript, `result` would hold the same `current` list over and over. By the end that list is empty, so three numbers give you six empty lists.
- **Forgetting to undo.** Every `used[i] = true` needs a `used[i] = false` after the recursive call, and every push needs a pop. Without them, you only get the first permutation.
- **Checking whether the value is in the list.** `if num in current` is slower, and it breaks when a value repeats. With `[1, 1]` the second 1 is never added, so you get nothing back. Track positions, not values.
- **Removing a letter by its value.** In Python, `'bob'.replace('b', '')` removes both b's. Cut the string at the position instead: `s[:i] + s[i + 1:]`.
- **Returning an empty list for an empty string.** The empty string has one arrangement, `['']`. If the recursion can reach an empty string and gets `[]` back, there's nothing to put the letter in front of, and every result disappears.

## Questions people ask

### Is there a built-in function for permutations?

In Python, `itertools.permutations('abc')` gives you each one as a tuple, so join them with `''.join(p)`. It treats repeated letters as different, like the course. In C++, `next_permutation` moves a string or vector to its next arrangement in sorted order, and it skips repeats. Sort it first, or you only see the ones that come later. Java and JavaScript don't have one in their standard libraries. In an interview, mention it, then expect to write it yourself.

### How many permutations does a string with repeated letters have?

Start with n!, then divide by the factorial of each letter's count. `'bob'` has 3! ÷ 2! = 3. `'mississippi'` has 11! ÷ (4! × 4! × 2!) = 34,650.

### What is the difference between a permutation and a combination?

Order matters in a permutation and doesn't in a combination. `ab` and `ba` are two permutations of the same letters, but one combination.

### How do I get the permutations in alphabetical order?

Sort the letters first, then use backtracking with the used list. It always tries letters from left to right, so the results come out sorted. Swapping in place doesn't keep that order.

### How do I check whether one string is a permutation of another?

Don't generate anything. Count the letters in both and compare the counts, or sort both and compare the results. Two strings are permutations of each other when they have the same letters the same number of times.

## What to practice next

- [Backtracking](/patterns/backtracking) covers the choose, explore, undo pattern and the other problems it solves.
- [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) works with permutations without ever generating one.
- [Robot in a Grid](/course/robot-maze/walkthrough) tries each direction with recursion and remembers dead ends, so it never tries one twice.
- [The recursion visualizer](/tools/recursion-visualizer) shows calls being added to the stack and returning.
