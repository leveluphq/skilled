You are given the head of a singly linked list, where each node only knows the node after it. Turn every link around so the list runs backward, and return the new head. For `1 → 2 → 3 → 4` the answer is `4 → 3 → 2 → 1`.

The course asks for the same thing, and the reversal has to happen in place, without building a second list. The only difference is that its nodes store their value in `data`, where LeetCode uses `val`.

## LeetCode 206 solution

One pass with three pointers, in LeetCode's format. The recursive version is [further down](#reverse-a-linked-list-recursively).

<CodeTabs name="iterative">

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        previous = None
        current = head
        while current:
            next_node = current.next
            current.next = previous
            previous = current
            current = next_node
        return previous
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode previous = null;
        ListNode current = head;
        while (current != null) {
            ListNode nextNode = current.next;
            current.next = previous;
            previous = current;
            current = nextNode;
        }
        return previous;
    }
}
```

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* previous = nullptr;
        ListNode* current = head;
        while (current != nullptr) {
            ListNode* nextNode = current->next;
            current->next = previous;
            previous = current;
            current = nextNode;
        }
        return previous;
    }
};
```

```javascript
function reverseList(head) {
  let previous = null;
  let current = head;
  while (current) {
    const nextNode = current.next;
    current.next = previous;
    previous = current;
    current = nextNode;
  }
  return previous;
}
```

</CodeTabs>

## How to solve Reverse Linked List

First, picture what we're trying to do.

<Picture src="/images/reverse-linked-list.png" alt="Three rows. The list 0, 1, 2, 3 with arrows to the right. The same nodes in the same places with every arrow pointing left. The same list redrawn as 3, 2, 1, 0." width={1600} height={888} />

Look at the middle row. No node moved and no value changed. Only the arrows turned around. So the work at each node is one small change: point its `next` at the node before it instead of the node after it.

Two things get in the way:

- **A node doesn't know what comes before it.** So we carry a `previous` pointer along with us. It starts as null, because the first node becomes the last one, and the last node points at null.
- **Changing `next` cuts off the rest of the list.** That link was our only way forward. So we save the next node before we touch the link.

That gives us four lines to run at every node, and the order matters:

1. Save the next node.
2. Point the current node back at `previous`. This is the reversal.
3. Move `previous` up to the current node.
4. Move `current` up to the node we saved.

<Picture src="/images/reverse-linked-list.gif" alt="An animation of the list 0, 1, 2, 3. At each node the next pointer marks the node ahead, the current arrow swings back to the previous node, and all three pointers move one place right." width={1200} height={417} />

Here are the same four lines on a shorter list, one change at a time.

