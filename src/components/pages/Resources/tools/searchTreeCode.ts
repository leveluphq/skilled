import { TreeAction, TreeKind } from 'utils/shared/searchTreeSteps';

type Code = { python: string; javascript: string };

// The code beside each operation. `#@name` ties a line to the steps in searchTreeSteps.ts.
const looking: Record<'search' | 'successor' | 'minimum' | 'maximum', Code> = {
  search: {
    python: `
def search(node, value): #@start
    while node:
        if value == node.value:
            return node #@found
        if value < node.value:
            node = node.left #@left
        else:
            node = node.right #@right
    return None #@missing`,
    javascript: `
function search(node, value) { //#@start
  while (node) {
    if (value === node.value) return node; //#@found
    if (value < node.value) {
      node = node.left; //#@left
    } else {
      node = node.right; //#@right
    }
  }
  return null; //#@missing
}`,
  },
  successor: {
    python: `
def successor(node, value): #@start
    best = None
    while node:
        if node.value > value:
            best = node #@candidate
            node = node.left
        else:
            node = node.right #@right
    return best #@end`,
    javascript: `
function successor(node, value) { //#@start
  let best = null;
  while (node) {
    if (node.value > value) {
      best = node; //#@candidate
      node = node.left;
    } else {
      node = node.right; //#@right
    }
  }
  return best; //#@end
}`,
  },
  minimum: {
    python: `
def minimum(node): #@start
    while node and node.left:
        node = node.left #@left
    return node #@found`,
    javascript: `
function minimum(node) { //#@start
  while (node?.left) {
    node = node.left; //#@left
  }
  return node; //#@found
}`,
  },
  maximum: {
    python: `
def maximum(node): #@start
    while node and node.right:
        node = node.right #@right
    return node #@found`,
    javascript: `
function maximum(node) { //#@start
  while (node?.right) {
    node = node.right; //#@right
  }
  return node; //#@found
}`,
  },
};

const avlHelpers: Code = {
  python: `
def rebalance(node):
    update(node) #@update
    if balance(node) > 1:
        if balance(node.left) < 0:
            node.left = rotate_left(node.left) #@left-inside
        return rotate_right(node) #@left-outside
    if balance(node) < -1:
        if balance(node.right) > 0:
            node.right = rotate_right(node.right) #@right-inside
        return rotate_left(node) #@right-outside
    return node

def height(node):
    return node.height if node else 0

def update(node):
    node.height = 1 + max(height(node.left), height(node.right))

def balance(node):
    return height(node.left) - height(node.right)

def rotate_right(node):
    child = node.left
    node.left, child.right = child.right, node
    update(node)
    update(child)
    return child

def rotate_left(node):
    child = node.right
    node.right, child.left = child.left, node
    update(node)
    update(child)
    return child`,
  javascript: `
function rebalance(node) {
  update(node); //#@update
  if (balance(node) > 1) {
    if (balance(node.left) < 0) {
      node.left = rotateLeft(node.left); //#@left-inside
    }
    return rotateRight(node); //#@left-outside
  }
  if (balance(node) < -1) {
    if (balance(node.right) > 0) {
      node.right = rotateRight(node.right); //#@right-inside
    }
    return rotateLeft(node); //#@right-outside
  }
  return node;
}

const height = (node) => (node ? node.height : 0);
const balance = (node) => height(node.left) - height(node.right);

function update(node) {
  node.height = 1 + Math.max(height(node.left), height(node.right));
}

function rotateRight(node) {
  const child = node.left;
  [node.left, child.right] = [child.right, node];
  update(node);
  update(child);
  return child;
}

function rotateLeft(node) {
  const child = node.right;
  [node.right, child.left] = [child.left, node];
  update(node);
  update(child);
  return child;
}`,
};

const plainInsert = (python: string, javascript: string, field = ''): Code => ({
  python: `
class Node:
    def __init__(self, value):
        self.value = value
        self.left = self.right = None${field && `\n        self.${field}`}

def insert(node, value): #@start
    if node is None:
        return Node(value) #@place
    if value < node.value:
        node.left = insert(node.left, value) #@left
    elif value > node.value:
        node.right = insert(node.right, value) #@right
    else:
        return node #@same
    return ${python}`,
  javascript: `
class Node {
  constructor(value) {
    this.value = value;
    this.left = this.right = null;${field && `\n    this.${field};`}
  }
}

function insert(node, value) { //#@start
  if (!node) return new Node(value); //#@place
  if (value < node.value) {
    node.left = insert(node.left, value); //#@left
  } else if (value > node.value) {
    node.right = insert(node.right, value); //#@right
  } else {
    return node; //#@same
  }
  return ${javascript};
}`,
});

