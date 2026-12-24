## Storing and finding a key, step by step

Let's build a small inventory with 5 buckets. Our hash function adds up the number behind each letter, then takes the remainder after dividing by 5. That gives us a bucket from 0 to 4.

<Steps title="A collision in a table with 5 buckets" frames={[
  { text: 'Store tea with the value 3. Its letters add up to 116 + 101 + 97 = 314, and 314 % 5 is 4. It goes in bucket 4.', rows: [{ label: '0', cells: [''] }, { label: '1', cells: [''] }, { label: '2', cells: [''] }, { label: '3', cells: [''] }, { label: '4', cells: ['tea: 3'], on: [0] }], values: { hash: '314 % 5 = 4' } },
  { text: 'Store egg with the value 12. Its letters add up to 307, and 307 % 5 is 2. Bucket 2 is empty, so it goes straight in.', rows: [{ label: '0', cells: [''] }, { label: '1', cells: [''] }, { label: '2', cells: ['egg: 12'], on: [0] }, { label: '3', cells: [''] }, { label: '4', cells: ['tea: 3'] }], values: { hash: '307 % 5 = 2' } },
  { text: 'Store rice with the value 7. Its letters add up to 419, and 419 % 5 is 4. That is the same bucket as tea, so we have a collision.', rows: [{ label: '0', cells: [''] }, { label: '1', cells: [''] }, { label: '2', cells: ['egg: 12'] }, { label: '3', cells: [''] }, { label: '4', cells: ['tea: 3'], on: [0] }], values: { hash: '419 % 5 = 4' } },
  { text: 'Nothing is overwritten. Rice is not the same key as tea, so it is added next to it in bucket 4.', rows: [{ label: '0', cells: [''] }, { label: '1', cells: [''] }, { label: '2', cells: ['egg: 12'] }, { label: '3', cells: [''] }, { label: '4', cells: ['tea: 3', 'rice: 7'], on: [1] }], values: { hash: '419 % 5 = 4' } },
  { text: 'Now look up rice. The hash sends us to bucket 4. The first key there is tea, which is not a match, so keep going.', rows: [{ label: '0', cells: [''] }, { label: '1', cells: [''] }, { label: '2', cells: ['egg: 12'] }, { label: '3', cells: [''] }, { label: '4', cells: ['tea: 3', 'rice: 7'], on: [0] }], values: { 'looking for': 'rice' } },
  { text: 'The second key is rice. Return 7. We checked 2 keys and never touched the other buckets.', rows: [{ label: '0', cells: [''], off: [0] }, { label: '1', cells: [''], off: [0] }, { label: '2', cells: ['egg: 12'], off: [0] }, { label: '3', cells: [''], off: [0] }, { label: '4', cells: ['tea: 3', 'rice: 7'], off: [0], done: [1] }], values: { 'looking for': 'rice', found: 7 } }
]} />

The [hash table visualizer](/tools/hash-table-visualizer) does this with any word you type, so you can cause a collision yourself.

This is why the table has to store the key along with the value. Without it, there would be no way to tell whether 3 or 7 belongs to rice.

## Hash map vs. hash table

They're the same data structure. "Hash table" is the name used in textbooks, and "hash map" is the name many languages use. If an interviewer says either one, they mean key-value pairs with fast lookups.

Java is the exception, because it has two classes with those names, `HashMap` and `Hashtable`. Use `HashMap`.

<table>
  <thead><tr><th></th><th>Java `HashMap`</th><th>Java `Hashtable`</th></tr></thead>
  <tbody>
    <tr><td>Safe to share between threads</td><td>No</td><td>Yes, its methods take a lock</td></tr>
    <tr><td>Speed in one thread</td><td>Faster</td><td>Slower, because of the locks</td></tr>
    <tr><td>`null`</td><td>One `null` key and any number of `null` values</td><td>Not allowed for keys or values</td></tr>
    <tr><td>Should you use it?</td><td>Yes</td><td>No. Java's own documentation recommends `HashMap`, or `ConcurrentHashMap` when threads share it</td></tr>
  </tbody>
</table>

A **hash set** is a hash table that only keeps the keys. Use it when the question is "have I seen this?" and there's no value to store.

## Hash tables in each language

One detail that trips people up is the order you get when you loop over the table. Only some languages keep the order you added things in.

<table>
  <thead><tr><th>Language</th><th>Hash table</th><th>Hash set</th><th>Order when you loop</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>`dict`</td><td>`set`</td><td>The order you added them for `dict`, no order for `set`</td></tr>
    <tr><td>JavaScript and TypeScript</td><td>`Map`</td><td>`Set`</td><td>The order you added them</td></tr>
    <tr><td>Java</td><td>`HashMap`</td><td>`HashSet`</td><td>No order. `LinkedHashMap` keeps the order you added them</td></tr>
    <tr><td>C++</td><td>`unordered_map`</td><td>`unordered_set`</td><td>No order. `map` is sorted, but it's a tree with O(log n) lookups</td></tr>
    <tr><td>C#</td><td>`Dictionary`</td><td>`HashSet`</td><td>No order you can rely on</td></tr>
    <tr><td>Go</td><td>`map`</td><td>`map[string]bool`</td><td>No order, and it changes from one loop to the next</td></tr>
    <tr><td>Kotlin</td><td>`mutableMapOf`</td><td>`mutableSetOf`</td><td>The order you added them</td></tr>
    <tr><td>Swift</td><td>`Dictionary`</td><td>`Set`</td><td>No order</td></tr>
    <tr><td>Rust</td><td>`HashMap`</td><td>`HashSet`</td><td>No order</td></tr>
  </tbody>