<Steps title="Reversing 1 → 2 → 3 with a loop" frames={[
  { text: 'Before we start, previous is null and current is the head, node 1. All the links point right.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['none', 'next', 'next', 'next'], pointers: { previous: 0, current: 1 }, on: [1] } },
  { text: 'Save node 2 as the next node, then point node 1 back at previous, which is null. The link from 1 to 2 is gone, and the saved pointer is the only way to reach node 2.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'none', 'next', 'next'], pointers: { previous: 0, current: 1, next: 2 }, on: [1] } },
  { text: 'Move both pointers forward. Previous is now node 1 and current is node 2.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'none', 'next', 'next'], pointers: { previous: 1, current: 2 }, on: [2], done: [1] } },
  { text: 'Save node 3, then point node 2 back at node 1.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'prev', 'none', 'next'], pointers: { previous: 1, current: 2, next: 3 }, on: [2], done: [1] } },
  { text: 'Move forward again. Everything behind current is reversed. Everything from current onward is untouched.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'prev', 'none', 'next'], pointers: { previous: 2, current: 3 }, on: [3], done: [1, 2] } },
  { text: 'Save what comes after node 3, which is null, then point node 3 back at node 2.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'prev', 'prev', 'none'], pointers: { previous: 2, current: 3, next: 4 }, on: [3], done: [1, 2] } },
  { text: 'Move forward once more. Current is null, so the loop ends. Previous is on node 3, the new head, so that is what we return: 3 → 2 → 1.', list: { nodes: ['null', 1, 2, 3, 'null'], links: ['prev', 'prev', 'prev', 'none'], pointers: { previous: 3, current: 4 }, done: [1, 2, 3] } }
]} />

At the end, `current` has walked off the list and `previous` is on the last node. That's why the function returns `previous`.

Empty lists need no special code. The loop never runs, and `previous` is still null, which is the right answer.

To watch it on a list of your own length, use the [linked list pointer visualizer](/tools/linked-list-visualizer#reverse).

## Reverse a linked list recursively

The recursive version starts from a question: if someone handed you the rest of the list already reversed, what would be left to do?

Take `1 → 2 → 3`. Ask the function to reverse everything after node 1, and trust that it works. You get back `3 → 2`, and its head is node 3. Node 1 still points at node 2, which is now the *last* node of the reversed part. So finish with two changes:

1. `head.next.next = head` makes node 2 point back at node 1.
2. `head.next = null` makes node 1 the new end of the list.

The recursion stops at the last node, because a list with one node is already reversed. That node is the new head, and every call passes it back up unchanged.

<CodeTabs name="recursive">

```python
class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        new_head = self.reverseList(head.next)
        head.next.next = head
        head.next = None
        return new_head
```

```java
class Solution {
    public ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) {
            return head;
        }
        ListNode newHead = reverseList(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }
}
```

```cpp
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        if (head == nullptr || head->next == nullptr) {
            return head;
        }
        ListNode* newHead = reverseList(head->next);
        head->next->next = head;
        head->next = nullptr;
        return newHead;
    }
};
```

```javascript
function reverseList(head) {
  if (!head || !head.next) return head;
  const newHead = reverseList(head.next);
  head.next.next = head;
  head.next = null;
  return newHead;
}
```

</CodeTabs>

No link changes on the way down. The calls run to the end of the list first, and the arrows turn around as each call returns.

<Steps title="Reversing 1 → 2 → 3 with recursion" frames={[
  { text: 'The first call gets node 1. It asks for the list after it to be reversed, and waits.', list: { nodes: [1, 2, 3], links: ['next', 'next'], pointers: { head: 0 }, on: [0] }, values: { 'waiting calls': 'none' } },
  { text: 'The second call gets node 2. It does the same and waits too.', list: { nodes: [1, 2, 3], links: ['next', 'next'], pointers: { head: 1 }, on: [1] }, values: { 'waiting calls': 'node 1' } },
  { text: 'The third call gets node 3. Nothing comes after it, so it returns node 3. This is the new head.', list: { nodes: [1, 2, 3], links: ['next', 'next'], pointers: { 'head, new head': 2 }, on: [2] }, values: { 'waiting calls': 'node 1, node 2' } },
  { text: 'Back in the call for node 2. Its next node is 3, so make 3 point back at 2, then set the next of node 2 to null. Node 1 still points at node 2.', list: { nodes: [1, 2, 3], links: ['next', 'prev'], pointers: { head: 1, 'new head': 2 }, on: [1], done: [2] }, values: { 'waiting calls': 'node 1' } },
  { text: 'Back in the call for node 1. Its next node is still 2, so make 2 point back at 1, then set the next of node 1 to null.', list: { nodes: [1, 2, 3], links: ['prev', 'prev'], pointers: { head: 0, 'new head': 2 }, on: [0], done: [1, 2] }, values: { 'waiting calls': 'none' } },
  { text: 'The first call returns node 3, the same node the last call handed back. The list is 3 → 2 → 1.', list: { nodes: [1, 2, 3], links: ['prev', 'prev'], pointers: { 'new head': 2 }, done: [0, 1, 2] }, values: { 'waiting calls': 'none' } }
]} />

Every node adds a waiting call, so this uses O(n) memory where the loop uses O(1). Write the loop first in an interview, and know this one for the follow-up "now do it recursively".

## Reverse Linked List II: reverse part of a list

The usual next question is LeetCode 92. You get two positions, `left` and `right`, counted from 1, and reverse only the nodes between them. For `1 → 2 → 3 → 4 → 5` with left 2 and right 4, the answer is `1 → 4 → 3 → 2 → 5`.

The loop in the middle is the same four lines. The new work is at the two ends:

1. Walk to the node just before the section. A dummy node in front of the head gives you one even when the section starts at the first node.
2. Reverse `right - left + 1` nodes. When you finish, `previous` is the front of the reversed section and `current` is the first node after it.
3. Reconnect. The section's old first node is now its last, so point it at `current`. Then point the node before the section at `previous`.

<CodeTabs name="reverse-between">

```python
class Solution:
    def reverseBetween(self, head: Optional[ListNode], left: int, right: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        before = dummy
        for _ in range(left - 1):
            before = before.next

        previous = None
        current = before.next
        for _ in range(right - left + 1):
            next_node = current.next
            current.next = previous
            previous = current
            current = next_node

        # before.next is still the section's old first node.
        before.next.next = current
        before.next = previous
        return dummy.next
```

```java
class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        ListNode dummy = new ListNode(0, head);
        ListNode before = dummy;
        for (int i = 1; i < left; i++) {
            before = before.next;
        }

        ListNode previous = null;
        ListNode current = before.next;
        for (int i = left; i <= right; i++) {
            ListNode nextNode = current.next;
            current.next = previous;
            previous = current;
            current = nextNode;
        }

        // before.next is still the section's old first node.
        before.next.next = current;
        before.next = previous;
        return dummy.next;
    }
}
```

```cpp
class Solution {
public:
    ListNode* reverseBetween(ListNode* head, int left, int right) {
        ListNode dummy(0, head);
        ListNode* before = &dummy;
        for (int i = 1; i < left; i++) {
            before = before->next;
        }

        ListNode* previous = nullptr;
        ListNode* current = before->next;
        for (int i = left; i <= right; i++) {
            ListNode* nextNode = current->next;
            current->next = previous;
            previous = current;
            current = nextNode;
        }

        // before->next is still the section's old first node.
        before->next->next = current;
        before->next = previous;
        return dummy.next;
    }
};
```

```javascript
function reverseBetween(head, left, right) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  for (let i = 1; i < left; i++) {
    before = before.next;
  }

  let previous = null;
  let current = before.next;
  for (let i = left; i <= right; i++) {
    const nextNode = current.next;
    current.next = previous;
    previous = current;
    current = nextNode;
  }

  // before.next is still the section's old first node.
  before.next.next = current;
  before.next = previous;
  return dummy.next;
}
```

</CodeTabs>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Loop with three pointers</td><td>O(n)</td><td>O(1)</td><td>Almost always. It is short and works on a list of any length</td></tr>
    <tr><td>Recursion</td><td>O(n)</td><td>O(n) call stack</td><td>Your interviewer asks for it, or the list is known to be short</td></tr>
    <tr><td>Reverse part of the list</td><td>O(n)</td><td>O(1)</td><td>Only the nodes between two positions change</td></tr>
  </tbody>
</table>

Each version visits a node a fixed number of times, so the time is O(n). To reverse a whole list you can't do better, because every link has to change.

The loop keeps three pointers whatever the length of the list. The recursion keeps one unfinished call per node, and nothing returns until it reaches the end. That is n calls on the stack at once.

## Common mistakes

- **Changing `current.next` before saving it.** After the change, `current.next` leads backward. On the first node it is null, so the loop stops and you return a list with one node in it.
- **Returning the wrong pointer.** `head` is the last node by the end, and `current` is null. The new head is `previous`.
- **Leaving out `head.next = null` in the recursion.** Nodes 1 and 2 then point at each other, so the list never ends. If a test hangs or runs out of memory, look here first.
- **Returning `head` from the recursion.** Return the node that came back from the recursive call. Otherwise you hand back the old first node, which is now the tail.
- **Copying the values into an array.** It gives the right output, but it takes O(n) memory and skips what the question is testing. Change the links.

## Questions people ask

### Is it better to reverse a linked list with a loop or with recursion?

Use the loop. Both take O(n) time, but the loop needs no extra memory and can't overflow the call stack. Python stops at about 1,000 nested calls by default, so the recursive version fails there on a list of a few thousand nodes unless you raise the limit.

### How do you reverse a doubly linked list?

Visit every node and swap its `next` and `prev` links. You don't have to save the next node first, because after the swap it is in `prev`. The new head is the last node you visited.

### How do you reverse a linked list in groups of k?

Check that k nodes are left, reverse them with the same loop, connect both ends as in Reverse Linked List II, and move on to the next group. LeetCode 25, Reverse Nodes in k-Group, leaves a final group with fewer than k nodes as it was.

### Which other problems use this?

Palindrome Linked List (LeetCode 234) finds the middle, reverses the second half, and compares the two halves. Reorder List (LeetCode 143) reverses the second half and then weaves the halves together. Both use this loop as one of their steps.

## What to practice next

- [Remove Nth Node From End of List](/course/mirror-delete/walkthrough) uses two pointers and the same dummy node.
- [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) relinks two lists into one, with a loop and with recursion.
- [How linked lists work](/course/linked-lists) covers nodes, links and what each operation costs.
- [Recursion](/course/recursion) explains the call stack from the start.