const plainDelete = (result: string): Code => ({
  python: `
def delete(node, value): #@start
    if node is None:
        return None #@missing
    if value < node.value:
        node.left = delete(node.left, value) #@left
    elif value > node.value:
        node.right = delete(node.right, value) #@right
    elif node.left is None:
        return node.right #@no-left
    elif node.right is None:
        return node.left #@no-right
    else:
        next_node = node.right #@two-children
        while next_node.left:
            next_node = next_node.left #@next
        node.value = next_node.value #@copy
        node.right = delete(node.right, next_node.value)
    return ${result}`,
  javascript: `
function remove(node, value) { //#@start
  if (!node) return null; //#@missing
  if (value < node.value) {
    node.left = remove(node.left, value); //#@left
  } else if (value > node.value) {
    node.right = remove(node.right, value); //#@right
  } else if (!node.left) {
    return node.right; //#@no-left
  } else if (!node.right) {
    return node.left; //#@no-right
  } else {
    let next = node.right; //#@two-children
    while (next.left) next = next.left; //#@next
    node.value = next.value; //#@copy
    node.right = remove(node.right, next.value);
  }
  return ${result};
}`,
});

const join = (first: Code, second: Code): Code => ({
  python: `${first.python}\n${second.python}`,
  javascript: `${first.javascript}\n${second.javascript}`,
});

const redBlackHelpers: Code = {
  python: `
def is_red(node):
    return node is not None and node.red

def rotate_up(root, node):
    """Lift a node above its parent."""
    parent, above = node.parent, node.parent.parent
    if node is parent.left:  # rotate right
        between = node.right
        parent.left, node.right = between, parent
    else:  # rotate left
        between = node.left
        parent.right, node.left = between, parent
    if between:
        between.parent = parent
    parent.parent, node.parent = node, above
    if above is None:
        return node
    if above.left is parent:
        above.left = node
    else:
        above.right = node
    return root`,
  javascript: `
const isRed = (node) => Boolean(node?.red);

// Lift a node above its parent.
function rotateUp(root, node) {
  const parent = node.parent;
  const above = parent.parent;
  let between;
  if (node === parent.left) { // rotate right
    between = node.right;
    parent.left = between;
    node.right = parent;
  } else { // rotate left
    between = node.left;
    parent.right = between;
    node.left = parent;
  }
  if (between) between.parent = parent;
  parent.parent = node;
  node.parent = above;
  if (!above) return node;
  if (above.left === parent) above.left = node;
  else above.right = node;
  return root;
}`,
};

const redBlackInsert: Code = {
  python: `
class Node:
    def __init__(self, value, parent):
        self.value = value
        self.parent = parent
        self.left = self.right = None
        self.red = True

def insert(root, value): #@start
    parent, node = None, root
    while node:
        parent = node
        if value == node.value:
            return root #@same
        if value < node.value:
            node = node.left #@left
        else:
            node = node.right #@right
    node = Node(value, parent) #@place
    if parent is None:
        root = node
    elif value < parent.value:
        parent.left = node
    else:
        parent.right = node

    while is_red(node.parent): #@red-red
        parent, grand = node.parent, node.parent.parent
        parent_is_left = parent is grand.left
        uncle = grand.right if parent_is_left else grand.left
        if is_red(uncle):
            parent.red = uncle.red = False #@recolor
            grand.red = True
            node = grand
            continue
        if (node is parent.left) != parent_is_left:
            root = rotate_up(root, node) #@inside
            parent = node
        parent.red, grand.red = False, True #@outside
        root = rotate_up(root, parent) #@lift
        break
    root.red = False #@root
    return root`,
  javascript: `
class Node {
  constructor(value, parent) {
    this.value = value;
    this.parent = parent;
    this.left = this.right = null;
    this.red = true;
  }
}

function insert(root, value) { //#@start
  let parent = null;
  let node = root;
  while (node) {
    parent = node;
    if (value === node.value) return root; //#@same
    if (value < node.value) {
      node = node.left; //#@left
    } else {
      node = node.right; //#@right
    }
  }
  node = new Node(value, parent); //#@place
  if (!parent) root = node;
  else if (value < parent.value) parent.left = node;
  else parent.right = node;

  while (isRed(node.parent)) { //#@red-red
    parent = node.parent;
    const grand = parent.parent;
    const parentIsLeft = parent === grand.left;
    const uncle = parentIsLeft ? grand.right : grand.left;
    if (isRed(uncle)) {
      parent.red = uncle.red = false; //#@recolor
      grand.red = true;
      node = grand;
      continue;
    }
    if ((node === parent.left) !== parentIsLeft) {
      root = rotateUp(root, node); //#@inside
      parent = node;
    }
    parent.red = false; //#@outside
    grand.red = true;
    root = rotateUp(root, parent); //#@lift
    break;
  }
  root.red = false; //#@root
  return root;
}`,
};

