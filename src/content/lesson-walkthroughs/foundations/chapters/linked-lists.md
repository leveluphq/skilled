## Finding the middle with two pointers

This is the runner technique at work. You can't jump to the middle of a linked list, because you don't know how long it is. So send two pointers down the list, one twice as fast as the other. When the fast one runs out of list, the slow one is halfway.

<Steps title="Finding the middle of 10, 20, 30, 40" frames={[
  { text: 'slow and fast both start at the head.', list: { nodes: [10, 20, 30, 40, 'null'], pointers: { slow: 0, fast: 0 }, on: [0] } },
  { text: 'slow moves one node, to 20. fast moves two, to 30.', list: { nodes: [10, 20, 30, 40, 'null'], pointers: { slow: 1, fast: 2 }, on: [1] } },
  { text: 'There is a node after 30, so they can both move again. slow reaches 30, and fast goes past the end to null.', list: { nodes: [10, 20, 30, 40, 'null'], pointers: { slow: 2, fast: 4 }, on: [2] } },
  { text: 'fast is null, so the loop stops. slow is on 30, the second of the two middle nodes. With an odd number of nodes there is only one middle, and slow lands on it.', list: { nodes: [10, 20, 30, 40, 'null'], pointers: { slow: 2, fast: 4 }, done: [2] } }
]} />

The loop checks `fast` and then `fast.next` before it moves. Both checks matter: `fast` is null at the end of an even list, and `fast.next` is null at the end of an odd one.

The same loop finds a **cycle**, which is a list whose last node points back to an earlier one. Add one check after both pointers move: if `slow` and `fast` are on the same node, there's a cycle. The fast pointer goes around the loop and catches the slow one. If `fast` reaches null instead, there isn't a cycle. That's [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) (LeetCode 141), solved in O(n) time and O(1) space.

## Singly vs. doubly linked list

<table>
  <thead><tr><th></th><th>Singly linked list</th><th>Doubly linked list</th></tr></thead>
  <tbody>
    <tr><td>Each node points to</td><td>The next node</td><td>The next node and the previous node</td></tr>
    <tr><td>You can move</td><td>Forward</td><td>Forward and backward</td></tr>
    <tr><td>Delete a node you already hold</td><td>O(n) to find the node before it</td><td>O(1)</td></tr>
    <tr><td>Delete the last node, with a tail pointer</td><td>O(n) to find the node before it</td><td>O(1)</td></tr>
    <tr><td>Memory</td><td>One pointer per item</td><td>Two pointers per item</td></tr>
    <tr><td>Pointers to set when you insert between two nodes</td><td>2</td><td>4</td></tr>
    <tr><td>Good for</td><td>Stacks, queues, and the buckets of a hash table</td><td>An LRU cache, and anything you add to and remove from at both ends</td></tr>
  </tbody>
</table>

There's also the **circular linked list**, where the last node points back to the first one. It suits things that take turns forever, like players around a table.

Interview problems usually give you a singly linked list, so you can't go back to a node unless you saved it.

## Linked list vs. array

<table>
  <thead><tr><th></th><th>Array</th><th>Linked list</th></tr></thead>
  <tbody>
    <tr><td>Read the item at index i</td><td>O(1)</td><td>O(n)</td></tr>
    <tr><td>Search for a value</td><td>O(n), or O(log n) if sorted</td><td>O(n), even if sorted</td></tr>
    <tr><td>Add or remove at the front</td><td>O(n)</td><td>O(1)</td></tr>
    <tr><td>Add at the end</td><td>O(1) on average for a dynamic array</td><td>O(1) with a tail pointer, O(n) without</td></tr>
    <tr><td>Add or remove in the middle</td><td>O(n) to shift the items after it</td><td>O(n) to walk there, then O(1)</td></tr>
    <tr><td>Memory</td><td>The items side by side, plus some spare room</td><td>One or two extra pointers per item, spread around memory</td></tr>
  </tbody>
</table>

Use an array unless you have a reason not to. Even when the Big O is the same, an array is usually faster, because its items sit next to each other in memory and the processor loads several at once. Choose a linked list when you add and remove at the front, or when you hold on to nodes and need to unlink them without searching.

