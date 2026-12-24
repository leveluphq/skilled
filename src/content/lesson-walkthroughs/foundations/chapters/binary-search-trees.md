## How the search code works

The code above looks for one value. At each node it compares, then goes left or right, and it never needs to come back. If it runs into an empty spot, the value isn't in the tree.

It reads the tree from an array, where the children of index `i` are at `2i + 1` and `2i + 2`. In `[8, 3, 10, 1, 6, null, 14]`, a search for 6 looks at 8, then 3, then 6. A search for 7 goes the same way, finds nothing to the right of 6, and returns false. [The full class](/course/implement-a-binary-search-tree) does the same with nodes.

## Binary tree vs. binary search tree

Every binary search tree is a binary tree. The difference is the order, and everything else follows from it.

<table>
  <thead><tr><th></th><th>Binary tree</th><th>Binary search tree</th></tr></thead>
  <tbody>
    <tr><td>Children per node</td><td>At most two</td><td>At most two</td></tr>
    <tr><td>Order of the values</td><td>None</td><td>Everything to the left is smaller, everything to the right is larger</td></tr>
    <tr><td>Finding a value</td><td>O(n). It could be anywhere</td><td>O(log n) if the tree is balanced, O(n) at worst</td></tr>
    <tr><td>Inorder traversal gives you</td><td>The values in no special order</td><td>The values in sorted order</td></tr>
    <tr><td>Smallest value</td><td>Look at every node</td><td>Keep going left until you can't</td></tr>
    <tr><td>Used for</td><td>Heaps, expressions, anything with two branches</td><td>Sorted data that keeps changing</td></tr>
  </tbody>
</table>

The rule covers whole subtrees, and that's easy to miss. Put 10 at the root, 5 on its left, and 12 on the right of the 5. The 12 is fine next to the 5, but it's on the left side of the 10, so this isn't a binary search tree. [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) is about catching that case.

## Why the insert order matters

A basic binary search tree does nothing to stay balanced. Its shape depends on the order you add the values in, so the same seven values can give you a very good tree or a very bad one.

<Steps title="The same seven values, inserted in two different orders" frames={[
  { text: 'First insert 4, 2, 6, 1, 3, 5, 7 in that order. The first value, 4, becomes the root.', tree: { nodes: [4], on: [0] } },
  { text: '2 is smaller than 4, so it goes left. 6 is larger, so it goes right.', tree: { nodes: [4, 2, 6], on: [1, 2], done: [0] } },
  { text: '1, 3, 5 and 7 fill the next row. Seven values fit in three rows.', tree: { nodes: [4, 2, 6, 1, 3, 5, 7], on: [3, 4, 5, 6], done: [0, 1, 2] } },
  { text: 'Search for 7. It is larger than 4, so go right. It is larger than 6, so go right again. You found it after looking at three nodes.', tree: { nodes: [4, 2, 6, 1, 3, 5, 7], on: [0, 2, 6], off: [1, 3, 4, 5] } },
  { text: 'Now start over and insert the same values in sorted order: 1, 2, 3, 4, 5, 6, 7. 1 is the root, and 2 goes to its right.', tree: { nodes: [1, null, 2], on: [2], done: [0] } },
  { text: '3 is larger than 1 and larger than 2, so it goes to the right of both.', tree: { nodes: [1, null, 2, null, null, null, 3], on: [6], done: [0, 2] } },
  { text: '4 does the same, and so will 5, 6 and 7. Nothing ever goes left. The finished tree is a chain of seven nodes, and a search for 7 looks at all of them.', tree: { nodes: [1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4], on: [14], done: [0, 2, 6] } }
]} />

Type in your own numbers in the [binary search tree visualizer](/tools/binary-search-tree-visualizer), and compare a plain tree with an AVL or red-black tree given the same values.

Sorted input is common in real life: dates, IDs, names from an alphabetical list. That's why libraries use trees that rebalance themselves.

## Binary search tree time complexity

Every operation follows one path down from the root, so it takes O(h) time for a tree of height h. The height of a balanced tree is about log n. The height of a chain is n - 1.

