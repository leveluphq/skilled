You are given a list of values. Return the one that appears most often, also called the mode. For `[3, 7, 3, 1, 7, 3]` the answer is 3, because it appears three times.

The course tells it as a story. The list holds email addresses from a signup form, and someone has added every address several times and their own the most. So the values are strings, and the course promises that one address appears more than any other. The code further down uses numbers, and it works the same way.

## How to find the most frequent element in an array

First make sure you know what is being asked. Take away the story and it comes down to this: given a list with repeats, which value is there the most times? Then ask the questions that change the code:

- Is the list sorted? Here it isn't.
- Can two values tie for first place? The course says no. If they can, ask which one to return.

By hand, you would probably pick the first value, go through the whole list counting it, and then do the same for the next value. That is a loop inside a loop. When a value appears five times, you count it five times and get the same total each time.

It's quicker to go through the list once with a sheet of paper. Write down each new value with a 1 next to it, and add 1 whenever you see that value again. At the end, look for the biggest number on the sheet.

A hash map is that sheet of paper. The value is the key and its count is what you store. Finding a key takes about the same time however many keys there are, so each item in the list costs one quick step.

You can even skip the last look through the sheet. A count only ever goes up, so each time you add 1, check whether that value has just taken the lead.

<Steps title="Counting [3, 7, 3, 1, 7, 3]" frames={[
  { text: 'The first value is 3. It\'s new, so write it down with a count of 1. It takes the lead.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [0] }, { label: 'counts', cells: ['3: 1'], on: [0] }], values: { leader: 3 } },
  { text: 'Next is 7, also new. Its count is 1. That only ties with 3, so 3 keeps the lead.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [1] }, { label: 'counts', cells: ['3: 1', '7: 1'], on: [1] }], values: { leader: 3 } },
  { text: 'Another 3. Its count goes up to 2.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [2] }, { label: 'counts', cells: ['3: 2', '7: 1'], on: [0] }], values: { leader: 3 } },
  { text: 'A 1, which is new. Its count is 1, so 3 still leads.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [3] }, { label: 'counts', cells: ['3: 2', '7: 1', '1: 1'], on: [2] }], values: { leader: 3 } },
  { text: 'Another 7. Its count goes up to 2, which ties with 3 again.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [4] }, { label: 'counts', cells: ['3: 2', '7: 2', '1: 1'], on: [1] }], values: { leader: 3 } },
  { text: 'The last value is 3. Its count goes up to 3, and the list is finished. The answer is 3.', rows: [{ label: 'list', cells: [3, 7, 3, 1, 7, 3], indexes: true, on: [5] }, { label: 'counts', cells: ['3: 3', '7: 2', '1: 1'], on: [0] }], values: { leader: 3 } }
]} />

## Hash map solution in one pass

The course's code above counts everything first and then loops over the map to find the biggest count. This version keeps the leader as it goes. Both are O(n), so use whichever you find easier to explain.

<CodeTabs name="one-pass">

```python
class Solution:
    def mostFrequent(self, nums: List[int]) -> int:
        counts = {}
        leader = nums[0]
        for num in nums:
            counts[num] = counts.get(num, 0) + 1
            if counts[num] > counts[leader]:
                leader = num
        return leader
```

```java
class Solution {
    public int mostFrequent(int[] nums) {
        Map<Integer, Integer> counts = new HashMap<>();
        int leader = nums[0];
        int most = 0;
        for (int num : nums) {
            int count = counts.merge(num, 1, Integer::sum);
            if (count > most) {
                most = count;
                leader = num;
            }
        }
        return leader;
    }
}
```

```cpp
class Solution {
public:
    int mostFrequent(vector<int>& nums) {
        unordered_map<int, int> counts;
        int leader = nums[0];
        int most = 0;
        for (int num : nums) {
            int count = ++counts[num];
            if (count > most) {
                most = count;
                leader = num;
            }
        }
        return leader;
    }
};
```

```javascript
function mostFrequent(nums) {
  const counts = new Map();
  let leader = nums[0];
  let most = 0;
  for (const num of nums) {
    const count = (counts.get(num) ?? 0) + 1;
    counts.set(num, count);
    if (count > most) {
      most = count;
      leader = num;
    }
  }
  return leader;
}
```

</CodeTabs>

These expect at least one value in the list. If it can be empty, decide what to return before you read `nums[0]`.

## Shortest code in Python, Java, C++ and JavaScript

Outside an interview, let the standard library do the counting. In an interview, mention the short way, then write the map yourself if they ask for it.

<CodeTabs name="built-in">

```python
class Solution:
    def mostFrequent(self, nums: List[int]) -> int:
        return Counter(nums).most_common(1)[0][0]
```

```java
class Solution {
    public int mostFrequent(int[] nums) {
        Map<Integer, Long> counts = Arrays.stream(nums).boxed()
                .collect(Collectors.groupingBy(num -> num, Collectors.counting()));
        return Collections.max(counts.entrySet(), Map.Entry.comparingByValue()).getKey();
    }
}
```

```cpp
class Solution {
public:
    int mostFrequent(vector<int>& nums) {
        unordered_map<int, int> counts;
        for (int num : nums) {
            counts[num]++;
        }
        return max_element(counts.begin(), counts.end(), [](const auto& a, const auto& b) {
            return a.second < b.second;
        })->first;
    }
};
```

```javascript
function mostFrequent(nums) {
  const counts = new Map();
  for (const num of nums) counts.set(num, (counts.get(num) ?? 0) + 1);
  return [...counts].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
}
```

</CodeTabs>

In Python, `Counter` comes from `collections`, and `statistics.mode(nums)` gives the same answer. You may also see `max(set(nums), key=nums.count)`. It fits on one line, but `nums.count` reads the whole list for every different value, so it can take O(n²) time.

With NumPy, count the unique values and take the one with the biggest count:

```python
values, counts = np.unique(nums, return_counts=True)
most_frequent = values[counts.argmax()]
```

## Sorting solution

Sorting puts equal values next to each other. Then you only need to count the length of each run and remember the longest.

This takes O(n log n) time, so it's slower than counting. It's worth it when the list is already sorted, or when you can't spare the memory for a map.

<CodeTabs name="sorting">

```python
class Solution:
    def mostFrequent(self, nums: List[int]) -> int:
        nums.sort()
        leader = nums[0]
        most = run = 0
        for i, num in enumerate(nums):
            run = run + 1 if i > 0 and num == nums[i - 1] else 1
            if run > most:
                most = run
                leader = num
        return leader
```

```java
class Solution {
    public int mostFrequent(int[] nums) {
        Arrays.sort(nums);
        int leader = nums[0];
        int most = 0;
        int run = 0;
        for (int i = 0; i < nums.length; i++) {
            run = i > 0 && nums[i] == nums[i - 1] ? run + 1 : 1;
            if (run > most) {
                most = run;
                leader = nums[i];
            }
        }
        return leader;
    }
}
```

```cpp
class Solution {
public:
    int mostFrequent(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        int leader = nums[0];
        int most = 0;
        int run = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            run = i > 0 && nums[i] == nums[i - 1] ? run + 1 : 1;
            if (run > most) {
                most = run;
                leader = nums[i];
            }
        }
        return leader;
    }
};
```

```javascript
function mostFrequent(nums) {
  nums.sort((a, b) => a - b);
  let leader = nums[0];
  let most = 0;
  let run = 0;
  for (let i = 0; i < nums.length; i++) {
    run = i > 0 && nums[i] === nums[i - 1] ? run + 1 : 1;
    if (run > most) {
      most = run;
      leader = nums[i];
    }
  }
  return leader;
}
```

</CodeTabs>

This changes the order of the caller's list. If they still need it, sort a copy.

## Brute force solution

This is the version with a loop inside a loop. Nested loops over the same list are a sign that the time is O(n²) and that there is probably a better way.

<CodeTabs name="brute-force">

```python
class Solution:
    def mostFrequent(self, nums: List[int]) -> int:
        leader = nums[0]
        most = 0
        for candidate in nums:
            count = 0
            for num in nums:
                if num == candidate:
                    count += 1
            if count > most:
                most = count
                leader = candidate
        return leader
```

```java
class Solution {
    public int mostFrequent(int[] nums) {
        int leader = nums[0];
        int most = 0;
        for (int candidate : nums) {
            int count = 0;
            for (int num : nums) {
                if (num == candidate) {
                    count++;
                }
            }
            if (count > most) {
                most = count;
                leader = candidate;
            }
        }
        return leader;
    }
}
```

```cpp
class Solution {
public:
    int mostFrequent(vector<int>& nums) {
        int leader = nums[0];
        int most = 0;
        for (int candidate : nums) {
            int count = 0;
            for (int num : nums) {
                if (num == candidate) {
                    count++;
                }
            }
            if (count > most) {
                most = count;
                leader = candidate;
            }
        }
        return leader;
    }
};
```

```javascript
function mostFrequent(nums) {
  let leader = nums[0];
  let most = 0;
  for (const candidate of nums) {
    let count = 0;
    for (const num of nums) {
      if (num === candidate) count++;
    }
    if (count > most) {
      most = count;
      leader = candidate;
    }
  }
  return leader;
}
```

</CodeTabs>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Hash map</td><td>O(n) on average</td><td>O(u), where u is the number of different values</td><td>This is the answer to give</td></tr>
    <tr><td>Sorting</td><td>O(n log n)</td><td>Whatever the sort uses</td><td>The list is already sorted, or memory is tight</td></tr>
    <tr><td>Brute force</td><td>O(n²)</td><td>O(1)</td><td>The list is tiny</td></tr>
  </tbody>
</table>

The map holds one entry for each different value. If every value is the same, that is one entry. If every value is different, it's n entries, so the worst case is O(n) space. Looping over the list and then over the map is still O(n), because one loop finishes before the other starts.

With strings, reading a key takes longer the longer it is. Email addresses are short, so people leave that out, but say it if the keys could be long.

## Common mistakes

- **Tracking the biggest count and forgetting the value.** The question asks which value wins, so save both when a new leader appears.
- **Taking the biggest key.** In Python, `max(counts)` compares the keys and ignores the counts. Use `max(counts, key=counts.get)`.
- **Using a plain object for numbers in JavaScript.** Object keys are always strings, so you get `'3'` back when the list held `3`. A `Map` keeps the type.
- **Assuming the winner has more than half.** The most frequent value might be only a small part of the list. See the next question.
- **Leaving ties undecided.** If two values can tie, the answer depends on how your code happens to compare them. Ask for a rule.

## Questions people ask

### Is this the same as Majority Element?

No, and the difference matters. Majority Element, LeetCode 169, promises a value that fills more than half of the list. That promise lets you use the Boyer-Moore vote, which needs O(1) space. Without it the vote can be wrong. For `[1, 1, 1, 2, 2, 3, 3]` it ends on 3, but 1 is the most frequent.

### What if two values tie?

The one-pass code above returns the value that reached the highest count first. If you're asked for the smallest or largest of the tied values, compare the values when the counts are equal. If you're asked for all of them, find the highest count and then collect every key that has it.

### How do you find the top k most frequent elements?

Count the values the same way, then pick the k biggest counts. A min heap that never holds more than k entries does it in O(n log k) time. This is LeetCode 347, Top K Frequent Elements, and [heaps and priority queues](/patterns/heaps-and-priority-queues) shows the technique.

### Is there a faster way when the values are small numbers?

If you know they are whole numbers from 0 to some small limit, use an array of counts and let the value be the index. It's still O(n), and it skips the hashing. [Counting sort](/course/age-sort/walkthrough) is built on the same trick.

## What to practice next

- [Two Sum](/course/target-two-sum/walkthrough) uses a hash map to remember positions, where this one remembers counts.
- [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) stores a list for each key.
- [Hash tables](/course/hash-tables) explains why a lookup is so fast.
- [Hash table interview questions](/topics/hashtables) lists the rest, with the order to do them in.
