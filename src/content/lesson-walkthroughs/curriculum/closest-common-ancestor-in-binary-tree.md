You are given a binary tree and two of its nodes. Return their lowest common ancestor (LCA), which is the deepest node that has both of them in its subtree. A node counts as its own ancestor, so the answer can be one of the two nodes.

Take a tree with 9 at the root, 5 and 4 below it, 1 and 7 below the 5, and 42 and 10 below the 1. The lowest common ancestor of 10 and 7 is 5. The 9 is above both of them too, but 5 is closer.

The course calls this the closest common ancestor. It gives you the two values, where LeetCode gives you the two nodes, `p` and `q`. Every value in the tree is different, so they come to the same thing.

## LeetCode 236 solution

Search both sides of every node, and let each call report what it found.

<CodeTabs name="recursion">

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        if root is None or root is p or root is q:
            return root
        left = self.lowestCommonAncestor(root.left, p, q)
        right = self.lowestCommonAncestor(root.right, p, q)
        if left and right:
            return root
        return left or right
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) {
            return root;
        }
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) {
            return root;
        }
        return left != null ? left : right;
    }
}
```

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (root == nullptr || root == p || root == q) {
            return root;
        }
        TreeNode* left = lowestCommonAncestor(root->left, p, q);
        TreeNode* right = lowestCommonAncestor(root->right, p, q);
        if (left != nullptr && right != nullptr) {
            return root;
        }
        return left != nullptr ? left : right;
    }
};
```

```javascript
function lowestCommonAncestor(root, p, q) {
  if (root === null || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left || right;
}
```

</CodeTabs>

