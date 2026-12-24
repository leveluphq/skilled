## How to delete a node from a binary search tree

The class above can insert and search. Delete is the usual follow-up, and it takes more thought. First find the node, the same way you search for it. What you do then depends on how many children it has:

1. **No children.** Remove it.
2. **One child.** Move the child up into its place.
3. **Two children.** Replace its value with the next larger value in the tree, then delete that value from the right side.

<Steps title="Deleting a node with no children, one child and two children" frames={[
  { text: 'Delete 7. Search for it first: left from 8, right from 3, right from 6. It has no children.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], on: [10], done: [0, 1, 4] } },
  { text: 'A node without children can just go. The right link of 6 is now empty.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [4] } },
  { text: 'Delete 10. It has one child, 14.', tree: { nodes: [8, 3, 10, 1, 6, null, 14, null, null, 4], on: [2], done: [0] } },
  { text: 'Move the child up into its place. 14 was already to the right of 8, so the order still holds.', tree: { nodes: [8, 3, 14, 1, 6, null, null, null, null, 4], on: [2] } },
  { text: 'Delete 3. It has two children, so neither one can simply move up. We need a value that is larger than everything on its left and smaller than everything on its right.', tree: { nodes: [8, 3, 14, 1, 6, null, null, null, null, 4], on: [1], done: [0] } },
  { text: 'That is the next larger value in the tree, called the successor. Go right once, to 6, then left as far as you can. You stop at 4.', tree: { nodes: [8, 3, 14, 1, 6, null, null, null, null, 4], on: [9], done: [1, 4] } },
  { text: 'Copy the 4 over the 3. For a moment there are two 4s.', tree: { nodes: [8, 4, 14, 1, 6, null, null, null, null, 4], on: [1, 9] } },
  { text: 'Now delete the old 4 from the right side. The successor never has a left child, so this is always one of the two easy cases.', tree: { nodes: [8, 4, 14, 1, 6], on: [1] } },
  { text: 'Read the tree in order: 1, 4, 6, 8, 14. It is still sorted, so it is still a binary search tree.', tree: { nodes: [8, 4, 14, 1, 6], done: [0, 1, 2, 3, 4] } }
]} />

To see all three cases on your own tree, use the [BST visualizer](/tools/binary-search-tree-visualizer). It marks each line of the code as it runs.

The next larger value works because it's the smallest one on the right side. It's larger than everything on the left, and nothing on the right is smaller than it. The largest value on the left side would work just as well.

## Binary search tree with delete, in Python, Java, C++ and JavaScript

This is the whole class again with `remove` added. It uses recursion, which makes deleting much shorter. Each helper takes a node and gives back the node that should be in that spot, so removing a node is a matter of returning its child. The C++ version changes the link itself.

`values` is an inorder traversal. It returns everything in sorted order, which makes it a quick way to test your tree.

<CodeTabs name="with-delete">

```python
class BinaryNode:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None

class BinarySearchTree:
    def __init__(self):
        self.root = None

    def insert(self, data):
        self.root = self._insert(self.root, data)

    def contains(self, data):
        node = self.root
        while node and node.data != data:
            node = node.left if data < node.data else node.right
        return node is not None

    def remove(self, data):
        self.root = self._remove(self.root, data)

    def values(self):
        output = []

        def visit(node):
            if node:
                visit(node.left)
                output.append(node.data)
                visit(node.right)

        visit(self.root)
        return output

    def _insert(self, node, data):
        if node is None:
            return BinaryNode(data)
        if data < node.data:
            node.left = self._insert(node.left, data)
        else:
            node.right = self._insert(node.right, data)
        return node

    def _remove(self, node, data):
        if node is None:
            return None
        if data < node.data:
            node.left = self._remove(node.left, data)
        elif data > node.data:
            node.right = self._remove(node.right, data)
        elif node.left is None:
            return node.right
        elif node.right is None:
            return node.left
        else:
            # Two children: take the next larger value, then delete it below
            successor = node.right
            while successor.left:
                successor = successor.left
            node.data = successor.data
            node.right = self._remove(node.right, successor.data)
        return node
```

```java
class BinaryNode {
    int data;
    BinaryNode left;
    BinaryNode right;

    BinaryNode(int data) {
        this.data = data;
    }
}

class BinarySearchTree {
    private BinaryNode root;

    public void insert(int data) {
        root = insert(root, data);
    }

    public boolean contains(int data) {
        BinaryNode node = root;
        while (node != null && node.data != data) {
            node = data < node.data ? node.left : node.right;
        }
        return node != null;
    }

    public void remove(int data) {
        root = remove(root, data);
    }

    public List<Integer> values() {
        List<Integer> output = new ArrayList<>();
        visit(root, output);
        return output;
    }

    private BinaryNode insert(BinaryNode node, int data) {
        if (node == null) {
            return new BinaryNode(data);
        }
        if (data < node.data) {
            node.left = insert(node.left, data);
        } else {
            node.right = insert(node.right, data);
        }
        return node;
    }

    private BinaryNode remove(BinaryNode node, int data) {
        if (node == null) {
            return null;
        }
        if (data < node.data) {
            node.left = remove(node.left, data);
        } else if (data > node.data) {
            node.right = remove(node.right, data);
        } else if (node.left == null) {
            return node.right;
        } else if (node.right == null) {
            return node.left;
        } else {
            // Two children: take the next larger value, then delete it below
            BinaryNode successor = node.right;
            while (successor.left != null) {
                successor = successor.left;
            }
            node.data = successor.data;
            node.right = remove(node.right, successor.data);
        }
        return node;
    }

    private void visit(BinaryNode node, List<Integer> output) {
        if (node != null) {
            visit(node.left, output);
            output.add(node.data);
            visit(node.right, output);
        }
    }
}
```

```cpp
#include <memory>

struct BinaryNode {
    int data;
    unique_ptr<BinaryNode> left;
    unique_ptr<BinaryNode> right;
    BinaryNode(int x) : data(x) {}
};

class BinarySearchTree {
public:
    void insert(int data) {
        insert(root, data);
    }

    bool contains(int data) const {
        const BinaryNode* node = root.get();
        while (node && node->data != data) {
            node = data < node->data ? node->left.get() : node->right.get();
        }
        return node != nullptr;
    }

    void remove(int data) {
        remove(root, data);
    }

    vector<int> values() const {
        vector<int> output;
        visit(root.get(), output);
        return output;
    }

private:
    unique_ptr<BinaryNode> root;

    void insert(unique_ptr<BinaryNode>& node, int data) {
        if (!node) {
            node = make_unique<BinaryNode>(data);
        } else if (data < node->data) {
            insert(node->left, data);
        } else {
            insert(node->right, data);
        }
    }

    void remove(unique_ptr<BinaryNode>& node, int data) {
        if (!node) {
            return;
        }
        if (data < node->data) {
            remove(node->left, data);
        } else if (data > node->data) {
            remove(node->right, data);
        } else if (!node->left) {
            node = std::move(node->right);
        } else if (!node->right) {
            node = std::move(node->left);
        } else {
            // Two children: take the next larger value, then delete it below
            const BinaryNode* successor = node->right.get();
            while (successor->left) {
                successor = successor->left.get();
            }
            node->data = successor->data;
            remove(node->right, node->data);
        }
    }

    void visit(const BinaryNode* node, vector<int>& output) const {
        if (node) {
            visit(node->left.get(), output);
            output.push_back(node->data);
            visit(node->right.get(), output);
        }
    }
};
```

```javascript
class BinaryNode {
  constructor(data) {
    this.data = data;
    this.left = null;
    this.right = null;
  }
}

class BinarySearchTree {
  constructor() {
    this.root = null;
  }

  insert(data) {
    this.root = this.insertAt(this.root, data);
  }

  contains(data) {
    let node = this.root;
    while (node && node.data !== data) {
      node = data < node.data ? node.left : node.right;
    }
    return node !== null;
  }

  remove(data) {
    this.root = this.removeAt(this.root, data);
  }

  values() {
    const output = [];
    const visit = (node) => {
      if (!node) return;
      visit(node.left);
      output.push(node.data);
      visit(node.right);
    };
    visit(this.root);
    return output;
  }

  insertAt(node, data) {
    if (!node) return new BinaryNode(data);
    if (data < node.data) {
      node.left = this.insertAt(node.left, data);
    } else {
      node.right = this.insertAt(node.right, data);
    }
    return node;
  }

  removeAt(node, data) {
    if (!node) return null;
    if (data < node.data) {
      node.left = this.removeAt(node.left, data);
    } else if (data > node.data) {
      node.right = this.removeAt(node.right, data);
    } else if (!node.left) {
      return node.right;
    } else if (!node.right) {
      return node.left;
    } else {
      // Two children: take the next larger value, then delete it below
      let successor = node.right;
      while (successor.left) successor = successor.left;
      node.data = successor.data;
      node.right = this.removeAt(node.right, successor.data);
    }
    return node;
  }
}
```

</CodeTabs>

LeetCode asks for the three methods separately: Search in a Binary Search Tree is 700, Insert into a Binary Search Tree is 701, and Delete Node in a BST is 450.

## Time and space complexity

Every method follows one path down the tree, so the cost depends on the height h.

<table>
  <thead><tr><th>Method</th><th>Balanced tree</th><th>Worst case</th><th>Extra space</th></tr></thead>
  <tbody>
    <tr><td>Insert</td><td>O(log n)</td><td>O(n)</td><td>O(1) with a loop, O(h) with recursion</td></tr>
    <tr><td>Search</td><td>O(log n)</td><td>O(n)</td><td>O(1) with a loop, O(h) with recursion</td></tr>
    <tr><td>Delete</td><td>O(log n)</td><td>O(n)</td><td>O(h) with recursion</td></tr>
    <tr><td>List all values</td><td>O(n)</td><td>O(n)</td><td>O(h), plus the list</td></tr>
  </tbody>
</table>

The worst case is easy to cause by accident. Insert 1, 2, 3, 4, 5 in that order and every value goes to the right. Inserting n sorted values takes O(n²) time in total, because each one walks past all the others. [Binary search trees](/course/binary-search-trees) shows this step by step.

## Common mistakes

- **Losing the returned node.** In the recursive version, `self._insert(node.left, data)` does nothing useful unless you write `node.left = ` in front of it.
- **Not handling the root.** The root can be empty before an insert, and it can be the node you delete. Assigning `self.root` in both methods covers it.
- **Dropping half the tree.** When you delete a node with two children, don't move one of them up and forget the other.
- **Copying the successor and stopping there.** The old copy is still on the right side. Delete it too.
- **Mixing rules for equal values.** This class sends them to the right, so a search for a value that appears twice finds the one closest to the root, and `remove` takes out one copy at a time.

## Questions people ask

### Should insert use a loop or recursion?

Both are fine. The loop uses O(1) space and can't overflow the call stack. Recursion is shorter, and it makes delete much easier. In Python, a chain of about 1,000 nodes is enough to reach the recursion limit.

### How do you find the smallest and largest values?

Start at the root and keep going left until there's no left child. That's the smallest value. Going right gives you the largest. Neither one has to be a leaf.

### How do you keep a binary search tree balanced?

Check the height of each node's two sides after an insert or delete, and rotate nodes when the difference gets too big. That's an AVL tree. It's a lot of code for an interview, so it's normal to say you'd use a library, such as `TreeMap` in Java or `std::map` in C++. If you have all the values up front, sort them and build the tree from the middle out.

### Does Python have a binary search tree?

There isn't one in the standard library. For a sorted list, `bisect.insort` finds the right spot in O(log n) and then takes O(n) to move the other items. If you only need the smallest item each time, use `heapq`.

### Why return the tree from insert?

The class in the lesson returns the tree so that you can chain calls: `tree.insert(8).insert(3)`. It's optional. The version with delete leaves it out.

## What to practice next

1. [Validate Binary Search Tree](/course/binary-search-tree-validate/walkthrough) checks the rule your insert has to keep.
2. [Maximum Depth of Binary Tree](/course/binary-tree-max-depth/walkthrough) tells you how unbalanced your tree is.
3. [Tree traversal](/course/tree-traversal-in-order-pre-order-post-order) has the inorder traversal without recursion.
4. [Lowest Common Ancestor](/course/closest-common-ancestor-in-binary-tree/walkthrough) gets simpler when the tree is a BST, because the values tell you which way to go.
