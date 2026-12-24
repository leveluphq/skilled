## Binary search step by step

The animation in the lesson finds its target. A search that fails is just as useful to follow, because it goes all the way to the end of the loop. Let's look for 20 in an array that doesn't have it, using the lesson's iterative code. `lower` and `upper` are the first and last positions that could still hold it.

<Steps title="Searching for 20 in a sorted array that doesn't contain it" frames={[
  { text: 'Every position is still possible, so lower is 0 and upper is 7. The middle is (0 + 7) / 2, rounded down to 3.', rows: [{ cells: [3, 8, 12, 19, 25, 31, 44, 57], indexes: true, pointers: { lower: 0, middle: 3, upper: 7 }, on: [3] }], values: { target: 20, checks: 1 } },
  { text: 'The item at index 3 is 19, which is smaller than 20. The array is sorted, so everything to its left is smaller too. Move lower to 4, one past the middle.', rows: [{ cells: [3, 8, 12, 19, 25, 31, 44, 57], indexes: true, pointers: { lower: 4, upper: 7 }, off: [0, 1, 2, 3] }], values: { target: 20, checks: 1 } },
  { text: 'The middle of 4 and 7 is 5, and the item there is 31. That is larger than 20, so 31 and everything to its right are out. Move upper to 4.', rows: [{ cells: [3, 8, 12, 19, 25, 31, 44, 57], indexes: true, pointers: { lower: 4, middle: 5, upper: 7 }, on: [5], off: [0, 1, 2, 3] }], values: { target: 20, checks: 2 } },
  { text: 'One position is left. lower, middle and upper are all 4. The loop still has to run here, which is why its condition is lower <= upper and not lower < upper.', rows: [{ cells: [3, 8, 12, 19, 25, 31, 44, 57], indexes: true, pointers: { lower: 4, middle: 4, upper: 4 }, on: [4], off: [0, 1, 2, 3, 5, 6, 7] }], values: { target: 20, checks: 3 } },
  { text: 'The item is 25, which is too large, so upper moves to 3. Now lower is past upper. Nothing is left to check, and the function returns -1.', rows: [{ cells: [3, 8, 12, 19, 25, 31, 44, 57], indexes: true, pointers: { upper: 3, lower: 4 }, off: [0, 1, 2, 3, 4, 5, 6, 7] }], values: { target: 20, result: -1 } }
]} />

Search your own list in the [binary search visualizer](/tools/binary-search-visualizer), which marks each line of the code as it runs.

