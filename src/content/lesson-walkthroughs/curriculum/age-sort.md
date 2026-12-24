You work for a store that gets millions of orders a day, and each order has a customer's age. Return all the ages in ascending order. Every age is a whole number from 0 to 100, and repeated ages stay in the result. For `[33, 25, 99, 33, 50, 42]`, the answer is `[25, 33, 33, 42, 50, 99]`.

This is the problem that **counting sort** solves. Counting sort is a sorting algorithm for whole numbers in a small range. It counts how many times each value appears, then writes the values back out in order.

## How counting sort works

You may be tempted to call your language's built-in sort and return the result. That takes O(n log n) time, and it's a fine first answer. But think about what makes this data different.

There are only 101 possible ages, from 0 to 100. Even with millions of orders, everyone falls into one of those 101 groups.

<Picture src="/images/age-buckets.png" alt="A bar chart of how often each age appears in 33, 25, 99, 33, 50, 42, 33, 26, 25, 33, 50. Age 25 appears twice, 26 once, 33 four times, 42 once, 50 twice, and 99 once." width={1500} height={794} />

Now imagine we have 5 orders:

<table>
  <thead><tr><th>Customer</th><th>Age</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>35</td></tr>
    <tr><td>B</td><td>20</td></tr>
    <tr><td>C</td><td>35</td></tr>
    <tr><td>D</td><td>40</td></tr>
    <tr><td>E</td><td>35</td></tr>
  </tbody>
</table>

The output is `[20, 35, 35, 35, 40]`. Three customers are 35, and it doesn't matter which 35 belongs to whom. All we need to know is that there are three of them. So the counts are enough to build the answer: one 20, three 35s, one 40.

That gives us two steps:

1. **Count.** Make an array with one slot for each possible age, all starting at 0. Go through the input and add 1 to the slot for each age.
2. **Write the values out.** Go through the slots from the lowest age to the highest. Write each age as many times as it was counted.

We never compare one age with another. The slots are already in order, so the output is too.

<Steps title="Counting sort on values from 0 to 4" frames={[
  { text: 'The values can only be 0 to 4, so make five counts, one for each value. They all start at 0.', rows: [{ label: 'Input', cells: [4,1,3,1,4,1] }, { label: 'Counts', cells: [0,0,0,0,0], indexes: true }] },
  { text: 'Read the first value, 4. Add 1 to the count in slot 4.', rows: [{ label: 'Input', cells: [4,1,3,1,4,1], on: [0] }, { label: 'Counts', cells: [0,0,0,0,1], indexes: true, on: [4] }] },
  { text: 'Read the next value, 1. Add 1 to the count in slot 1.', rows: [{ label: 'Input', cells: [4,1,3,1,4,1], on: [1], done: [0] }, { label: 'Counts', cells: [0,1,0,0,1], indexes: true, on: [1] }] },
  { text: 'Read the rest the same way. There are three 1s, one 3 and two 4s.', rows: [{ label: 'Input', cells: [4,1,3,1,4,1], done: [0,1,2,3,4,5] }, { label: 'Counts', cells: [0,3,0,1,2], indexes: true }] },
  { text: 'Now walk through the slots in order. Slot 0 has a count of 0, so write nothing.', rows: [{ label: 'Counts', cells: [0,3,0,1,2], indexes: true, on: [0] }, { label: 'Output', cells: ['','','','','',''] }] },
  { text: 'Slot 1 has a count of 3, so write 1 three times.', rows: [{ label: 'Counts', cells: [0,3,0,1,2], indexes: true, on: [1], done: [0] }, { label: 'Output', cells: [1,1,1,'','',''], on: [0,1,2] }] },
  { text: 'Slot 2 has a count of 0, so write nothing. Slot 3 has a count of 1, so write 3 once.', rows: [{ label: 'Counts', cells: [0,3,0,1,2], indexes: true, on: [3], done: [0,1,2] }, { label: 'Output', cells: [1,1,1,3,'',''], on: [3], done: [0,1,2] }] },
  { text: 'Slot 4 has a count of 2, so write 4 twice. Every count is used up and the output is sorted.', rows: [{ label: 'Counts', cells: [0,3,0,1,2], indexes: true, on: [4], done: [0,1,2,3] }, { label: 'Output', cells: [1,1,1,3,4,4], on: [4,5], done: [0,1,2,3] }] }
]} />

Here is the same idea animated with 13 values.