</table>

If you need the keys sorted, a hash table is the wrong tool. Sort the keys at the end, or use a [binary search tree](/course/binary-search-trees).

## Two ways to handle collisions

Our example puts every key that lands in a bucket into a list. That's called **separate chaining**. The other common way is **open addressing**: each slot holds one pair, and if your slot is taken, you try other slots until you find a free one.

<table>
  <thead><tr><th></th><th>Separate chaining</th><th>Open addressing</th></tr></thead>
  <tbody>
    <tr><td>When a slot is taken</td><td>Add the pair to that bucket's list</td><td>Try another slot, such as the next one</td></tr>
    <tr><td>Can it hold more items than slots?</td><td>Yes, the lists just get longer</td><td>No, so it has to grow before it fills up</td></tr>
    <tr><td>Deleting</td><td>Take the pair out of the list</td><td>Leave a "deleted" mark, so later searches don't stop too early</td></tr>
    <tr><td>Memory</td><td>Extra for the lists</td><td>One array, which is quick for the processor to read</td></tr>
    <tr><td>Used by</td><td>Java's `HashMap`</td><td>Python's `dict`</td></tr>
  </tbody>
</table>

You can see the code for both in [implement a hash table](/course/implement-a-hash-table).

## What is the load factor?

The load factor is how full the table is: the number of items divided by the number of buckets. With 6 items in 8 buckets it's 0.75.

The higher it gets, the more collisions you have. So a hash table sets a limit, and when you pass it, the table makes a bigger array and puts every key in its new bucket. Java's `HashMap` does this at 0.75 and roughly doubles its buckets. Python's `dict` does it at about two-thirds. C++'s `unordered_map` lets it reach 1.

That one insert is O(n), because every key has to move. It happens so rarely that inserting is still O(1) on average, for the same reason that [pushing to a dynamic array](/course/implement-an-array) is.

## What to store in the table

When you decide to use a hash table in an interview, the real question is what the key is and what the value is. These four cover most problems:

<table>
  <thead><tr><th>You need to</th><th>Key</th><th>Value</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td>Find something you passed earlier</td><td>The item</td><td>Its index</td><td>[Two Sum](/course/target-two-sum/walkthrough)</td></tr>
    <tr><td>Count things</td><td>The item</td><td>How many times you've seen it</td><td>[Most Frequent Element](/course/catch-the-hacker/walkthrough)</td></tr>
    <tr><td>Group things that belong together</td><td>What they share, such as their sorted letters</td><td>A list of the items</td><td>[Group Anagrams](/course/group-permutations-of-palindromes/walkthrough)</td></tr>
    <tr><td>Check for repeats</td><td>The item</td><td>None, so use a set</td><td>[Valid Sudoku](/course/valid-sudoku-board/walkthrough)</td></tr>
  </tbody>
</table>

The ten-language code above is the counting one. For `[7, 3, 7, 7]` the table ends up as 7 → 3 and 3 → 1, and a second pass over the input returns `[3, 1, 3, 3]`.

## Common mistakes

- **Treating a stored 0 as missing.** `if (map.get(key))` in JavaScript is false when the value is 0. Ask whether the key is there with `map.has(key)`, or `key in table` in Python.
- **Using a list as a key.** Python raises an error for a `list` key, so use a `tuple` or a string. In JavaScript, two arrays with the same contents are different keys in a `Map`.
- **Changing a key after you store it.** If the key's hash changes, the table looks in the wrong bucket and can't find it. This is a real risk with your own objects in Java and C#.
- **Reading a missing key in C++.** `counts[key]` adds the key with a value of 0 just because you looked. Use `find` or `count` to check first.
- **Using a plain JavaScript object for any key you're given.** Number keys turn into strings, and `obj['constructor']` finds something you never added. `Map` has neither problem.
- **Forgetting the memory.** You traded O(n) space for the speed. Say so before your interviewer asks.

## Questions people ask

### Is a Python dictionary a hash table?

Yes. A `dict` is a hash table with open addressing. Since Python 3.7 it also remembers the order you added keys in.

### What's the worst case for a hash table?

O(n), when every key lands in the same bucket and a lookup has to check them all. It takes a bad hash function or keys chosen on purpose to cause it. Java's `HashMap` limits the damage by turning a long bucket into a balanced tree, which brings the worst case down to O(log n) for keys it can put in order, such as strings.

### Why are hash table lookups O(1) if you have to read the whole key?

The O(1) counts the number of items in the table, not the length of the key. Hashing a string reads every character, so a lookup with a key of length k takes O(k) time. Keys are usually short, so people leave it out. Mention it if the keys could be long.

### When is an array better than a hash table?

When the keys are small whole numbers, or can be turned into them. To count the letters a to z, an array of 26 numbers does the job without any hashing. An array is also better when you need the items in order.

### Hash table or binary search tree?

Use a hash table when you only need to find, add, and remove by key. Use a [balanced tree](/course/binary-search-trees) when you also need the smallest key, the next larger one, or every key in order. The tree costs O(log n) for each operation.

## What to practice next

1. [Two Sum](/course/target-two-sum/walkthrough) is the classic first hash table question.
2. [Most Frequent Element](/course/catch-the-hacker/walkthrough) counts with one.
3. [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) is about choosing the right key.
4. [Implement a hash table](/course/implement-a-hash-table) builds one from scratch, with collisions and growing.
5. [Hash table interview questions](/topics/hashtables) has the full list.
