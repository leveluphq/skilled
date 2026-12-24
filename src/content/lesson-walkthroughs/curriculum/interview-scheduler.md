You are given a list of intervals, each with a start and an end, in any order. Merge the ones that overlap and return what's left. For `[[1, 3], [2, 6], [8, 10]]` the answer is `[[1, 6], [8, 10]]`, because the first two share the time from 2 to 3.

The course calls this Interview Scheduler. The intervals are people's meetings, written as `{ start: 9, end: 10.5 }`, where 10.5 is 10:30. LeetCode writes each interval as a pair of whole numbers, such as `[9, 11]`.

## LeetCode 56 solution

Sort by start, then merge in one pass, in LeetCode's format.

<CodeTabs name="sort">

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort(key=lambda interval: interval[0])
        merged = []
        for start, end in intervals:
            if merged and start <= merged[-1][1]:
                merged[-1][1] = max(merged[-1][1], end)
            else:
                merged.append([start, end])
        return merged
```

```java
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] interval : intervals) {
            int[] last = merged.isEmpty() ? null : merged.get(merged.size() - 1);
            if (last != null && interval[0] <= last[1]) {
                last[1] = Math.max(last[1], interval[1]);
            } else {
                merged.add(interval.clone());
            }
        }
        return merged.toArray(new int[merged.size()][]);
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> merged;
        for (const vector<int>& interval : intervals) {
            if (!merged.empty() && interval[0] <= merged.back()[1]) {
                merged.back()[1] = max(merged.back()[1], interval[1]);
            } else {
                merged.push_back(interval);
            }
        }
        return merged;
    }
};
```

```javascript
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
```

</CodeTabs>

## How to solve Merge Intervals

First, work out what it means for two meetings to overlap. Say one runs from 0 to 4 and another from 3 to 6. The second starts at 3, before the first ends at 4, so they overlap. Together they cover 0 to 6.

Now try three: 0 to 3, 2 to 5, and 4 to 7. The first two overlap, so combine them into 0 to 5. The third starts at 4, before that combined block ends at 5, so it joins too. The result is a single block from 0 to 7. The first and third meetings don't touch each other at all. They end up together because the second one bridges them.

That's the algorithm. Walk through the meetings while tracking one combined block. **If the next meeting starts by the time the block ends, it belongs to the block.** If it ends later than the block, stretch the block to the new end.

Those examples were already in order, though. What about 0 to 3, 7 to 10, and 2 to 5? The third meeting overlaps the first, but by the time you reach it, you've moved on to the block at 7.

So put them in order first. Sort by start time, because the question at every step is "when does the next one begin?" After sorting, a meeting that starts after the block ends tells you the block is finished. Every meeting after it starts at the same time or later, so nothing can reach back.

<Steps title="Merging [8, 10], [1, 4], [2, 3], [4, 6] on a timeline from 1 to 10" frames={[
  { text: 'The intervals as given, one per row, drawn on the hours they cover. The one that starts first is in the second row.', grid: { cells: [[null, null, null, null, null, null, null, 8, 9, 10], [1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null]] } },
  { text: 'Sort them by start. Now each interval can only overlap the block being built just before it.', grid: { cells: [[1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null], [null, null, null, null, null, null, null, 8, 9, 10]] } },
  { text: 'The first interval starts the first block, from 1 to 4.', grid: { cells: [[1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null], [null, null, null, null, null, null, null, 8, 9, 10]], on: [[0,0],[0,1],[0,2],[0,3]] }, rows: [{ label: 'merged', cells: ['[1, 4]'] }] },
  { text: 'The next one starts at 2, before 4, so it overlaps. It ends at 3, which is inside the block, so the end stays at 4.', grid: { cells: [[1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null], [null, null, null, null, null, null, null, 8, 9, 10]], done: [[0,0],[0,1],[0,2],[0,3]], on: [[1,1],[1,2]] }, rows: [{ label: 'merged', cells: ['[1, 4]'] }] },
  { text: 'The next one starts at 4, exactly where the block ends. Touching counts as overlapping, so the block stretches to 6.', grid: { cells: [[1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null], [null, null, null, null, null, null, null, 8, 9, 10]], done: [[0,0],[0,1],[0,2],[0,3],[1,1],[1,2]], on: [[2,3],[2,4],[2,5]] }, rows: [{ label: 'merged', cells: ['[1, 6]'] }] },
  { text: 'The last one starts at 8, after the block ends at 6. There is a gap, so the first block is finished and a new one begins. The answer is [1, 6] and [8, 10].', grid: { cells: [[1, 2, 3, 4, null, null, null, null, null, null], [null, 2, 3, null, null, null, null, null, null, null], [null, null, null, 4, 5, 6, null, null, null, null], [null, null, null, null, null, null, null, 8, 9, 10]], done: [[0,0],[0,1],[0,2],[0,3],[1,1],[1,2],[2,3],[2,4],[2,5]], on: [[3,7],[3,8],[3,9]] }, rows: [{ label: 'merged', cells: ['[1, 6]', '[8, 10]'] }] }
]} />

Two cases are easy to miss, and both are in that example:

- **One interval sits inside another.** Merging `[1, 4]` with `[2, 3]` has to keep the end at 4. That's why the code takes the larger of the two ends.
- **Two intervals touch.** `[1, 4]` and `[4, 6]` become `[1, 6]`. That's why the comparison is `<=` and not `<`.

## Merge intervals without sorting

You can also build the answer one interval at a time. Keep a list of blocks that don't overlap. For each new interval, go through that list. Any block that overlaps the new interval gets absorbed into it, and the rest are kept. Then add the new, possibly bigger, interval to the list.

This is the brute force answer. Every interval can be compared with every block, so it takes O(n²) time. It's still useful to know, because it never needs to see all the intervals up front. If they arrive one by one and you need the merged list after each, sorting everything again every time would be more work.

<CodeTabs name="one-at-a-time">

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        merged = []
        for start, end in intervals:
            apart = []
            for block in merged:
                if block[1] < start or end < block[0]:
                    apart.append(block)
                else:
                    start = min(start, block[0])
                    end = max(end, block[1])
            apart.append([start, end])
            merged = apart
        return merged
```