<Picture src="/images/bucket-sort.gif" alt="Animation of counting sort. Thirteen bars with values from 2 to 9 drop one by one into slots numbered 1 to 9, and a count under each slot goes up. The bars then come back out in order." width={800} height={649} maxWidth={500} credit="VisuAlgo" />

## Counting sort for any range of whole numbers

The code at the top of this page knows the ages run from 0 to 100. If you don't know the range, find the smallest and largest values first. Then slot 0 stands for the smallest value, which also makes negative numbers work.

<CodeTabs name="any-range">

```python
class Solution:
    def countingSort(self, values: List[int]) -> List[int]:
        if not values:
            return []
        smallest, largest = min(values), max(values)
        counts = [0] * (largest - smallest + 1)
        for value in values:
            counts[value - smallest] += 1

        result = []
        for slot, count in enumerate(counts):
            result.extend([slot + smallest] * count)
        return result
```

```java
class Solution {
    public int[] countingSort(int[] values) {
        if (values.length == 0) {
            return new int[0];
        }
        int smallest = values[0];
        int largest = values[0];
        for (int value : values) {
            smallest = Math.min(smallest, value);
            largest = Math.max(largest, value);
        }

        int[] counts = new int[largest - smallest + 1];
        for (int value : values) {
            counts[value - smallest]++;
        }

        int[] result = new int[values.length];
        int next = 0;
        for (int slot = 0; slot < counts.length; slot++) {
            for (int i = 0; i < counts[slot]; i++) {
                result[next++] = slot + smallest;
            }
        }
        return result;
    }
}
```

```cpp
class Solution {
public:
    vector<int> countingSort(vector<int>& values) {
        if (values.empty()) {
            return {};
        }
        int smallest = *min_element(values.begin(), values.end());
        int largest = *max_element(values.begin(), values.end());

        vector<int> counts(largest - smallest + 1, 0);
        for (int value : values) {
            counts[value - smallest]++;
        }

        vector<int> result;
        result.reserve(values.size());
        for (int slot = 0; slot < (int)counts.size(); slot++) {
            result.insert(result.end(), counts[slot], slot + smallest);
        }
        return result;
    }
};
```

```javascript
function countingSort(values) {
  if (values.length === 0) return [];
  let smallest = values[0];
  let largest = values[0];
  for (const value of values) {
    smallest = Math.min(smallest, value);
    largest = Math.max(largest, value);
  }

  const counts = new Array(largest - smallest + 1).fill(0);
  for (const value of values) counts[value - smallest]++;

  const result = [];
  for (let slot = 0; slot < counts.length; slot++) {
    for (let i = 0; i < counts[slot]; i++) result.push(slot + smallest);
  }
  return result;
}
```

</CodeTabs>

Check the range before you use this. If the values are 1 and 1,000,000,000, it makes a billion counts to sort two numbers.

## Stable counting sort

The simple version only works when a value is all there is to sort. If each age belongs to a customer, writing out "three 35s" loses the names.

To keep the whole record, use the counts to work out where each age starts in the output. With one 20, three 35s and one 40, the 20 goes at index 0, the 35s start at index 1, and the 40s start at index 4. Each start is the number of customers who are younger.

Then go through the input again. Put each customer at the start for their age, and move that start up by one for the next customer with the same age.

<Steps title="Sorting customers by age" frames={[
  { text: 'One customer is 20, three are 35 and one is 40. So the 20s start at index 0, the 35s at index 1 and the 40s at index 4.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'] }, { label: 'Output', cells: ['','','','',''], indexes: true }], values: { '20s': 0, '35s': 1, '40s': 4 } },
  { text: 'A is 35. The next spot for a 35 is index 1, so A goes there. The next 35 will go to index 2.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'], on: [0] }, { label: 'Output', cells: ['','A 35','','',''], indexes: true, on: [1] }], values: { '20s': 0, '35s': 2, '40s': 4 } },
  { text: 'B is 20, so B goes to index 0.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'], on: [1], done: [0] }, { label: 'Output', cells: ['B 20','A 35','','',''], indexes: true, on: [0], done: [1] }], values: { '20s': 1, '35s': 2, '40s': 4 } },
  { text: 'C is 35, so C goes to index 2, right after A.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'], on: [2], done: [0,1] }, { label: 'Output', cells: ['B 20','A 35','C 35','',''], indexes: true, on: [2], done: [0,1] }], values: { '20s': 1, '35s': 3, '40s': 4 } },
  { text: 'D is 40, so D goes to index 4.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'], on: [3], done: [0,1,2] }, { label: 'Output', cells: ['B 20','A 35','C 35','','D 40'], indexes: true, on: [4], done: [0,1,2] }], values: { '20s': 1, '35s': 3, '40s': 5 } },
  { text: 'E is 35, so E goes to index 3. Everyone is in order of age, and A, C and E are still in the order they came in.', rows: [{ label: 'Input', cells: ['A 35','B 20','C 35','D 40','E 35'], on: [4], done: [0,1,2,3] }, { label: 'Output', cells: ['B 20','A 35','C 35','E 35','D 40'], indexes: true, on: [3], done: [0,1,2,4] }], values: { '20s': 1, '35s': 4, '40s': 5 } }
]} />

