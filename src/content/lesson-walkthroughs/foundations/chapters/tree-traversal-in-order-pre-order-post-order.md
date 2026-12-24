## Inorder vs. preorder vs. postorder vs. level order

Here are all four orders on the tree from the pictures, with a at the top, b and e below it, c and d below b, and f to the right below e.

<table>
  <thead><tr><th>Traversal</th><th>The rule</th><th>Result</th><th>Use it to</th></tr></thead>
  <tbody>
    <tr><td>Preorder</td><td>Node, left, right</td><td>a b c d e f</td><td>Copy or save a tree, where a parent has to come before its children</td></tr>
    <tr><td>Inorder</td><td>Left, node, right</td><td>c b d a e f</td><td>Read a binary search tree in sorted order</td></tr>
    <tr><td>Postorder</td><td>Left, right, node</td><td>c d b f e a</td><td>Work out heights and sizes, or delete a tree, where the children have to be finished first</td></tr>
    <tr><td>Level order</td><td>Row by row, left to right</td><td>a b e c d f</td><td>Answer questions about rows, or find the closest match to the root</td></tr>
  </tbody>
</table>

The names tell you where the node goes: *pre* is before its children, *in* is in between, and *post* is after.

To write them down by hand, draw a line around the outside of the tree. Start at the left of the root and go down and around, staying close to the nodes. Write a node down when the line passes its left side and you get preorder. Do it when the line passes underneath and you get inorder. Do it when the line passes the right side and you get postorder.

You can [step through all four on your own tree](/tools/binary-tree-visualizer) in the traversal visualizer.

The code above works on a tree stored in an array, where the children of index `i` are at `2i + 1` and `2i + 2`. `[8, 3, 10, null, 6]` gives `[3, 6, 8, 10]`. The code below uses nodes with `left` and `right`, as LeetCode does.

## Iterative inorder traversal

Recursion keeps track of the nodes you still have to come back to. Without it, you need a stack to do that job.

Think about where an inorder traversal starts: at the node furthest to the left. To get there you pass other nodes, and you'll need them again later, last one first. So go left and save each node on the stack. When you can't go any further, take one off, use it, and move to its right side.

<Steps title="Iterative inorder traversal with a stack" frames={[
  { text: 'Start at the root and go left as far as you can, saving every node on the way. 4, 2 and 1 go on the stack.', tree: { nodes: [4, 2, 6, 1, 3], on: [0, 1, 3] }, rows: [{ label: 'Stack', cells: [4, 2, 1] }, { label: 'Output', cells: [''] }] },
  { text: 'There is nothing to the left of 1. Take it off the stack and write it down. It has no right child, so go back to the stack.', tree: { nodes: [4, 2, 6, 1, 3], on: [3] }, rows: [{ label: 'Stack', cells: [4, 2] }, { label: 'Output', cells: [1] }] },
  { text: 'Take 2 off the stack and write it down. Everything to its left is finished. It has a right child, 3, so go there.', tree: { nodes: [4, 2, 6, 1, 3], on: [1], done: [3] }, rows: [{ label: 'Stack', cells: [4] }, { label: 'Output', cells: [1, 2] }] },
  { text: 'Do the same thing from 3: go left as far as you can. It has no left child, so 3 is the only node saved.', tree: { nodes: [4, 2, 6, 1, 3], on: [4], done: [3, 1] }, rows: [{ label: 'Stack', cells: [4, 3] }, { label: 'Output', cells: [1, 2] }] },
  { text: 'Take 3 off and write it down. It has no right child.', tree: { nodes: [4, 2, 6, 1, 3], on: [4], done: [3, 1] }, rows: [{ label: 'Stack', cells: [4] }, { label: 'Output', cells: [1, 2, 3] }] },
  { text: 'Take 4 off and write it down. The whole left side is finished, so go to its right child, 6.', tree: { nodes: [4, 2, 6, 1, 3], on: [0], done: [3, 1, 4] }, rows: [{ label: 'Stack', cells: [''] }, { label: 'Output', cells: [1, 2, 3, 4] }] },
  { text: 'Save 6, find nothing to its left, take it off again and write it down. The stack is empty and there is nowhere left to go, so the traversal is done.', tree: { nodes: [4, 2, 6, 1, 3], done: [3, 1, 4, 0, 2] }, rows: [{ label: 'Stack', cells: [''] }, { label: 'Output', cells: [1, 2, 3, 4, 6] }] }
]} />

This solves LeetCode 94.

<CodeTabs name="inorder">

```python
class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        output = []
        stack = []
        node = root
        while node or stack:
            while node:
                stack.append(node)
                node = node.left
            node = stack.pop()
            output.append(node.val)
            node = node.right
        return output
```

