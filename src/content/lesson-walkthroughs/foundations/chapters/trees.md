## Storing a binary tree in an array

The code above doesn't use node objects. It keeps the tree in an array, one row after another, and leaves a `null` where a node is missing. The root is at index 0, and the children of the node at index `i` are at `2i + 1` and `2i + 2`.

Take `[8, 3, 10, null, 6]`. The 3 is at index 1, so its children are at 3 and 4. Index 3 is `null`, so it has no left child. Index 4 holds 6, so that is its right child. The height is 2, and that's what the function returns.

A heap is stored this way, because a heap never has gaps. A tree with long, thin branches would waste most of the array, so everywhere else you'll use nodes with `left` and `right` pointers.

LeetCode prints its trees in a similar way, but it leaves out the children of missing nodes. Its indexes don't follow the `2i + 1` rule once there is a gap higher up.

## Height vs. depth of a binary tree

**Depth** is how far a node is from the root. **Height** is how far a node is from the deepest leaf below it. You count the edges in both cases.

<Steps title="Depth is counted from the top, height from the bottom" frames={[
  { text: 'Start with depth. The root, 8, is where you begin, so its depth is 0.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [0], notes: { 0: 'depth 0' } } },
  { text: 'Every step down adds 1. The children of 8 are 3 and 10, and they have depth 1.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [1, 2], done: [0], notes: { 0: 'depth 0', 1: 'depth 1', 2: 'depth 1' } } },
  { text: '1, 6 and 14 have depth 2, and 4 has depth 3. Nothing is deeper than 4.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [3, 4, 6, 9], done: [0, 1, 2], notes: { 0: 'depth 0', 1: 'depth 1', 2: 'depth 1', 3: 'depth 2', 4: 'depth 2', 6: 'depth 2', 9: 'depth 3' } } },
  { text: 'Height goes the other way, so start at the leaves. 1, 4 and 14 have nothing below them, so their height is 0.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [3, 9, 6], notes: { 3: 'height 0', 6: 'height 0', 9: 'height 0' } } },
  { text: '6 is one step above 4, so its height is 1. 10 is one step above 14, so its height is 1 too.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [4, 2], done: [3, 9, 6], notes: { 2: 'height 1', 3: 'height 0', 4: 'height 1', 6: 'height 0', 9: 'height 0' } } },
  { text: '3 has a child of height 0 and a child of height 1. Take the larger one and add 1. The height of 3 is 2.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [1], done: [3, 9, 6, 4, 2], notes: { 1: 'height 2', 2: 'height 1', 3: 'height 0', 4: 'height 1', 6: 'height 0', 9: 'height 0' } } },
  { text: '8 has children of height 2 and 1, so its height is 3. That is also the height of the tree, and it matches the depth of 4, the deepest node.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [0], done: [3, 9, 6, 4, 2, 1], notes: { 0: 'height 3', 1: 'height 2', 2: 'height 1', 3: 'height 0', 4: 'height 1', 6: 'height 0', 9: 'height 0' } } }
]} />

Build your own tree in the [binary tree visualizer](/tools/binary-tree-visualizer) and step through each way of walking it.

The height of a tree is the height of its root, which is the same number as the depth of its deepest node. That's why people mix the words up: for a whole tree they give the same answer, and for a single node they usually don't.

Some books and problems count nodes where we count edges. LeetCode's [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) does, so it would answer 4 for this tree. Ask which one your interviewer means before you write the base case.

## Full vs. complete vs. perfect vs. balanced

Balanced is the type you'll hear about most, because it's the one that makes a tree fast. A tree is balanced when, at every node, the heights of the left and right sides differ by at most one.

<table>
  <thead><tr><th>Type</th><th>The rule</th><th>What it tells you</th></tr></thead>
  <tbody>
    <tr><td>Full</td><td>Every node has 0 or 2 children</td><td>Nothing about the height. A full tree can still be lopsided</td></tr>
    <tr><td>Complete</td><td>Every level is filled, except maybe the last, which fills from the left</td><td>It fits in an array with no gaps. Heaps are complete trees</td></tr>
    <tr><td>Perfect</td><td>Every level is filled, including the last</td><td>A tree of height h has exactly 2<sup>h + 1</sup> - 1 nodes</td></tr>
    <tr><td>Balanced</td><td>At every node, the two sides differ in height by at most 1</td><td>The height is O(log n)</td></tr>
    <tr><td>Skewed</td><td>Every node has at most one child</td><td>The height is n - 1. It's a linked list in the shape of a tree</td></tr>
  </tbody>
</table>

A perfect tree is also full, complete and balanced. A complete tree is always balanced, but a balanced tree doesn't have to be complete.

The height decides how much work you do when you follow one path down. A complete tree with a million nodes has a height of 19. A skewed one has a height of 999,999.

## Check if a binary tree is balanced

This is LeetCode 110, and it shows the shape of most tree solutions: ask the left side, ask the right side, then combine the two answers.

Here the question for each side is "How tall are you?" If the two answers are more than 1 apart, this part of the tree isn't balanced, and we send a `-1` back up to say so. This code counts nodes, so an empty tree has a height of 0 and `-1` can't be confused with a real height.

<CodeTabs name="is-balanced">

```python
class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def height(node):
            if node is None:
                return 0
            left = height(node.left)
            right = height(node.right)
            if left == -1 or right == -1 or abs(left - right) > 1:
                return -1
            return 1 + max(left, right)

        return height(root) != -1
```

```java
class Solution {
    public boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }

    private int height(TreeNode node) {
        if (node == null) {
            return 0;
        }
        int left = height(node.left);
        int right = height(node.right);
        if (left == -1 || right == -1 || Math.abs(left - right) > 1) {
            return -1;
        }
        return 1 + Math.max(left, right);
    }
}
```

```cpp
class Solution {
public:
    bool isBalanced(TreeNode* root) {
        return height(root) != -1;
    }

private:
    int height(TreeNode* node) {
        if (node == nullptr) {
            return 0;
        }
        int left = height(node->left);
        int right = height(node->right);
        if (left == -1 || right == -1 || abs(left - right) > 1) {
            return -1;
        }
        return 1 + max(left, right);
    }
};
```

```javascript
function isBalanced(root) {
  function height(node) {
    if (node === null) return 0;
    const left = height(node.left);
    const right = height(node.right);
    if (left === -1 || right === -1 || Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
  }
  return height(root) !== -1;
}
```

</CodeTabs>

It visits each node once, so it takes O(n) time. The recursion uses O(h) space for a tree of height h. Calling a separate `height` function from every node also works, but it measures the same nodes again and again, and takes O(n²) on a skewed tree.

## Common mistakes

- **Forgetting the empty tree.** `root` can be `null`. Make that your first line, and most of the other `null` checks go away.
- **Counting edges in one place and nodes in another.** Pick one. An empty tree is -1 if you count edges and 0 if you count nodes.
- **Assuming a binary tree is sorted.** A plain binary tree has no order, so a value could be anywhere and finding it takes O(n). The sorted kind is a binary search tree.
- **Assuming a tree is balanced.** Say "O(h), which is O(log n) if the tree is balanced and O(n) if it isn't."
- **Treating a node with one child as a leaf.** A leaf has no children at all. In a problem such as the minimum depth of a tree, an empty side isn't a path to a leaf.

## Questions people ask

### What are binary trees used for?

Binary search trees keep values in order while you add and remove them. Heaps are binary trees that keep the smallest or largest value on top, and they're the usual way to build a priority queue. Compilers use trees to hold expressions: `2 + 3 * 4` becomes a `+` with 2 on one side and `3 * 4` on the other.

### How many nodes can a binary tree have?

Each level can hold twice as many nodes as the one above it: 1, 2, 4, 8, and so on. A tree of height h has at most 2<sup>h + 1</sup> - 1 nodes, so a tree of height 3 has at most 15. It has at least h + 1, when every node has a single child.

### Is a linked list a tree?

A singly linked list has the shape of a tree in which every node has at most one child. This is why a badly unbalanced tree is as slow to search as a list.

### Is a heap the same as a binary search tree?

No. In a heap, a parent only has to be smaller (or larger) than its children, and the left and right sides have no order between them. That's enough to find the smallest value in O(1). A binary search tree orders the left and right sides, so you can search it for any value. [Heaps and priority queues](/patterns/heaps-and-priority-queues) shows when to use one.

### Do I use recursion for every tree problem?

For most of them, yes. A tree is a node with smaller trees below it, so the same function works at every node. Use a queue when the question is about levels, and your own stack when the tree could be deep enough to overflow the call stack.

## What to practice next

1. [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) covers the four ways to visit every node. Almost every tree problem starts from one of them.
2. [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) is the best first tree problem.
3. [Binary search trees](/course/binary-search-trees) adds the sorted order.
4. [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) passes information down the tree.
5. [Lowest Common Ancestor](/course/closest-common-ancestor-in-binary-tree/walkthrough) passes information back up.