A sort is called **stable** when equal items keep the order they came in, like A, C and E here. In this code each person is a pair of `[age, id]`.

<CodeTabs name="stable">

```python
class Solution:
    def sortByAge(self, people: List[List[int]]) -> List[List[int]]:
        counts = [0] * 101
        for age, _ in people:
            counts[age] += 1

        # Turn each count into the index where that age starts.
        next_index = [0] * 101
        for age in range(1, 101):
            next_index[age] = next_index[age - 1] + counts[age - 1]

        result = [None] * len(people)
        for person in people:
            age = person[0]
            result[next_index[age]] = person
            next_index[age] += 1
        return result
```

```java
class Solution {
    public int[][] sortByAge(int[][] people) {
        int[] counts = new int[101];
        for (int[] person : people) {
            counts[person[0]]++;
        }

        // Turn each count into the index where that age starts.
        int[] nextIndex = new int[101];
        for (int age = 1; age <= 100; age++) {
            nextIndex[age] = nextIndex[age - 1] + counts[age - 1];
        }

        int[][] result = new int[people.length][];
        for (int[] person : people) {
            result[nextIndex[person[0]]++] = person;
        }
        return result;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> sortByAge(vector<vector<int>>& people) {
        vector<int> counts(101, 0);
        for (auto& person : people) {
            counts[person[0]]++;
        }

        // Turn each count into the index where that age starts.
        vector<int> nextIndex(101, 0);
        for (int age = 1; age <= 100; age++) {
            nextIndex[age] = nextIndex[age - 1] + counts[age - 1];
        }

        vector<vector<int>> result(people.size());
        for (auto& person : people) {
            result[nextIndex[person[0]]++] = person;
        }
        return result;
    }
};
```

```javascript
function sortByAge(people) {
  const counts = new Array(101).fill(0);
  for (const [age] of people) counts[age]++;

  // Turn each count into the index where that age starts.
  const nextIndex = new Array(101).fill(0);
  for (let age = 1; age <= 100; age++) {
    nextIndex[age] = nextIndex[age - 1] + counts[age - 1];
  }

  const result = new Array(people.length);
  for (const person of people) {
    const age = person[0];
    result[nextIndex[age]] = person;
    nextIndex[age]++;
  }
  return result;
}
```

</CodeTabs>

Many textbooks store where each group ends instead of where it starts, and then go through the input backwards. The result is the same.

## Counting sort time complexity

Call the number of items n and the number of possible values k. Here k is 101.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Counting sort</td><td>O(n + k)</td><td>O(k) for the counts</td><td>You only need the values, and k is small</td></tr>
    <tr><td>Stable counting sort</td><td>O(n + k)</td><td>O(n + k)</td><td>You are sorting whole records, or equal items must keep their order</td></tr>
    <tr><td>Built-in sort</td><td>O(n log n)</td><td>Depends on the language</td><td>The range is large or unknown, or the values aren't whole numbers</td></tr>
  </tbody>
</table>

Counting reads each of the n items once. Writing the output visits each of the k slots once and writes n items in total. That adds up to O(n + k), and it's the same in the best, average and worst case, because the order of the input makes no difference.

The loop inside a loop can look like O(n × k) or O(n²). It isn't, because the inner loop runs once per item in the output. Across all the slots, that's n times.

For ages, k never changes, so you can call it O(n) time. The counts take constant space, and the list you return takes O(n). Say which of the two you mean when an interviewer asks about space.

With a million ages, that is about a million steps to count and a million to write. Sorting by comparing takes around 20 million comparisons, since log₂ of a million is about 20.

## Counting sort vs. radix sort vs. bucket sort

All three put items into groups instead of comparing every item with others. They differ in what a group stands for.

