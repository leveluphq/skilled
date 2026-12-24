## Inserting into an array, step by step

The code above calls a built-in insert, which hides the work. Here is what it does for you when the array has a free slot at the end.

<Steps title="Inserting 6 at index 1" frames={[
  { text: 'We want 6 at index 1, but 8 is already there. The only free slot is at the end, at index 3.', rows: [{ cells: [4, 8, 12, ''], indexes: true, on: [1] }] },
  { text: 'Start from the back, so we never overwrite something we still need. Copy 12 from index 2 to index 3.', rows: [{ cells: [4, 8, 12, 12], indexes: true, on: [3], off: [2] }] },
  { text: 'Copy 8 from index 1 to index 2.', rows: [{ cells: [4, 8, 8, 12], indexes: true, on: [2], off: [1], done: [3] }] },
  { text: 'Now index 1 is free to use, so write 6 there.', rows: [{ cells: [4, 6, 8, 12], indexes: true, on: [1], done: [2, 3] }] },
  { text: 'Two items had to move. Inserting at index 0 would have moved all three. Adding at the end would have moved none.', rows: [{ cells: [4, 6, 8, 12], indexes: true, done: [0, 1, 2, 3] }] }
]} />

That last step is why inserting is O(n) while pushing to the end is O(1). Deleting works the same way in the other direction: start at the gap and move each later item back by one.

## Array vs. linked list

An array keeps its items side by side in one block of memory. A linked list keeps each item in its own node, anywhere in memory, and every node points to the next one. Each is fast where the other is slow.

<table>
  <thead><tr><th>What you want to do</th><th>Array</th><th>Linked list</th></tr></thead>
  <tbody>
    <tr><td>Get the item at an index</td><td>O(1)</td><td>O(n), because you walk there from the head</td></tr>
    <tr><td>Find a value</td><td>O(n), or O(log n) if it's sorted</td><td>O(n)</td></tr>
    <tr><td>Add or remove at the start</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Add at the end</td><td>O(1) on average</td><td>O(1) with a tail pointer, O(n) without</td></tr>
    <tr><td>Remove from the end</td><td>O(1)</td><td>O(1) if doubly linked with a tail pointer, O(n) if not</td></tr>
    <tr><td>Insert or delete in the middle</td><td>O(n) to shift the items after it</td><td>O(n) to walk there, then O(1)</td></tr>
    <tr><td>Extra memory</td><td>Some unused slots at the end</td><td>One or two pointers for every item</td></tr>
  </tbody>
</table>

Use an array unless you have a reason not to. Even when the Big O is the same, an array is usually faster in practice. Its items sit next to each other, so the processor loads several of them at once.

A [linked list](/course/linked-lists) is the better choice when you keep adding and removing at the front, or when you already hold a node and need to take it out without moving anything else.

## Arrays in each language

"Array" and "list" mean different things in different languages. This is what to reach for in each one.

<table>
  <thead><tr><th>Language</th><th>Grows as you add items</th><th>Fixed size</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>`list`</td><td>`tuple`, which can't be changed at all</td></tr>
    <tr><td>JavaScript and TypeScript</td><td>`Array`</td><td>Typed arrays such as `Int32Array`</td></tr>
    <tr><td>Java</td><td>`ArrayList`</td><td>`int[]`, `String[]`</td></tr>
    <tr><td>C++</td><td>`std::vector`</td><td>`std::array`, `int values[20]`</td></tr>
    <tr><td>C#</td><td>`List<T>`</td><td>`int[]`, `string[]`</td></tr>
    <tr><td>Go</td><td>Slice, `[]int`</td><td>Array, `[20]int`</td></tr>
    <tr><td>Kotlin</td><td>`MutableList`</td><td>`IntArray`, `Array<T>`</td></tr>
    <tr><td>Swift</td><td>`Array`</td><td>`InlineArray`, from Swift 6.2</td></tr>
    <tr><td>Rust</td><td>`Vec<T>`</td><td>`[i32; 20]`</td></tr>
  </tbody>
</table>

## Array techniques for interviews

Most array questions have a slow answer with two nested loops. These are the usual ways to get it down to one:

- **[Two pointers](/patterns/two-pointers).** Start at both ends of a sorted array and move inward, or use one index to read and another to write when you change an array in place.
- **[Sliding window](/patterns/sliding-window).** Use it for the best or longest run of items next to each other. Move the two ends of the run instead of starting over.
- **[Prefix sums](/patterns/prefix-sums).** Save running totals once, and then the sum of any range is a single subtraction.
- **[Hash table](/course/hash-tables).** Remember what you've already seen, so you don't have to search the array again.
- **Sort it first.** That costs O(n log n), and it puts equal and nearby values next to each other. It also lets you use [binary search](/course/searching-and-binary-search).

## Common mistakes

- **Going one past the end.** The last index is `length - 1`. A loop that runs while `i <= length` reads a slot that isn't there. Java and Python raise an error, JavaScript gives you `undefined`, and C++ may hand you whatever is in that memory.
- **Removing from the front in a loop.** `pop(0)` in Python and `shift()` in JavaScript can move every remaining item. Do that n times and one loop has become O(n²). Move an index forward instead, or use a queue.
- **Deleting while looping forward.** When you remove index 2, the item at index 3 slides into its place and your loop skips it. Loop backward, or build a new array with the items you want to keep.
- **Copying the name instead of the array.** After `b = a`, both names point to the same array in Python, JavaScript, and Java, so a change to one shows up in the other. Make a real copy with `a[:]`, `[...a]`, or `a.clone()`.
- **Making a grid out of one row.** `[[0] * 3] * 3` in Python and `new Array(3).fill([])` in JavaScript put the same row in all three places. Build each row separately.
- **Sorting numbers in JavaScript without a comparison function.** `[10, 9, 1].sort()` gives `[1, 10, 9]`, because it compares the values as text. Use `sort((a, b) => a - b)`.

## Questions people ask

### Why do array indexes start at 0?

An index is the distance from the start of the array. The first item is at the start, so its distance is 0. That keeps the lookup to one small calculation: the address of `arr[i]` is the start address plus `i` times the size of one item. With 4-byte integers starting at address 1000, `arr[3]` is at 1000 + 3 × 4 = 1012.

### Is a Python list an array?

Yes. A Python `list` is a dynamic array. Its slots hold references that point to your objects, which is why one list can mix numbers and strings. Looking up an index is O(1), and appending is O(1) on average.

### What's the difference between an array and a list?

It depends on the language. In Python, a list is a dynamic array. In Java, `List` describes what a list can do, and you choose `ArrayList` (an array inside) or `LinkedList`. In C++, `std::list` is a doubly linked list. When an interviewer says "list", ask which one they mean.

### When should I use a hash table instead of an array?

Use a [hash table](/course/hash-tables) when you look things up by something other than position, such as a name or an ID, or when you keep asking "have I seen this before?" Searching an unsorted array is O(n) every time, and a hash table answers in O(1) on average. If the keys are small whole numbers, an array indexed by the number does the same job with less memory.

## What to practice next

1. [Implement an array](/course/implement-an-array) to see how one grows when it runs out of room.
2. [Best Time to Buy and Sell Stock](/course/best-time-to-buy-and-sell-stock/walkthrough) solves it in one pass by remembering one number.
3. [Product of Array Except Self](/course/product-array/walkthrough) works from both ends without dividing.
4. [Spiral Matrix](/course/walk-a-matrix/walkthrough) and [Valid Sudoku](/course/valid-sudoku-board/walkthrough) make you comfortable with rows and columns.
5. [Array interview questions](/topics/arrays) has the full list.