Look at where `lower` stopped. Index 4 is exactly where 20 would go to keep the array sorted, between 19 and 25. That always happens when the target is missing, so returning `lower` instead of -1 solves [Search Insert Position](https://leetcode.com/problems/search-insert-position/) (LeetCode 35).

## Binary search time complexity

<table>
  <thead><tr><th>Case</th><th>Time</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Best</td><td>O(1)</td><td>The first middle item is the target</td></tr>
    <tr><td>Average</td><td>O(log n)</td><td>Half of the remaining items go away on every check</td></tr>
    <tr><td>Worst</td><td>O(log n)</td><td>The target is found last, or isn't there</td></tr>
  </tbody>
</table>

The iterative version uses O(1) extra space, because it only keeps a few numbers. The recursive version uses O(log n), because each call waits on the call stack for the next one.

O(log n) is hard to feel until you see the numbers. This is the most items each search could have to look at:

<table>
  <thead><tr><th>Items in the array</th><th>Linear search</th><th>Binary search</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>10</td><td>4</td></tr>
    <tr><td>1,000</td><td>1,000</td><td>10</td></tr>
    <tr><td>1,000,000</td><td>1,000,000</td><td>20</td></tr>
    <tr><td>1,000,000,000</td><td>1,000,000,000</td><td>30</td></tr>
  </tbody>
</table>

Every time the array gets 1,000 times bigger, binary search needs about 10 more checks.

## Binary search vs. linear search

Binary search is faster, but only on sorted data. If your array isn't sorted, sorting it takes O(n log n), which is slower than one linear search. So the choice depends on how often you search:

- **One search, unsorted data:** use a linear search. Sorting first would be more work.
- **Many searches, same data:** sort once, then use binary search each time.
- **You only need to know if a value is there:** a [hash table](/course/hash-tables) takes O(n) to build and O(1) on average for each lookup, with no sorting.
- **You need the closest value, or everything in a range:** use binary search. A hash table can't answer that.

## Built-in binary search

In an interview, ask before you use one of these, because writing the search may be the point of the question. In real code, use them.

<table>
  <thead><tr><th>Language</th><th>Function</th><th>When the target is missing</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>`bisect_left(nums, x)` from `bisect`</td><td>Always returns the position where x goes, so check `nums[i] == x` yourself</td></tr>
    <tr><td>Java</td><td>`Arrays.binarySearch(nums, x)`</td><td>Returns `-(position) - 1`</td></tr>
    <tr><td>C++</td><td>`lower_bound(begin, end, x)`</td><td>Returns an iterator to the position where x goes</td></tr>
    <tr><td>C#</td><td>`Array.BinarySearch(nums, x)`</td><td>Returns `~position`, which is negative</td></tr>
    <tr><td>Go</td><td>`slices.BinarySearch(nums, x)`</td><td>Returns the position and `false`</td></tr>
    <tr><td>Kotlin</td><td>`nums.binarySearch(x)`</td><td>Returns `-(position) - 1`</td></tr>
    <tr><td>Rust</td><td>`nums.binary_search(&x)`</td><td>Returns `Err(position)`</td></tr>
  </tbody>
</table>

JavaScript, TypeScript and Swift don't have one in their standard libraries. If the target appears several times, Python, C++ and Go give you the first one. The Java, C#, Kotlin and Rust functions may give you any of them.

## Common mistakes

- **Stopping one item early.** With `lower` and `upper` both pointing at real items, the loop is `while lower <= upper`. Write `<` and you never check the last item left. Test it by searching `[5]` for 5.
- **Not moving past the middle.** You already checked the middle item, so go to `middle + 1` or `middle - 1`. With `lower = middle`, two items are enough to loop forever. Search `[3, 8]` for 8: `lower` is 0, `upper` is 1, the middle is 0, and `lower` stays at 0.
- **Mixing two styles.** The lesson's iterative code starts `upper` at the last index and loops while `lower <= upper`. The first-match code starts `high` at the length and loops while `low < high`. Both work. Half of one and half of the other doesn't.
- **Letting the sum overflow.** With `int` indexes in Java, C# or C++, `lower + upper` can go past the largest value an `int` holds when the array has more than about a billion items. `lower + (upper - lower) / 2` gives the same middle safely.
- **Forgetting to round down in JavaScript.** `(0 + 7) / 2` is 3.5, and `array[3.5]` is `undefined`. Use `Math.floor`.
- **Searching unsorted data.** There's no error. You just get wrong answers some of the time.

## Questions people ask

### Does the array have to be sorted?

For a plain search, yes. The real rule is a bit wider: one check has to tell you which half to throw away. A rotated sorted array still allows that, and so does a list of software versions where every version after the first bad one is also bad.

### What if the target appears more than once?

The simple version returns whichever match it lands on. To get the first one, don't stop at a match. Remember it, throw away the right half, and keep looking to the left. That's what the ten-language code on this page does. [The binary search template](/patterns/binary-search) covers the first match, the last match and counting them.

### Should I write binary search with a loop or with recursion?

Use the loop unless you're asked for recursion. It's the same number of checks, it uses O(1) space, and there are fewer arguments to get wrong.

### Can you binary search a linked list?

You can, but it doesn't help. An array jumps straight to the middle item. A [linked list](/course/linked-lists) has to walk there node by node, so the search takes O(n) again.

### What's the difference between binary search and a binary search tree?

Binary search is an algorithm that runs on a sorted array. A [binary search tree](/course/binary-search-trees) is a data structure where every step down the tree rules out one side in the same way. Adding an item to a sorted array takes O(n) because the others have to shift. A balanced tree does it in O(log n).

### How do I know a problem wants binary search?

Look for sorted input, or for a required time of O(log n). The other sign is a question that asks for the smallest or largest value that works, where every value past some point works too.

## What to practice next

1. [First Bad Version](/course/first-bad-version/walkthrough) finds where a list switches from good to bad.
2. [Search in Rotated Sorted Array](/course/shifted-search/walkthrough) starts by working out which half is sorted.
3. [Search a 2D Matrix II](/course/sorted-matrix-search/walkthrough) throws away a whole row or column at a time.
4. [The binary search template](/patterns/binary-search) gives you one loop to reuse for all of these.
