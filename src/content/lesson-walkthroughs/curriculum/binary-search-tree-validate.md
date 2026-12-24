You are given the root of a binary tree. Return `true` if it is a valid binary search tree (BST). That means that for every node, everything in its left subtree is smaller and everything in its right subtree is larger. Equal values are not allowed.

Take a tree with 9 at the root, 5 and 22 below it, and 1 and 10 below the 5. Every child is on the correct side of its parent, but the answer is `false`. The 10 sits to the left of the 9, and it is larger than 9.

The course asks the same question. Its nodes keep their value in `data`, where LeetCode uses `val`.

## LeetCode 98 solution

Give every node a range that its value has to fall inside, and narrow the range on the way down.

<CodeTabs name="bounds">

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def valid(node, low, high):
            if node is None:
                return True
            if node.val <= low or node.val >= high:
                return False
            return valid(node.left, low, node.val) and valid(node.right, node.val, high)

        return valid(root, float("-inf"), float("inf"))
```

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        // long, so that every int fits strictly between the first bounds.
        return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean valid(TreeNode node, long low, long high) {
        if (node == null) {
            return true;
        }
        if (node.val <= low || node.val >= high) {
            return false;
        }
        return valid(node.left, low, node.val) && valid(node.right, node.val, high);
    }
}
```

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // long long, so that every int fits strictly between the first bounds.
        return valid(root, LLONG_MIN, LLONG_MAX);
    }

private:
    bool valid(TreeNode* node, long long low, long long high) {
        if (node == nullptr) {
            return true;
        }
        if (node->val <= low || node->val >= high) {
            return false;
        }
        return valid(node->left, low, node->val) && valid(node->right, node->val, high);
    }
};
```

```javascript
function isValidBST(root) {
  function valid(node, low, high) {
    if (node === null) return true;
    if (node.val <= low || node.val >= high) return false;
    return valid(node.left, low, node.val) && valid(node.right, node.val, high);
  }

  return valid(root, -Infinity, Infinity);
}
```

</CodeTabs>

## How to solve Validate Binary Search Tree

It's tempting to compare each node with its two children and stop there. That misses the 10 in the example above, which is fine next to its parent and wrong next to its grandparent. The rule is about everything below a node, however far down it is.

You could compare each node with every node below it. That gives the right answer, but you look at the same nodes again and again.

Turn it around. Let each node pass its limits down, so the nodes below only have to check themselves. If you start at the root and walk left, every value from there on must be smaller than the root, so the root's value is an upper bound. If you walk right, every value must be larger, so the root's value is a lower bound.

- **Going left**, the current value becomes the new upper bound. The lower bound stays as it was.
- **Going right**, the current value becomes the new lower bound. The upper bound stays as it was.

The bound that stays is the one that catches the 10. When you step right from the 5, the lower bound becomes 5, and the upper bound is still the 9 from the root.

The same small problem repeats at every node, so recursion fits well. There are two places to stop:

1. An empty spot is valid, because there is no value there to break the rule.
2. A value that is equal to a bound or outside it is invalid. There's no reason to look further down.

Otherwise, the node is valid when both of its subtrees are valid. The root has nothing above it, so its bounds start as negative and positive infinity.

<Steps title="Checking a tree that only looks valid" frames={[
  { text: 'Start at the root. Nothing limits it yet, so 9 is fine.', tree: { nodes: [9,5,22,1,10,null,30], on: [0] }, values: { low: '-∞', high: '∞' } },
  { text: 'Go left. Everything on this side must be smaller than 9, so 9 becomes the upper bound. 5 is fine.', tree: { nodes: [9,5,22,1,10,null,30], done: [0], on: [1] }, values: { low: '-∞', high: '9' } },
  { text: 'Go left again. The upper bound drops to 5, and 1 is below it. It has no children, so this side is valid.', tree: { nodes: [9,5,22,1,10,null,30], done: [0,1], on: [3] }, values: { low: '-∞', high: '5' } },
  { text: 'Back at 5, go right. The lower bound becomes 5. The upper bound is still 9, because this node is also on the left of the root.', tree: { nodes: [9,5,22,1,10,null,30], done: [0,1,3], on: [4] }, values: { low: '5', high: '9' } },
  { text: '10 is not below 9, so this call returns false. A check against its parent alone would have let it through.', tree: { nodes: [9,5,22,1,10,null,30], done: [0,1,3], on: [4], notes: { 4: 'false' } }, values: { low: '5', high: '9' } },
  { text: 'The false goes up through 5 to the root. The code never looks at 22 or 30, because one bad value is enough. The answer is false.', tree: { nodes: [9,5,22,1,10,null,30], on: [0,1,4], done: [3], off: [2,6], notes: { 4: 'false' } }, values: { answer: 'false' } }
]} />

Here is the same idea on a bigger tree. The 90 is fine next to its parent, 45. It's still inside the left subtree of 50, so 50 is its upper bound.

<Picture src="/images/valid-bst-bounds.gif" alt="A binary tree with 50 at the root. Each node is checked against a lower and an upper bound passed down from above. The 90 below 45 must be under 50, so it turns red, and the red travels up to the root." width={400} height={304} caption="l is the lower bound and u is the upper bound. This version checks the right side too, even after it finds the 90." />

## In-order traversal solution

An [in-order traversal](/course/tree-traversal-in-order-pre-order-post-order) visits the left subtree, then the node, then the right subtree. On a valid BST, that order is sorted. So walk the tree in order and check that each value is larger than the one before it.

<Picture src="/images/in-order-increase.gif" alt="An in-order traversal of a tree with 4 at the root visits 1, 2, 3, 4, 5 and 6, and writes a less-than sign between each value and the next." width={400} height={359} />

You don't need to save the whole list. The previous value is enough. In the example with the 10, the order is 1, 5, 10, 9, 22, 30, and you can stop when 9 comes after 10.

This version uses a stack in place of recursion. Go left as far as you can and save each node you pass. The last one you saved is the next in order. Check it, then do the same with its right subtree.

<CodeTabs name="in-order">

```python
class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        stack = []
        node = root
        previous = None
        while stack or node:
            while node:
                stack.append(node)
                node = node.left
            node = stack.pop()
            if previous is not None and node.val <= previous:
                return False
            previous = node.val
            node = node.right
        return True