<table>
  <thead><tr><th></th><th>Counting sort</th><th>Radix sort</th><th>Bucket sort</th></tr></thead>
  <tbody>
    <tr><td>One group holds</td><td>One exact value</td><td>One digit, one position at a time</td><td>A range of values</td></tr>
    <tr><td>How it sorts</td><td>Counts each value</td><td>Runs a stable sort on each digit, from the last digit to the first</td><td>Sorts inside each bucket, then joins the buckets</td></tr>
    <tr><td>Time</td><td>O(n + k)</td><td>O(d × (n + b))</td><td>O(n + b) on average if the values are spread evenly, O(n²) at worst with insertion sort inside the buckets</td></tr>
    <tr><td>Extra space</td><td>O(k), or O(n + k) if stable</td><td>O(n + b)</td><td>O(n + b)</td></tr>
    <tr><td>Best for</td><td>Whole numbers in a small range</td><td>Whole numbers in a large range, or strings of the same length</td><td>Values spread evenly over a range, such as decimals from 0 to 1</td></tr>
  </tbody>
</table>

Here k is the number of possible values, d is the number of digits, and b is the number of groups: 10 for decimal digits in radix sort, or the number of buckets in bucket sort. The bucket sort average also assumes about one bucket per item.

**Radix sort is counting sort used once per digit.** Take `[53, 21, 43, 51, 22]`. Sorting by the last digit gives `[21, 51, 22, 53, 43]`. Sorting that by the first digit gives `[21, 22, 43, 51, 53]`. It only works because each pass is stable: 51 stays ahead of 53 in the second pass because the first pass put it there.

This is how you get past counting sort's limit. A 32-bit number has over 4 billion possible values, which is far too many counts. Split it into four bytes, and radix sort needs four passes with 256 counts each.

**Bucket sort** is the right idea when values can't be used as an index, such as 0.42 or 7.13. Each bucket covers a range, so it can hold different values, and you still have to sort inside it. If every bucket covers exactly one value, there is nothing left to sort, and you have counting sort. That's why you may see this solution called bucket sort, as it is in the course's own explanation.

## Common mistakes

- **Making 100 slots instead of 101.** Ages 0 to 100 are 101 values. With 100 slots, the age 100 has nowhere to go.
- **Using a set.** A set tells you which ages appear but not how often, so the repeated ones disappear.
- **Using a value as an index when it can't be one.** A negative age or 35.5 has no slot. In Python, `counts[-1]` doesn't fail. It adds to the last slot, and -1 comes out as 100.
- **Forgetting how big the range is.** Counting sort is slow and heavy when k is much larger than n. Ask for the range before you suggest it.
- **Going backwards with start positions.** If you store where each group starts, go through the input forwards. If you store where each group ends, go backwards. Mixing the two reverses equal items.
- **Trusting JavaScript's default sort.** If you do use the built-in one, `[33, 4, 100].sort()` gives `[100, 33, 4]`, because it compares the numbers as text. Pass `(a, b) => a - b`.

## Questions people ask

### Is counting sort stable?

It can be. The version that places each record at the next open spot for its value is stable. The version that only counts and writes values back out has no records to keep in order, so the question doesn't apply to it.

### How can counting sort beat O(n log n)?

The O(n log n) limit is for sorts that work by comparing two items at a time. Counting sort doesn't put items in order by comparing them. It uses each value as an index, which only works because the values are whole numbers in a limited range.

### Is counting sort in place?

No. It needs the array of counts, and the stable version needs a second array for the output. With only numbers to sort, you can write the result back over the input, but you still need the counts.

### When should I not use counting sort?

Skip it when the range is much larger than the number of items, when the range isn't known, or when the values are decimals or long strings. Use the built-in sort there, or radix sort for large whole numbers.

### Which LeetCode problems use counting sort?

Sort Colors (75) has only the values 0, 1 and 2. Height Checker (1051) has heights from 1 to 100. Relative Sort Array (1122) has values from 0 to 1,000. In each one, the small range in the constraints is the hint.

## What to practice next

- [Most Frequent Element](/course/catch-the-hacker/walkthrough) also counts values first, then uses the counts to answer.
- [Merge Intervals](/course/interview-scheduler/walkthrough) needs an ordinary sort, because the values can be anything.
- [Sorting algorithms](/course/sorting) covers merge sort, quick sort and the others.
- [Big O cheat sheet](/reference/big-o-cheat-sheet) puts the cost of every common sort in one table.