```java
class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> output = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode node = root;
        while (node != null || !stack.isEmpty()) {
            while (node != null) {
                stack.push(node);
                node = node.left;
            }
            node = stack.pop();
            output.add(node.val);
            node = node.right;
        }
        return output;
    }
}
```

```cpp
class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        vector<int> output;
        stack<TreeNode*> pending;
        TreeNode* node = root;
        while (node || !pending.empty()) {
            while (node) {
                pending.push(node);
                node = node->left;
            }
            node = pending.top();
            pending.pop();
            output.push_back(node->val);
            node = node->right;
        }
        return output;
    }
};
```

```javascript
function inorderTraversal(root) {
  const output = [];
  const stack = [];
  let node = root;
  while (node || stack.length > 0) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    output.push(node.val);
    node = node.right;
  }
  return output;
}
```

</CodeTabs>

On a binary search tree the values come out from smallest to largest. If you stop at the kth one, you have solved Kth Smallest Element in a BST (LeetCode 230).

## Iterative preorder traversal

Preorder is the easiest to write with a stack. Take a node off, use it, and put its children on. Add the right child first, so the left one is on top and comes off next. This is LeetCode 144.

<CodeTabs name="preorder">

```python
class Solution:
    def preorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        output = []
        stack = [root] if root else []
        while stack:
            node = stack.pop()
            output.append(node.val)
            if node.right:
                stack.append(node.right)
            if node.left:
                stack.append(node.left)
        return output
```

```java
class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> output = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        if (root != null) {
            stack.push(root);
        }
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            output.add(node.val);
            if (node.right != null) {
                stack.push(node.right);
            }
            if (node.left != null) {
                stack.push(node.left);
            }
        }
        return output;
    }
}
```

```cpp
class Solution {
public:
    vector<int> preorderTraversal(TreeNode* root) {
        vector<int> output;
        stack<TreeNode*> pending;
        if (root) {
            pending.push(root);
        }
        while (!pending.empty()) {
            TreeNode* node = pending.top();
            pending.pop();
            output.push_back(node->val);
            if (node->right) {
                pending.push(node->right);
            }
            if (node->left) {
                pending.push(node->left);
            }
        }
        return output;
    }
};
```

```javascript
function preorderTraversal(root) {
  const output = [];
  const stack = root ? [root] : [];
  while (stack.length > 0) {
    const node = stack.pop();
    output.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return output;
}
```

</CodeTabs>

## Iterative postorder traversal

Postorder is left, right, node. Read that backward and it's node, right, left, which is preorder with the two sides swapped. So run the preorder code, add the left child first, and reverse the list at the end. This is LeetCode 145.

<CodeTabs name="postorder">

```python
class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        output = []
        stack = [root] if root else []
        while stack:
            node = stack.pop()
            output.append(node.val)
            if node.left:
                stack.append(node.left)
            if node.right:
                stack.append(node.right)
        output.reverse()
        return output
```

```java
class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> output = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        if (root != null) {
            stack.push(root);
        }
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            output.add(node.val);
            if (node.left != null) {
                stack.push(node.left);
            }
            if (node.right != null) {
                stack.push(node.right);
            }
        }
        Collections.reverse(output);
        return output;
    }
}
```

```cpp
class Solution {
public:
    vector<int> postorderTraversal(TreeNode* root) {
        vector<int> output;
        stack<TreeNode*> pending;
        if (root) {
            pending.push(root);
        }
        while (!pending.empty()) {
            TreeNode* node = pending.top();
            pending.pop();
            output.push_back(node->val);
            if (node->left) {
                pending.push(node->left);
            }
            if (node->right) {
                pending.push(node->right);
            }
        }
        reverse(output.begin(), output.end());
        return output;
    }
};
```

```javascript
function postorderTraversal(root) {
  const output = [];
  const stack = root ? [root] : [];
  while (stack.length > 0) {
    const node = stack.pop();
    output.push(node.val);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  return output.reverse();
}
```

</CodeTabs>

This gives you the right list, but it still visits every parent before its children. If a parent needs its children's results, as it does for a height, use recursion.

## Level order traversal, one row at a time

The BFS code in the lesson visits the nodes in level order, but it doesn't tell you where one row ends and the next begins. Many problems need that, including Binary Tree Level Order Traversal (LeetCode 102), which wants a list for each row.

When you start a row, the queue holds exactly the nodes of that row. Count them first, then take out that many. Everything you add along the way belongs to the next row.

<CodeTabs name="level-order">

```python
class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        rows = []
        queue = deque([root] if root else [])
        while queue:
            row = []
            for _ in range(len(queue)):
                node = queue.popleft()
                row.append(node.val)
                if node.left:
                    queue.append(node.left)
                if node.right:
                    queue.append(node.right)
            rows.append(row)
        return rows
```