```

```java
class Solution {
    public boolean isValidBST(TreeNode root) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode node = root;
        TreeNode previous = null;
        while (!stack.isEmpty() || node != null) {
            while (node != null) {
                stack.push(node);
                node = node.left;
            }
            node = stack.pop();
            if (previous != null && node.val <= previous.val) {
                return false;
            }
            previous = node;
            node = node.right;
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isValidBST(TreeNode* root) {
        stack<TreeNode*> waiting;
        TreeNode* node = root;
        TreeNode* previous = nullptr;
        while (!waiting.empty() || node != nullptr) {
            while (node != nullptr) {
                waiting.push(node);
                node = node->left;
            }
            node = waiting.top();
            waiting.pop();
            if (previous != nullptr && node->val <= previous->val) {
                return false;
            }
            previous = node;
            node = node->right;
        }
        return true;
    }
};
```

```javascript
function isValidBST(root) {
  const stack = [];
  let node = root;
  let previous = -Infinity;
  while (stack.length > 0 || node !== null) {
    while (node !== null) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    if (node.val <= previous) return false;
    previous = node.val;
    node = node.right;
  }
  return true;
}
```

</CodeTabs>

The same loop solves other BST problems that depend on sorted order, such as finding the kth smallest value.

## Time and space complexity

Here n is the number of nodes and h is the height of the tree.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Recursion with bounds</td><td>O(n)</td><td>O(h) call stack</td><td>You want the shortest answer</td></tr>
    <tr><td>In-order with a stack</td><td>O(n)</td><td>O(h) for the stack</td><td>The tree may be very deep, or you need the values in sorted order</td></tr>
    <tr><td>Compare each node with everything below it</td><td>O(n × h)</td><td>O(h) call stack</td><td>Only as a first idea to improve on</td></tr>
  </tbody>
</table>

The first two visit each node at most once and do a fixed amount of work there. They also stop at the first bad value.

The space depends on the shape of the tree. A balanced tree has a height of about log n. If every node has only one child, the tree is a chain, h equals n, and the space is O(n). Give your interviewer both cases.

## Common mistakes

- **Checking only the parent.** `node.left.val < node.val < node.right.val` can be true at every node of a tree that isn't a BST. The 10 under the 5 above is the case to test.
- **Letting equal values through.** Use `<=` and `>=` when you look for a bad value. A 2 with another 2 below it is not a valid BST in this problem.
- **Losing the bound you didn't change.** Going right sets a new lower bound, but the old upper bound still applies. If you reset it to infinity, you forget the limits set further up, and the 10 gets through.
- **Starting from the smallest and largest int.** A LeetCode value can be exactly `2147483647`. With `Integer.MAX_VALUE` as the first upper bound, a tree with that one node comes back as invalid. Use a wider type, or start with no bound.
- **Treating a bound of 0 as missing.** If you use `None` or `null` for "no bound", compare with it directly. In Python and JavaScript, `if low and ...` skips the check when `low` is 0.
- **Starting the previous value at 0.** In the in-order version, that rejects any tree whose smallest value is 0 or less.

## Questions people ask

### Can a binary search tree have duplicate values?

Not in this problem. Some definitions do allow them, always on the same side. If equal values may go on the left, change the test so that a value may equal its upper bound. The in-order version can't check this rule, because a duplicate on the left and a duplicate on the right both come out as two equal values in a row.

### Should I use bounds or an in-order traversal?

Both are good answers with the same cost. The bounds version follows directly from the definition and is shorter. The in-order version avoids recursion. Write one and mention the other, in case your interviewer asks for a second way.

### Can you solve it without recursion?

Yes. The in-order version above does. You can also keep the bounds version and put each node in a stack or a queue together with its two bounds.

### Can you do it in O(1) extra space?

Yes, with Morris traversal. Before it goes left from a node, it finds the last node of that left subtree and points its empty right link back at the current node. That link is the way back up, so no stack is needed, and it's removed afterward. The tree changes while this runs, so finish the walk even after you find a bad value, or some of those links stay behind.

### Is an empty tree a valid BST?

Yes, because there is nothing in it that breaks the rule. LeetCode and the course always give you at least one node, but the code above returns `true` for an empty tree too.

## What to practice next

- [Binary search trees](/course/binary-search-trees) explains how the ordering makes searching fast.
- [Build a binary search tree](/course/implement-a-binary-search-tree) has you insert and search for values while keeping it valid.
- [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) is a simpler problem with the same recursive shape.
- [The tree traversal visualizer](/tools/binary-tree-visualizer) shows in-order, pre-order and post-order one step at a time.
- [The binary search tree visualizer](/tools/binary-search-tree-visualizer) lets you build a tree from your own numbers and watch each search.
