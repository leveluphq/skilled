You are given the root of a binary tree. Return its maximum depth, which is how far down the deepest node is.

Take a tree with 9 at the root, 5 and 22 below it, 1 and 7 below the 5, 30 below the 22, and 25 below the 30. The longest path down is 9, 22, 30, 25.

LeetCode counts the nodes on that path, so its answer is 4, and an empty tree is 0. The course counts the edges between them, so its answer is 3, a single node is 0, and an empty tree is -1. The course's answer is always one less.

## LeetCode 104 solution

The depth of a tree is 1 for the root, plus the depth of its deeper side.

<CodeTabs name="recursion">

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) {
            return 0;
        }
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) {
            return 0;
        }
        return 1 + max(maxDepth(root->left), maxDepth(root->right));
    }
};
```

```javascript
function maxDepth(root) {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```

</CodeTabs>

To count edges, as the course does, return -1 for an empty tree instead of 0. Nothing else changes. A single node then gives 1 + max(-1, -1), which is 0.

## How to solve Maximum Depth of Binary Tree

Nothing tells you the shape of the tree, and the deepest node could be anywhere, so you have to visit every node. What's left to decide is how to keep track of the depth.

Imagine you are standing at the root and can only see your two children. Ask each one, "How deep is the tree below you, counting yourself?" Take the larger answer and add 1 for yourself. Each child works out its own answer in the same way, by asking its children.

The questions stop at an empty spot, which has a depth of 0. From there the answers come back up, and each node adds 1. In the drawing, the number under a node is its answer.

<Steps title="Each node adds 1 to its deeper side" frames={[
  { text: 'The root, 9, needs an answer from each side. It asks the left side first.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0] } },
  { text: '5 asks 1. Both sides of 1 are empty, so they answer 0, and 1 answers 1.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0,1], done: [3], notes: { 3: '1' } } },
  { text: '5 asks 7. It has no children either, so it also answers 1.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0,1], done: [3,4], notes: { 3: '1', 4: '1' } } },
  { text: '5 takes the larger of 1 and 1 and adds itself. It answers 2.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0], done: [1,3,4], notes: { 1: '2', 3: '1', 4: '1' } } },
  { text: 'Now 9 asks its right side. 22 has nothing on its left, so that is 0. On its right it asks 30, and 30 asks 25.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0,2,6,13], done: [1,3,4], notes: { 1: '2' } } },
  { text: '25 has no children, so it answers 1. Then 30 answers 2, and 22 answers 3.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], on: [0], done: [1,2,3,4,6,13], notes: { 1: '2', 2: '3', 6: '2', 13: '1' } } },
  { text: '9 has both answers, 2 and 3. It takes the 3 and adds itself. The maximum depth is 4.', tree: { nodes: [9,5,22,1,7,null,30,null,null,null,null,null,null,25], done: [0,1,2,3,4,6,13], notes: { 0: '4', 1: '2', 2: '3' } }, values: { answer: 4 } }
]} />

## Iterative DFS solution with a stack

Recursion has a limit: a very deep tree can overflow the call stack. You can do the same search with a stack of your own, and it's a good way to see what recursion was doing for you.

You need to track three things:

1. The nodes you haven't visited yet.
2. The depth of each of those nodes.
3. The largest depth you have seen.

Put a node and its depth in the stack together. A child is always one deeper than its parent, so when you add the children, give them the current depth plus 1. Each time you take a node out, compare its depth with the largest so far.

<Picture src="/images/max-node-depth.gif" alt="A stack of depths next to a binary tree with four levels. Each node taken from the stack updates the maximum depth, which goes from -1 to 3." width={600} height={347} caption="This one counts edges, as the course does: the root is at depth 0 and the answer is 3." />

<CodeTabs name="stack">

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        deepest = 0
        stack = [(root, 1)]
        while stack:
            node, depth = stack.pop()
            if node is None:
                continue
            deepest = max(deepest, depth)
            stack.append((node.right, depth + 1))
            stack.append((node.left, depth + 1))
        return deepest
```

```java
class Solution {
    private record Item(TreeNode node, int depth) {}

    public int maxDepth(TreeNode root) {
        int deepest = 0;
        Deque<Item> stack = new ArrayDeque<>();
        stack.push(new Item(root, 1));
        while (!stack.isEmpty()) {
            Item item = stack.pop();
            TreeNode node = item.node();
            if (node == null) {
                continue;
            }
            deepest = Math.max(deepest, item.depth());
            stack.push(new Item(node.right, item.depth() + 1));
            stack.push(new Item(node.left, item.depth() + 1));
        }
        return deepest;
    }
}
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {
        int deepest = 0;
        stack<pair<TreeNode*, int>> waiting;
        waiting.push({root, 1});
        while (!waiting.empty()) {
            auto [node, depth] = waiting.top();
            waiting.pop();
            if (node == nullptr) {
                continue;
            }
            deepest = max(deepest, depth);
            waiting.push({node->right, depth + 1});
            waiting.push({node->left, depth + 1});
        }
        return deepest;
    }
};
```

```javascript
function maxDepth(root) {
  let deepest = 0;
  const stack = [[root, 1]];
  while (stack.length > 0) {
    const [node, depth] = stack.pop();
    if (node === null) continue;
    deepest = Math.max(deepest, depth);
    stack.push([node.right, depth + 1]);
    stack.push([node.left, depth + 1]);
  }
  return deepest;
}
```

</CodeTabs>

## BFS solution

Breadth-first search visits the tree one level at a time, so the maximum depth is the number of levels. You don't need to store a depth with each node. Take out everything that is in the queue now, add all of their children, and count that as one level.

<CodeTabs name="bfs">

```python
class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if root is None:
            return 0
        levels = 0
        queue = deque([root])
        while queue:
            levels += 1
            for _ in range(len(queue)):
                node = queue.popleft()
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
        return levels
```

```java
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) {
            return 0;
        }
        int levels = 0;
        Queue<TreeNode> queue = new ArrayDeque<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            levels++;
            // Read the size once, because the queue grows inside the loop.
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.remove();
                if (node.left != null) {
                    queue.add(node.left);
                }
                if (node.right != null) {
                    queue.add(node.right);
                }
            }
        }
        return levels;
    }
}
```

```cpp
class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (root == nullptr) {
            return 0;
        }
        int levels = 0;
        queue<TreeNode*> waiting;
        waiting.push(root);
        while (!waiting.empty()) {
            levels++;
            // Read the size once, because the queue grows inside the loop.
            int size = waiting.size();
            for (int i = 0; i < size; i++) {
                TreeNode* node = waiting.front();
                waiting.pop();
                if (node->left != nullptr) {
                    waiting.push(node->left);
                }
                if (node->right != nullptr) {
                    waiting.push(node->right);
                }
            }
        }
        return levels;
    }
};
```

```javascript
function maxDepth(root) {
  if (root === null) return 0;
  let levels = 0;
  let level = [root];
  while (level.length > 0) {
    levels++;
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return levels;
}
```

</CodeTabs>

## Time and space complexity

All three visit every node once, so they take O(n) time for n nodes. The space depends on the shape of the tree. Here h is the height and w is the number of nodes on the widest level.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Recursive DFS</td><td>O(n)</td><td>O(h) call stack</td><td>You want the shortest answer. Start here</td></tr>
    <tr><td>DFS with a stack</td><td>O(n)</td><td>O(h) for the stack</td><td>The tree may be too deep for recursion</td></tr>
    <tr><td>BFS</td><td>O(n)</td><td>O(w) for the queue</td><td>You also need something from each level, or the minimum depth</td></tr>
  </tbody>
</table>

In a balanced tree, h is about log n, so DFS needs very little memory. BFS needs the most there, because the last level of a full tree holds about half of all the nodes.

A chain, where every node has one child, is the other way around. The recursion is n calls deep, and the BFS queue never holds more than one node. The worst case is O(n) space for all three.

## Common mistakes

- **Mixing up nodes and edges.** An answer that is off by one on every test usually means you counted the other thing. Check what a single node should return: 1 when you count nodes, 0 when you count edges.
- **Using the wrong value for an empty tree.** It's 0 when you count nodes and -1 when you count edges. With 0 in an edge count, a single node comes out as 1.
- **Stopping at the first leaf.** With BFS, the first leaf you reach gives you the minimum depth. Keep going until the queue is empty.
- **Reading the queue's size inside the loop.** In Java and C++, the size in `i < queue.size()` changes as you take nodes out and add their children, so a pass no longer matches one level. The answer comes out wrong on some trees and right on others, which makes it hard to spot. Save the size before the loop.
- **Changing one shared counter.** If you add 1 to a shared depth on the way down, subtract it again on the way back up. Passing `depth + 1` to each call avoids the problem.

## Questions people ask

### What is the difference between depth and height?

Depth is measured from the root down to a node. Height is measured from a node down to its deepest leaf. The maximum depth of a tree and the height of its root are the same number, as long as you count nodes or edges for both.

### Does depth count nodes or edges?

Both are used. LeetCode counts nodes, and this course and many textbooks count edges. Ask your interviewer, or say which one you're using before you write the base case.

### Should I use DFS or BFS for maximum depth?

Either works. Recursive DFS is a few lines, so most people start with it. BFS fits better when the question is about levels, such as returning the values level by level. [BFS vs. DFS](/guides/bfs-vs-dfs) covers when the choice matters more.

### How do I find the minimum depth instead?

That's LeetCode 111, and swapping `max` for `min` isn't enough. If a node has only one child, the empty side returns 0 and wins, even though there is no leaf there. When one side is empty, use the depth of the other side. BFS is a good fit, because it can stop at the first leaf.

### What if a node can have more than two children?

Take the largest answer over all of the children and add 1. If there are no children, the answer is 1. This is LeetCode 559, Maximum Depth of N-ary Tree.

## What to practice next

- [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) passes information down the tree, where this problem passes it up.
- [Lowest Common Ancestor](/course/closest-common-ancestor-in-binary-tree/walkthrough) combines the answers from both sides in a less obvious way.
- [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) explains in-order, pre-order and post-order.
- [The tree traversal visualizer](/tools/binary-tree-visualizer) lets you step through each one.