```java
class Solution {
    public int[][] merge(int[][] intervals) {
        List<int[]> merged = new ArrayList<>();
        for (int[] interval : intervals) {
            int start = interval[0];
            int end = interval[1];
            List<int[]> apart = new ArrayList<>();
            for (int[] block : merged) {
                if (block[1] < start || end < block[0]) {
                    apart.add(block);
                } else {
                    start = Math.min(start, block[0]);
                    end = Math.max(end, block[1]);
                }
            }
            apart.add(new int[] {start, end});
            merged = apart;
        }
        return merged.toArray(new int[merged.size()][]);
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        vector<vector<int>> merged;
        for (const vector<int>& interval : intervals) {
            int start = interval[0];
            int end = interval[1];
            vector<vector<int>> apart;
            for (const vector<int>& block : merged) {
                if (block[1] < start || end < block[0]) {
                    apart.push_back(block);
                } else {
                    start = min(start, block[0]);
                    end = max(end, block[1]);
                }
            }
            apart.push_back({start, end});
            merged = apart;
        }
        return merged;
    }
};
```

```javascript
function merge(intervals) {
  let merged = [];
  for (let [start, end] of intervals) {
    const apart = [];
    for (const block of merged) {
      if (block[1] < start || end < block[0]) {
        apart.push(block);
      } else {
        start = Math.min(start, block[0]);
        end = Math.max(end, block[1]);
      }
    }
    apart.push([start, end]);
    merged = apart;
  }
  return merged;
}
```

</CodeTabs>

The blocks come out in no particular order, so sort them at the end if the order matters.

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Sort, then merge</td><td>O(n log n)</td><td>O(n)</td><td>You have all the intervals. The expected answer</td></tr>
    <tr><td>One at a time</td><td>O(n²)</td><td>O(n)</td><td>Intervals keep arriving and you need the result after each one</td></tr>
  </tbody>
</table>

In the first approach, sorting is the slow part. The merge itself looks at each interval once, which is O(n). If the input is already sorted by start, you can skip the sort and the whole thing is O(n).

The O(n) space is the list you return, which holds all n intervals when none of them overlap. The sort may need some memory of its own too. That depends on the language: up to O(n) in Python and in Java's sort for objects, and O(log n) in C++.

## Common mistakes

- **Setting the end to the new interval's end.** For `[1, 10]` and `[2, 3]` that shrinks the block to `[1, 3]`. Take the larger end.
- **Comparing with the previous interval instead of the last block.** In `[1, 10], [2, 3], [4, 5]`, the last two don't overlap each other, but both are inside `[1, 10]`. Compare with the end of the block you're building.
- **Skipping the sort.** Overlapping intervals can be far apart in the input, and one pass would miss them.
- **Calling `sort()` with no comparator in JavaScript.** It compares the intervals as text, so `[10, 11]` comes before `[9, 12]`. Pass `(a, b) => a[0] - b[0]`.
- **Changing the caller's data by accident.** All four sorted versions above reorder the input array. Copy it first if someone else still needs the original order.

## Questions people ask

### Do intervals that only touch count as overlapping?

In LeetCode 56 and in the course, yes: `[1, 4]` and `[4, 5]` become `[1, 5]`. In real scheduling, back-to-back meetings may be separate things. If so, change `<=` to `<`. Ask before you write the comparison.

### Can I sort by end instead of start?

Not with this loop. Take `[2, 3], [5, 6], [1, 10]`, which is sorted by end. You would finish two blocks and then meet an interval that covers both. Sorting by end works if you walk from the back and compare starts, which is the same algorithm in a mirror.

### Can it be done in place?

Yes, apart from whatever the sort uses. After sorting, keep an index for the last finished block and write merged blocks over the front of the input. The result never has more intervals than the input, so you never write over one you haven't read.

### How do I find the free time between meetings?

Merge everyone's meetings, then look at the gaps. Each gap runs from the end of one block to the start of the next. That's the reason for merging in the course's story: it shows when the whole team is free.

### How is this different from Meeting Rooms II?

Meeting Rooms II (LeetCode 253) asks how many meetings overlap at once, and merging throws that number away. Go through all the starts and ends in time order instead. Add 1 at a start, subtract 1 at an end, and remember the highest count. An end at the same time as a start goes first, since the room is free again.

### What about Insert Interval?

In LeetCode 57 the intervals are already sorted and don't overlap, and you add one more. Keep the ones that end before it, absorb the ones that overlap it, then keep the rest. That's one O(n) pass with no sort.

## What to practice next

- [Sorting algorithms](/course/sorting) explains where the O(n log n) comes from.
- [Greedy algorithms](/patterns/greedy-algorithms) has more problems where sorting first makes each choice easy.
- [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) merges in one pass, with input that's already in order.
- [Age Sort](/course/age-sort/walkthrough) sorts faster than O(n log n) by counting.
