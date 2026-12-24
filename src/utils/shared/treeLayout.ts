export interface TreeLike {
  id: number | string;
  left: TreeLike | null;
  right: TreeLike | null;
}
export interface Place {
  /** In columns: two nodes side by side are at least 1 apart. The leftmost node is at 0. */
  x: number;
  /** The level, from 0 at the root. */
  y: number;
}

/**
 * Where to draw each node of a binary tree. A parent sits in the middle of its two
 * children, an only child keeps its side, and subtrees move as close together as
 * they can without touching.
 */
export function layoutTree(root: TreeLike | null): Map<TreeLike['id'], Place> {
  const shift = new Map<TreeLike, number>();
  // For each level of a subtree, how far it reaches to the left and right of its root.
  const measure = (node: TreeLike): [number, number][] => {
    const left = node.left ? measure(node.left) : [];
    const right = node.right ? measure(node.right) : [];
    let half = 0.5;
    for (let level = 0; level < Math.min(left.length, right.length); level++)
      half = Math.max(half, (left[level][1] - right[level][0] + 1) / 2);
    if (node.left) shift.set(node.left, -half);
    if (node.right) shift.set(node.right, half);
    const reach: [number, number][] = [[0, 0]];
    for (let level = 0; level < Math.max(left.length, right.length); level++) {
      const parts = [
        ...(left[level] || []).map((x) => x - half),
        ...(right[level] || []).map((x) => x + half),
      ];
      reach.push([Math.min(...parts), Math.max(...parts)]);
    }
    return reach;
  };

  const places = new Map<TreeLike['id'], Place>();
  if (!root) return places;
  const start = -Math.min(...measure(root).map(([left]) => left));
  const place = (node: TreeLike, x: number, y: number) => {
    places.set(node.id, { x, y });
    for (const child of [node.left, node.right])
      if (child) place(child, x + shift.get(child)!, y + 1);
  };
  place(root, start, 0);
  return places;
}
