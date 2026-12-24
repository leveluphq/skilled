import { TraversalMethod, TreeOrder } from 'utils/shared/binaryTree';

type Code = { python: string; javascript: string };

const recursive = (order: 'inorder' | 'preorder' | 'postorder'): Code => {
  const sequence = {
    preorder: ['visit', 'left', 'right'],
    inorder: ['left', 'visit', 'right'],
    postorder: ['left', 'right', 'visit'],
  }[order];
  const python: Record<string, string> = {
    left: 'walk(node.left) #@left',
    visit: 'output.append(node.val) #@visit',
    right: 'walk(node.right) #@right',
  };
  const javascript: Record<string, string> = {
    left: 'walk(node.left); //#@left',
    visit: 'output.push(node.val); //#@visit',
    right: 'walk(node.right); //#@right',
  };
  return {
    python: `
def ${order}(root):
    output = [] #@start

    def walk(node):
        if node is None:
            return
        ${sequence.map((part) => python[part]).join('\n        ')}

    walk(root)
    return output #@end`,
    javascript: `
function ${order}(root) {
  const output = []; //#@start

  function walk(node) {
    if (!node) return;
    ${sequence.map((part) => javascript[part]).join('\n    ')}
  }

  walk(root);
  return output; //#@end
}`,
  };
};

const levelOrder: Code = {
  python: `
from collections import deque

def level_order(root):
    levels = []
    queue = deque([root] if root else []) #@start
    while queue:
        level = []
        for _ in range(len(queue)): #@level
            node = queue.popleft()
            level.append(node.val) #@visit
            for child in (node.left, node.right):
                if child:
                    queue.append(child) #@push
        levels.append(level)
    return levels #@end`,
  javascript: `
function levelOrder(root) {
  const levels = [];
  const queue = root ? [root] : []; //#@start
  while (queue.length) {
    const level = [];
    for (let left = queue.length; left > 0; left--) { //#@level
      const node = queue.shift();
      level.push(node.val); //#@visit
      for (const child of [node.left, node.right]) {
        if (child) queue.push(child); //#@push
      }
    }
    levels.push(level);
  }
  return levels; //#@end
}`,
};

const iterative: Record<'inorder' | 'preorder' | 'postorder', Code> = {
  preorder: {
    python: `
def preorder(root):
    output = []
    stack = [root] if root else [] #@start
    while stack:
        node = stack.pop()
        output.append(node.val) #@visit
        for child in (node.right, node.left):
            if child:
                stack.append(child) #@push
    return output #@end`,
    javascript: `
function preorder(root) {
  const output = [];
  const stack = root ? [root] : []; //#@start
  while (stack.length) {
    const node = stack.pop();
    output.push(node.val); //#@visit
    for (const child of [node.right, node.left]) {
      if (child) stack.push(child); //#@push
    }
  }
  return output; //#@end
}`,
  },
  inorder: {
    python: `
def inorder(root):
    output, stack = [], [] #@start
    node = root
    while node or stack:
        while node:
            stack.append(node) #@push
            node = node.left
        node = stack.pop()
        output.append(node.val) #@visit
        node = node.right #@right
    return output #@end`,
    javascript: `
function inorder(root) {
  const output = []; //#@start
  const stack = [];
  let node = root;
  while (node || stack.length) {
    while (node) {
      stack.push(node); //#@push
      node = node.left;
    }
    node = stack.pop();
    output.push(node.val); //#@visit
    node = node.right; //#@right
  }
  return output; //#@end
}`,
  },
  postorder: {
    python: `
def postorder(root):
    output, stack = [], [] #@start
    node, last = root, None
    while node or stack:
        while node:
            stack.append(node) #@push
            node = node.left
        top = stack[-1]
        if top.right and top.right is not last:
            node = top.right #@right
        else:
            last = stack.pop()
            output.append(last.val) #@visit
    return output #@end`,
    javascript: `
function postorder(root) {
  const output = []; //#@start
  const stack = [];
  let node = root;
  let last = null;
  while (node || stack.length) {
    while (node) {
      stack.push(node); //#@push
      node = node.left;
    }
    const top = stack[stack.length - 1];
    if (top.right && top.right !== last) {
      node = top.right; //#@right
    } else {
      last = stack.pop();
      output.push(last.val); //#@visit
    }
  }
  return output; //#@end
}`,
  },
};

/** The code beside each traversal. `#@name` ties a line to the steps in binaryTree.ts. */
export const treeTraversalCode = (order: TreeOrder, method: TraversalMethod): Code => {
  if (order === 'level-order') return levelOrder;
  return method === 'recursive' ? recursive(order) : iterative[order];
};