Here is how that compares with the other two structures you might pick for the same job.

<table>
  <thead><tr><th>Operation</th><th>Balanced BST</th><th>BST, worst case</th><th>Sorted array</th><th>Hash table, average</th></tr></thead>
  <tbody>
    <tr><td>Search</td><td>O(log n)</td><td>O(n)</td><td>O(log n)</td><td>O(1)</td></tr>
    <tr><td>Insert</td><td>O(log n)</td><td>O(n)</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Delete</td><td>O(log n)</td><td>O(n)</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Smallest or largest</td><td>O(log n)</td><td>O(n)</td><td>O(1)</td><td>O(n)</td></tr>
    <tr><td>Next larger value</td><td>O(log n)</td><td>O(n)</td><td>O(log n)</td><td>O(n)</td></tr>
    <tr><td>All values in sorted order</td><td>O(n)</td><td>O(n)</td><td>O(n)</td><td>O(n log n)</td></tr>
    <tr><td>Space</td><td>O(n)</td><td>O(n)</td><td>O(n)</td><td>O(n)</td></tr>
  </tbody>
</table>

- **Pick a hash table** when you only need to look values up. It's faster.
- **Pick a sorted array** when the data doesn't change much. You get binary search, and inserting is the slow part.
- **Pick a balanced BST** when the data keeps changing and you also need order: the smallest value, the next one up, or everything between two values.

## Common mistakes

- **Saying O(log n) without the condition.** It holds for a balanced tree. For a plain BST, the worst case is O(n). Say both.
- **Comparing a node only with its parent.** Each value also has to fit the limits set by every node above it.
- **Thinking the smallest value is a leaf.** It's the node you reach by going left until you can't. That node can still have a right child.
- **Searching both sides.** If you call the function on the left and the right, you've gone back to searching a plain binary tree in O(n).
- **Leaving duplicates undecided.** Ask whether equal values can appear. If they can, choose one side for them and use the same side in every method.

## Questions people ask

### Why is searching a BST O(log n)?

Each comparison throws away one whole side of the tree. In a balanced tree that's around half of what is left, so 1,000 nodes need about 10 comparisons and 1,000,000 need about 20. It's the same reason [binary search](/course/searching-and-binary-search) is fast on a sorted array.

### Can a binary search tree have duplicate values?

The usual definition doesn't allow them, and neither does LeetCode's validation problem. If you need duplicates, you can always send equal values to the right, which is what this course's implementation does, or store a count in each node.

### What is the difference between an AVL tree and a red-black tree?

Both rotate nodes to stay balanced, and both give you O(log n) in the worst case. An AVL tree keeps a stricter balance, so its paths are a little shorter and searches are a little faster. A red-black tree allows more difference between the two sides, so it usually does less work when you insert and delete. You'd rarely be asked to write either one in an interview.

### Which languages have a balanced BST built in?

Java has `TreeMap` and `TreeSet`, which are red-black trees. C++ has `std::map` and `std::set`, which are usually red-black trees too. C# has `SortedDictionary` and `SortedSet`. Rust has `BTreeMap`, which keeps order with a B-tree. Python, JavaScript and Go don't have one in their standard libraries. In Python, `bisect` on a sorted list covers many interview problems, though each insert still takes O(n).

### How do you turn a sorted array into a balanced BST?

Make the middle value the root. Then do the same with the left half and the right half to build its two sides. Both sides always have about the same number of nodes, so the tree is balanced. That is LeetCode 108, and it takes O(n) time.

### Is a heap a binary search tree?

No. A heap only orders a parent and its children. It gives you the smallest (or largest) value in O(1), but finding any other value takes O(n).

## What to practice next

1. [Implement a binary search tree](/course/implement-a-binary-search-tree) with insert, search and delete.
2. [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) checks that you know the order rule covers whole subtrees.
3. [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) has the inorder loop that reads a BST in sorted order.
4. [Search in Rotated Sorted Array](/course/shifted-search/walkthrough) uses the same idea of throwing away one side, on an array.
5. [Binary tree interview questions](/topics/trees) has the full list.