const redBlackDelete: Code = {
  python: `
def delete(root, value): #@start
    node = root
    while node and value != node.value:
        if value < node.value:
            node = node.left #@left
        else:
            node = node.right #@right
    if node is None:
        return root #@missing
    if node.left and node.right:
        next_node = node.right #@two-children
        while next_node.left:
            next_node = next_node.left #@next
        node.value = next_node.value #@copy
        node = next_node

    parent = node.parent
    is_left = parent is not None and parent.left is node
    child = node.right #@no-left
    if node.left:
        child = node.left #@no-right
    if child:
        child.parent = parent
    if parent is None:
        root = child
    elif is_left:
        parent.left = child
    else:
        parent.right = child
    if node.red:
        return root #@was-red
    if child:
        child.red = False #@red-child
        return root

    while parent: #@short
        sibling = parent.right if is_left else parent.left
        if sibling.red:
            sibling.red, parent.red = False, True #@red-sibling
            root = rotate_up(root, sibling) #@red-sibling-lift
            sibling = parent.right if is_left else parent.left
        near, far = sibling.left, sibling.right
        if not is_left:
            near, far = far, near
        if not is_red(near) and not is_red(far):
            sibling.red = True #@black-nephews
            if parent.red:
                parent.red = False #@red-parent
                return root
            node, parent = parent, parent.parent #@move-up
            is_left = parent is not None and parent.left is node
            continue
        if not is_red(far):
            near.red, sibling.red = False, True #@near-nephew
            root = rotate_up(root, near) #@near-nephew-lift
            far, sibling = sibling, near
        sibling.red = parent.red #@far-nephew
        parent.red = far.red = False
        return rotate_up(root, sibling) #@far-nephew-lift
    return root`,
  javascript: `
function remove(root, value) { //#@start
  let node = root;
  while (node && value !== node.value) {
    if (value < node.value) {
      node = node.left; //#@left
    } else {
      node = node.right; //#@right
    }
  }
  if (!node) return root; //#@missing
  if (node.left && node.right) {
    let next = node.right; //#@two-children
    while (next.left) next = next.left; //#@next
    node.value = next.value; //#@copy
    node = next;
  }

  let parent = node.parent;
  let isLeft = parent?.left === node;
  let child = node.right; //#@no-left
  if (node.left) child = node.left; //#@no-right
  if (child) child.parent = parent;
  if (!parent) root = child;
  else if (isLeft) parent.left = child;
  else parent.right = child;
  if (node.red) return root; //#@was-red
  if (child) {
    child.red = false; //#@red-child
    return root;
  }

  while (parent) { //#@short
    let sibling = isLeft ? parent.right : parent.left;
    if (sibling.red) {
      sibling.red = false; //#@red-sibling
      parent.red = true;
      root = rotateUp(root, sibling); //#@red-sibling-lift
      sibling = isLeft ? parent.right : parent.left;
    }
    const near = isLeft ? sibling.left : sibling.right;
    let far = isLeft ? sibling.right : sibling.left;
    if (!isRed(near) && !isRed(far)) {
      sibling.red = true; //#@black-nephews
      if (parent.red) {
        parent.red = false; //#@red-parent
        return root;
      }
      node = parent; //#@move-up
      parent = node.parent;
      isLeft = parent?.left === node;
      continue;
    }
    if (!isRed(far)) {
      near.red = false; //#@near-nephew
      sibling.red = true;
      root = rotateUp(root, near); //#@near-nephew-lift
      far = sibling;
      sibling = near;
    }
    sibling.red = parent.red; //#@far-nephew
    parent.red = far.red = false;
    return rotateUp(root, sibling); //#@far-nephew-lift
  }
  return root;
}`,
};

const changing: Record<TreeKind, Record<'insert' | 'delete', Code>> = {
  search: { insert: plainInsert('node', 'node'), delete: plainDelete('node') },
  avl: {
    insert: join(plainInsert('rebalance(node)', 'rebalance(node)', 'height = 1'), avlHelpers),
    delete: join(plainDelete('rebalance(node)'), avlHelpers),
  },
  'red-black': {
    insert: join(redBlackInsert, redBlackHelpers),
    delete: join(redBlackDelete, redBlackHelpers),
  },
};

export const searchTreeCode = (kind: TreeKind, action: TreeAction): Code =>
  action === 'insert' || action === 'delete' ? changing[kind][action] : looking[action];