This relies on both nodes being in the tree, which LeetCode and the course promise. [When a node might be missing](#when-a-node-might-be-missing) has a version that checks.

## How to solve Lowest Common Ancestor of a Binary Tree

First, picture what the answer looks like. Here are three pairs of nodes in the same tree, with the answer in green.

<Picture src="/images/common-ancestor-examples.png" alt="The same tree three times, with 17 at the root. The common ancestor of 20 and 2 is 5. For 2 and 33 it is the root, 17. For 8 and 12 it is 8, which is one of the two nodes." width={2165} height={610} />

A few things stand out:

- The root is above everything, so there is always at least one common ancestor.
- In the first two trees, the answer is where the paths split. One node is on its left and the other is on its right.
- In the third, one of the two nodes is above the other, so it is the answer.

This is a plain binary tree, not a binary search tree, so a value tells you nothing about where to look. You have to search for both nodes, then work back up to the place where their paths meet.

Working back up is what recursion does when its calls return. So have each call answer one question about its subtree: "Did you find anything?"

1. If the spot is empty, return null. Nothing was found this way.
2. If this node is one of the two, return it.
3. Otherwise, ask the left side and the right side, and wait for both answers.

Then look at the two answers. If both sides found something, one node is on each side, so this node is where the paths split. Return it. If only one side found something, pass that up. If neither did, return null. In the drawing, the note under a node is what it returned.

<Steps title="Finding the lowest common ancestor of 10 and 7" frames={[
  { text: 'Start at 9. It isn\'t 10 or 7, so it has to ask both sides. It asks the left side first.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0] } },
  { text: 'The search goes down through 5 and 1 to 42. It isn\'t a target and has nothing below it, so it returns null.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0,1,3], off: [7], notes: { 7: 'null' } } },
  { text: '1 asks its right side. That is 10, one of the two nodes, so it returns itself.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0,1,3], done: [8], off: [7], notes: { 7: 'null', 8: '10' } } },
  { text: '1 heard null from the left and 10 from the right. Only one side found something, so it passes the 10 up.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0,1], done: [3,8], off: [7], notes: { 3: '10' } } },
  { text: '5 asks its right side. That is 7, the other node, so it returns itself.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0,1], done: [3,4,8], off: [7], notes: { 3: '10', 4: '7' } } },
  { text: '5 heard 10 from the left and 7 from the right. The paths split here, so 5 is the answer, and it returns itself.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [1], done: [3,4,8], off: [7], notes: { 1: '5', 3: '10', 4: '7' } } },
  { text: '9 doesn\'t know that yet. It still asks its right side, where 4, 3 and 2 find nothing, so it hears null.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], on: [0], done: [1], off: [2,6,7,14], notes: { 1: '5', 2: 'null' } } },
  { text: '9 heard 5 from the left and null from the right, so it passes the 5 up. The answer is 5.', tree: { nodes: [9,5,4,1,7,null,3,42,10,null,null,null,null,null,2], done: [0,1], off: [2,6,7,14], notes: { 0: '5', 1: '5' } }, values: { answer: 5 } }
]} />

A node waits for both of its children before it decides, which makes this a [post-order traversal](/course/tree-traversal-in-order-pre-order-post-order). Here is the same search on another tree, looking for 7 and 33.

<Picture src="/images/common-ancestor-traverse.gif" alt="A search for 7 and 33 in a tree with 17 at the root. The left side finds nothing. Below 8, the 7 comes back from the left and the 33 from the right, so 8 turns green and is passed up to the root." width={320} height={336} />

## Iterative solution with parent pointers

If each node knew its parent, you could climb. Write down every ancestor of `p`, then climb from `q` until you reach one you wrote down. The first one you reach is the lowest.

The nodes don't have a parent link, so build a map from each node to its parent while you search. You can stop building once you have seen both nodes.

This uses more memory, but it has no recursion, so a very deep tree can't overflow the call stack.

<CodeTabs name="parent-pointers">

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        parent = {root: None}
        stack = [root]
        while p not in parent or q not in parent:
            node = stack.pop()
            for child in (node.left, node.right):
                if child:
                    parent[child] = node
                    stack.append(child)

        ancestors = set()
        while p:
            ancestors.add(p)
            p = parent[p]
        while q not in ancestors:
            q = parent[q]
        return q
```

```java
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        Map<TreeNode, TreeNode> parent = new HashMap<>();
        parent.put(root, null);
        Deque<TreeNode> stack = new ArrayDeque<>();
        stack.push(root);
        while (!parent.containsKey(p) || !parent.containsKey(q)) {
            TreeNode node = stack.pop();
            if (node.left != null) {
                parent.put(node.left, node);
                stack.push(node.left);
            }
            if (node.right != null) {
                parent.put(node.right, node);
                stack.push(node.right);
            }
        }

        Set<TreeNode> ancestors = new HashSet<>();
        while (p != null) {
            ancestors.add(p);
            p = parent.get(p);
        }
        while (!ancestors.contains(q)) {
            q = parent.get(q);
        }
        return q;
    }
}
```

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        unordered_map<TreeNode*, TreeNode*> parent;
        parent[root] = nullptr;
        stack<TreeNode*> waiting;
        waiting.push(root);
        while (!parent.count(p) || !parent.count(q)) {
            TreeNode* node = waiting.top();
            waiting.pop();
            for (TreeNode* child : {node->left, node->right}) {
                if (child != nullptr) {
                    parent[child] = node;
                    waiting.push(child);
                }
            }
        }

        unordered_set<TreeNode*> ancestors;
        while (p != nullptr) {
            ancestors.insert(p);
            p = parent[p];
        }
        while (!ancestors.count(q)) {
            q = parent[q];
        }
        return q;
    }
};
```

```javascript
function lowestCommonAncestor(root, p, q) {
  const parent = new Map([[root, null]]);
  const stack = [root];
  while (!parent.has(p) || !parent.has(q)) {
    const node = stack.pop();
    for (const child of [node.left, node.right]) {
      if (child) {
        parent.set(child, node);
        stack.push(child);
      }
    }
  }

  const ancestors = new Set();
  while (p) {
    ancestors.add(p);
    p = parent.get(p);
  }
  while (!ancestors.has(q)) q = parent.get(q);
  return q;
}
```

</CodeTabs>

## When a node might be missing

The recursive solution stops as soon as it reaches one of the two nodes. If `p` is in the tree and `q` isn't, it returns `p`, which is wrong. LeetCode 1644, Lowest Common Ancestor of a Binary Tree II, asks for null in that case.

Two changes fix it. Search below a node before you check whether it is one of the two, so nothing gets skipped. And count how many you find, so you only trust the answer when the count is 2.

<CodeTabs name="missing-nodes">

```python
class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        found = 0

        def search(node):
            nonlocal found
            if node is None:
                return None
            left = search(node.left)
            right = search(node.right)
            if node is p or node is q:
                found += 1
                return node
            if left and right:
                return node
            return left or right

        answer = search(root)
        return answer if found == 2 else None
```

```java
class Solution {
    private int found = 0;

    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode answer = search(root, p, q);
        return found == 2 ? answer : null;
    }

    private TreeNode search(TreeNode node, TreeNode p, TreeNode q) {
        if (node == null) {
            return null;
        }
        TreeNode left = search(node.left, p, q);
        TreeNode right = search(node.right, p, q);
        if (node == p || node == q) {
            found++;
            return node;
        }
        if (left != null && right != null) {
            return node;
        }
        return left != null ? left : right;
    }
}
```

```cpp
class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        TreeNode* answer = search(root, p, q);
        return found == 2 ? answer : nullptr;
    }

private:
    int found = 0;

    TreeNode* search(TreeNode* node, TreeNode* p, TreeNode* q) {
        if (node == nullptr) {
            return nullptr;
        }
        TreeNode* left = search(node->left, p, q);
        TreeNode* right = search(node->right, p, q);
        if (node == p || node == q) {
            found++;
            return node;
        }
        if (left != nullptr && right != nullptr) {
            return node;
        }
        return left != nullptr ? left : right;
    }
};
```

```javascript
function lowestCommonAncestor(root, p, q) {
  let found = 0;

  function search(node) {
    if (node === null) return null;
    const left = search(node.left);
    const right = search(node.right);
    if (node === p || node === q) {
      found++;
      return node;
    }
    if (left && right) return node;
    return left || right;
  }

  const answer = search(root);
  return found === 2 ? answer : null;
}
```

</CodeTabs>

## Time and space complexity

Here n is the number of nodes and h is the height of the tree.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Recursion</td><td>O(n)</td><td>O(h) call stack</td><td>Both nodes are in the tree. Start here</td></tr>
    <tr><td>Parent pointers</td><td>O(n)</td><td>O(n) for the map</td><td>The tree may be too deep for recursion, or nodes already have a parent link</td></tr>
    <tr><td>Recursion with a count</td><td>O(n)</td><td>O(h) call stack</td><td>A node might not be in the tree</td></tr>
  </tbody>
</table>

The tree isn't sorted, so you may have to visit every node to find the two you want. Each visit does a fixed amount of work.

The recursion is only as deep as the tree. That is about log n calls for a balanced tree, and n calls for a chain where every node has one child. LeetCode's trees have up to 100,000 nodes, so mention the chain.

## Common mistakes

- **Using the values to choose a side.** Going left because a value is smaller only works in a binary search tree. Here you have to search both sides.
- **Stopping when the left side finds something.** `if left: return left` before you search the right side returns `p` when `q` is on the other side. Wait for both answers.
- **Forgetting that a node can be its own ancestor.** For 8 and 12 in the third picture, the answer is 8, not its parent.
- **Comparing values when they can repeat.** LeetCode's values are unique, so `root.val == p.val` happens to work. Comparing the nodes themselves is right either way.
- **Returning a new node.** Return the node from the tree, not a copy with the same value.

## Questions people ask

### Why can the search stop at the first node it finds?

Say it reaches `p` and never looks below it. If `q` is somewhere below, then `p` is the lowest common ancestor, and `p` is what gets returned. If `q` isn't below, some other call finds it, and the paths meet higher up. The answer is right in both cases, as long as both nodes are in the tree.

### How is it different for a binary search tree?

In a BST you don't have to search both sides. Start at the root. If both values are smaller, go left. If both are larger, go right. Otherwise this node is the answer. It takes O(h) time, and O(1) space with a loop. This is LeetCode 235.

### What if every node has a parent pointer?

Then you can skip building the map. Save the ancestors of `p` in a set and climb from `q` until you reach one of them. This is LeetCode 1650, Lowest Common Ancestor of a Binary Tree III.

### What if there are more than two nodes?

Put them in a set and check whether the current node is in it, instead of comparing with `p` and `q`. The rest of the recursion stays the same, as long as all of them are in the tree. This is LeetCode 1676, Lowest Common Ancestor of a Binary Tree IV.

### What if you have to answer many pairs on the same tree?

Don't search the whole tree each time. Store each node's parent and depth once. For each pair, move the deeper node up until both are at the same depth, then move both up together until they meet. That's O(h) per pair. A technique called binary lifting, which stores bigger jumps up the tree ahead of time, gets each pair down to O(log n).

## What to practice next

- [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) is a gentler start on combining answers from both sides.
- [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) sends limits down the tree instead of results up.
- [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) explains post-order, the order used here.
- [The tree traversal visualizer](/tools/binary-tree-visualizer) lets you watch it one node at a time.