## Use a dummy head to skip the special cases

The head is awkward. Every other node has a node before it, so removing one means changing the `next` of the node before it. The head has nothing before it, so it needs its own `if`.

A dummy head gets rid of that. Put a throwaway node in front of the list, and now every real node has one before it. At the end, return `dummy.next`. Here it is on [Remove Linked List Elements](https://leetcode.com/problems/remove-linked-list-elements/) (LeetCode 203), which removes every node with a given value.

<CodeTabs name="dummy-head">

```python
class Solution:
    def removeElements(self, head: Optional[ListNode], val: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        before = dummy
        while before.next:
            if before.next.val == val:
                before.next = before.next.next
            else:
                before = before.next
        return dummy.next
```

```java
class Solution {
    public ListNode removeElements(ListNode head, int val) {
        ListNode dummy = new ListNode(0, head);
        ListNode before = dummy;
        while (before.next != null) {
            if (before.next.val == val) {
                before.next = before.next.next;
            } else {
                before = before.next;
            }
        }
        return dummy.next;
    }
}
```

```cpp
class Solution {
public:
    ListNode* removeElements(ListNode* head, int val) {
        ListNode dummy(0, head);
        ListNode* before = &dummy;
        while (before->next) {
            if (before->next->val == val) {
                ListNode* removed = before->next;
                before->next = removed->next;
                delete removed;
            } else {
                before = before->next;
            }
        }
        return dummy.next;
    }
};
```

```javascript
function removeElements(head, val) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  while (before.next) {
    if (before.next.val === val) {
      before.next = before.next.next;
    } else {
      before = before.next;
    }
  }
  return dummy.next;
}
```

</CodeTabs>

Notice that `before` stays where it is after a removal. The node that just moved up might need to go too.

## Common mistakes

- **Losing the rest of the list.** Once you write `node.next = other`, the old next node is gone unless you saved it. Save it in a variable first.
- **Reading past the end.** Check that a node isn't null before you read its `next`. If you read `node.next.next`, check both.
- **Moving `head` itself.** If you walk the list with `head = head.next`, you no longer know where it starts. Walk with a second variable.
- **Forgetting that the head can change.** Adding to the front, removing the first node and reversing all give you a new head, so return it.
- **Comparing values when you mean nodes.** Two different nodes can hold the same value. To test for a cycle or an intersection, compare the nodes themselves.
- **Leaving an old link behind.** After you rearrange nodes, the last one still points wherever it used to. Set its `next` to null, or you've made a cycle.

## Questions people ask

### Why is inserting into a linked list O(1) if finding the spot is O(n)?

They're two separate steps. Changing the pointers takes O(1) once you hold the node before the spot. Getting there from the head takes O(n). So inserting at index i is O(n) in total, while inserting at the head, or next to a node you already have, is O(1).

### Is there a built-in linked list in my language?

Java's `LinkedList`, C++'s `list` and C#'s `LinkedList` are all doubly linked. C++ also has the singly linked `forward_list`. Go has `container/list`, and Rust has `std::collections::LinkedList`. Python, JavaScript, TypeScript and Swift don't have a general one, so in an interview you write a small node class. When you only need fast adds and removes at both ends, Python's `deque` does the job.

### Can you do a binary search on a linked list?

Not in O(log n). [Binary search](/course/searching-and-binary-search) jumps to the middle item, and a linked list has to walk there.

### When would you use a linked list in real code?

The best-known case is an LRU cache. A hash table finds the node, and a doubly linked list keeps the nodes in order of last use. When an item is used, you unlink its node and move it to the front in O(1). An array would have to shift everything in between.

## What to practice next

1. [Implement a linked list](/course/implement-a-linked-list) covers adding, inserting and deleting, for both kinds.
2. [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) is the one to know by heart. The [pointer visualizer](/tools/linked-list-visualizer) steps through it on your own list.
3. [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) builds a new list from two others.
4. [Remove Nth Node From End of List](/course/mirror-delete/walkthrough) starts one pointer ahead of the other.