```java
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> rows = new ArrayList<>();
        Queue<TreeNode> queue = new ArrayDeque<>();
        if (root != null) {
            queue.add(root);
        }
        while (!queue.isEmpty()) {
            List<Integer> row = new ArrayList<>();
            int size = queue.size();
            for (int i = 0; i < size; i++) {
                TreeNode node = queue.remove();
                row.add(node.val);
                if (node.left != null) {
                    queue.add(node.left);
                }
                if (node.right != null) {
                    queue.add(node.right);
                }
            }
            rows.add(row);
        }
        return rows;
    }
}
```

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> rows;
        queue<TreeNode*> pending;
        if (root) {
            pending.push(root);
        }
        while (!pending.empty()) {
            vector<int> row;
            int size = pending.size();
            for (int i = 0; i < size; i++) {
                TreeNode* node = pending.front();
                pending.pop();
                row.push_back(node->val);
                if (node->left) {
                    pending.push(node->left);
                }
                if (node->right) {
                    pending.push(node->right);
                }
            }
            rows.push_back(row);
        }
        return rows;
    }
};
```

```javascript
function levelOrder(root) {
  const rows = [];
  // Two arrays, because shift() can move every item left in a single one.
  let row = root ? [root] : [];
  while (row.length > 0) {
    rows.push(row.map((node) => node.val));
    const next = [];
    for (const node of row) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    row = next;
  }
  return rows;
}
```

</CodeTabs>

The last value in each row is the right side view of the tree (LeetCode 199). The number of rows is its maximum depth, counted in nodes.

## Time and space complexity

Every traversal visits each of the n nodes once, so they all take O(n) time. The extra space depends on the shape of the tree. It doesn't include the list you return.

<table>
  <thead><tr><th>Traversal</th><th>Time</th><th>Extra space</th><th>Balanced tree</th><th>Worst case</th></tr></thead>
  <tbody>
    <tr><td>Preorder, inorder, postorder</td><td>O(n)</td><td>O(h), the height of the tree</td><td>O(log n)</td><td>O(n), when the tree is a chain</td></tr>
    <tr><td>Level order</td><td>O(n)</td><td>O(w), the widest row</td><td>O(n)</td><td>O(n)</td></tr>
  </tbody>
</table>

The bottom row of a perfect tree holds about half of all its nodes, which is why level order needs O(n) space on a balanced tree. On a chain it's the other way around. The queue never holds more than one node, and the depth-first orders need O(n).

## Common mistakes

- **Expecting inorder to be sorted.** It is only sorted when the tree is a binary search tree.
- **Reading the queue's size inside the loop.** The queue grows while you work through a row. In `for (int i = 0; i < queue.size(); i++)`, the limit moves with it. Save the size first.
- **Adding the children in the wrong order.** With a stack, the last one in is the first one out. For preorder, the right child goes in first.
- **Putting `null` in the queue or stack.** Java's `ArrayDeque` throws an exception. In other languages you'll crash one step later, unless you check each node when you take it out.
- **Looping on the stack alone.** In the inorder code the stack is empty before you start, and again when you move to the right side of the root. The condition has to be "there is a node or the stack isn't empty".

## Questions people ask

### Are inorder, preorder and postorder DFS or BFS?

They are all depth-first search. Each one finishes the left side of a node before it starts on the right side. Only level order is breadth-first. [BFS vs. DFS](/guides/bfs-vs-dfs) compares the two.

### Which traversal should I use?

Ask what a node needs before you can use it. If it needs something from its parent, use preorder. If it needs answers from its children, use postorder. If the values have to be in sorted order, use inorder on a binary search tree. If the question mentions levels, rows or the closest node, use level order.

### Can you rebuild a tree from its traversals?

One traversal isn't enough, because different trees can give the same list. Inorder together with preorder or postorder is enough, as long as every value is different. Preorder tells you the root, and inorder tells you which values are on each side of it. That is LeetCode 105.

### Can you traverse a tree with O(1) space?

Yes, with Morris traversal. It points an empty right link back to the node you have to return to, and removes it once you've used it. It takes O(n) time, and it changes the tree while it runs. It's worth knowing the name, but you'll rarely be asked to write it.

### Should I use recursion or a loop in an interview?

Start with recursion, because it's a few lines and hard to get wrong. Then be ready to do it with a loop. LeetCode asks for that as the follow-up on all three, and inorder is the one to practice.

## What to practice next

1. [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) is a postorder traversal: both children first, then the parent.
2. [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) has a solution that uses the inorder loop from this page.
3. [Lowest Common Ancestor](/course/closest-common-ancestor-in-binary-tree/walkthrough) is postorder again, and each side reports what it found.
4. [Breadth-first search](/course/breadth-first-search) takes level order from trees to graphs.
5. [Binary tree interview questions](/topics/trees) has the full list.
