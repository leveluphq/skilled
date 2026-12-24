You are given the head of a singly linked list and a number `n`. Remove the `n`th node counting back from the end, then return the head. For `1 → 2 → 3 → 4 → 5` and `n = 2`, the 4 goes and you return `1 → 2 → 3 → 5`.

The course's version is called Mirror Delete and differs in two ways. It counts from 0, so its `k = 0` is the last node and `k` is always LeetCode's `n - 1`. Its `k` can also be too big for the list, and then you return the list unchanged. LeetCode promises that `n` is valid.

## LeetCode 19 solution

Two pointers and one pass, in LeetCode's format. This solves LeetCode's version, where the last node is `n = 1`.

<CodeTabs name="two-pointers">

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        lead = follow = dummy
        for _ in range(n):
            lead = lead.next
        while lead.next:
            lead = lead.next
            follow = follow.next
        follow.next = follow.next.next
        return dummy.next
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        ListNode lead = dummy;
        ListNode follow = dummy;
        for (int i = 0; i < n; i++) {
            lead = lead.next;
        }
        while (lead.next != null) {
            lead = lead.next;
            follow = follow.next;
        }
        follow.next = follow.next.next;
        return dummy.next;
    }
}
```

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);
        ListNode* lead = &dummy;
        ListNode* follow = &dummy;
        for (int i = 0; i < n; i++) {
            lead = lead->next;
        }
        while (lead->next != nullptr) {
            lead = lead->next;
            follow = follow->next;
        }
        follow->next = follow->next->next;
        return dummy.next;
    }
};
```

```javascript
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let lead = dummy;
  let follow = dummy;
  for (let i = 0; i < n; i++) {
    lead = lead.next;
  }
  while (lead.next) {
    lead = lead.next;
    follow = follow.next;
  }
  follow.next = follow.next.next;
  return dummy.next;
}
```

</CodeTabs>

## How to solve Remove Nth Node From End of List

Deleting a node is easy when you count from the front. Walk to the node just before it, then point that node's `next` at the node after it. Nothing links to the deleted node anymore, so it's out of the list.

<Picture src="/images/mirror-delete-example.png" alt="The list 2, 4, 10, 11, 42, 50, numbered 5 down to 0 from the front. To delete the node numbered 2, which holds 11, the node holding 10 is linked straight to the node holding 42." width={2108} height={804} caption="The labels count from 0, as the course does. k = 2 here is n = 3 on LeetCode." />

Counting from the end is harder, for two reasons:

- You don't know how long the list is, so you can't tell which node is `n` from the end until you reach the end.
- Once you reach the end, you can't walk backward.

But when you're standing on the last node, you know exactly how far back the node you want is. The node *before* the one to delete is always `n` nodes behind the last one. So keep a second pointer that far behind as you walk.

This is often called the runner technique. Send `lead` ahead by `n` nodes, then move `lead` and `follow` together, one node at a time. The gap between them never changes. When `lead` reaches the last node, `follow` is in the right place to delete.

<Steps title="Removing the 2nd node from the end of 1 → 2 → 3 → 4 → 5" frames={[
  { text: 'Put a dummy node in front of the head and start both pointers there.', list: { nodes: ['dummy', 1, 2, 3, 4, 5], pointers: { 'lead, follow': 0 }, on: [0] }, values: { n: 2 } },
  { text: 'Move lead forward n times, which is 2. It is now on node 2, two nodes ahead of follow.', list: { nodes: ['dummy', 1, 2, 3, 4, 5], pointers: { follow: 0, lead: 2 }, on: [0, 2] }, values: { n: 2, gap: 2 } },
  { text: 'Move both pointers one node. Lead is on 3 and follow is on 1.', list: { nodes: ['dummy', 1, 2, 3, 4, 5], pointers: { follow: 1, lead: 3 }, on: [1, 3] }, values: { n: 2, gap: 2 } },
  { text: 'Move both again. Lead is on 4 and follow is on 2.', list: { nodes: ['dummy', 1, 2, 3, 4, 5], pointers: { follow: 2, lead: 4 }, on: [2, 4] }, values: { n: 2, gap: 2 } },
  { text: 'Move both again. Lead is on 5, the last node, so stop. Follow is on 3, just before the node to remove.', list: { nodes: ['dummy', 1, 2, 3, 4, 5], pointers: { follow: 3, lead: 5 }, on: [3, 5], off: [4] }, values: { n: 2, gap: 2 } },
  { text: 'Point node 3 at node 5, skipping node 4. Return the node after the dummy: 1 → 2 → 3 → 5.', list: { nodes: ['dummy', 1, 2, 3, 5], pointers: { follow: 3, lead: 4 }, done: [1, 2, 3, 4] } }
]} />

### Why use a dummy node?

The first node has no node before it, so there is nothing for `follow` to stand on when that's the one to delete. A dummy node in front of the head fixes this. Now every real node has a node before it, and deleting the head is the same as deleting any other node.

Try it with `1 → 2` and `n = 2`. Moving `lead` twice from the dummy puts it on the last node at once, so `follow` never leaves the dummy. The dummy's `next` skips node 1 and points at node 2, and `dummy.next` is the right answer.

### How the course's solution does it

The course starts both pointers at the head, with no dummy, and moves `lead` ahead `k + 1` times. That is the same gap, since `k + 1` is `n`. It then has two special cases:

- If `lead` lands exactly on null, the node to delete is the head, so return `head.next`.
- If `lead` runs out of list before finishing its `k + 1` moves, `k` is too big, so return the list unchanged.

<Picture src="/images/mirror-delete-runner.gif" alt="An animation deleting k = 2 from the list 2, 4, 10, 11, 42, 50. Lead starts at the head and moves 3 nodes to 11. Follow starts at the head. Both move until lead is on 50 and follow is on 10, then 10 is linked past 11 to 42." width={600} height={338} caption="Mirror Delete with k = 2, starting both pointers at the head." />

## Two-pass solution: count the nodes first

The simplest approach is to find the length, then turn the problem into a delete from the front. The node before the target is `length - n` steps from the dummy.

This is a good first answer to say out loud. It has the same time and space cost as the two pointers. It just starts a second walk from the head, which is what the "one pass" follow-up asks you to avoid.

<CodeTabs name="two-pass">

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        length = 0
        node = head
        while node:
            length += 1
            node = node.next

        dummy = ListNode(0, head)
        before = dummy
        for _ in range(length - n):
            before = before.next
        before.next = before.next.next
        return dummy.next
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        int length = 0;
        for (ListNode node = head; node != null; node = node.next) {
            length++;
        }

        ListNode dummy = new ListNode(0, head);
        ListNode before = dummy;
        for (int i = 0; i < length - n; i++) {
            before = before.next;
        }
        before.next = before.next.next;
        return dummy.next;
    }
}
```

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        int length = 0;
        for (ListNode* node = head; node != nullptr; node = node->next) {
            length++;
        }

        ListNode dummy(0, head);
        ListNode* before = &dummy;
        for (int i = 0; i < length - n; i++) {
            before = before->next;
        }
        before->next = before->next->next;
        return dummy.next;
    }
};
```

```javascript
function removeNthFromEnd(head, n) {
  let length = 0;
  for (let node = head; node; node = node.next) {
    length++;
  }

  const dummy = new ListNode(0, head);
  let before = dummy;
  for (let i = 0; i < length - n; i++) {
    before = before.next;
  }
  before.next = before.next.next;
  return dummy.next;
}
```

</CodeTabs>

## Recursive solution

Recursion gives you the backward walk that a singly linked list doesn't have. Go to the end first, then count on the way back: the last node is 1, the one before it is 2, and so on. When the count reaches `n + 1`, you're on the node before the target, so skip the target there.

It uses a stack frame for every node, so it's the weakest choice of the three. It's still worth understanding, because counting as the calls return is useful in other problems.

<CodeTabs name="recursive">

```python
class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        def count_from_end(node):
            if not node:
                return 0
            position = count_from_end(node.next) + 1
            if position == n + 1:
                node.next = node.next.next
            return position

        dummy = ListNode(0, head)
        count_from_end(dummy)
        return dummy.next
```

```java
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        countFromEnd(dummy, n);
        return dummy.next;
    }

    private int countFromEnd(ListNode node, int n) {
        if (node == null) {
            return 0;
        }
        int position = countFromEnd(node.next, n) + 1;
        if (position == n + 1) {
            node.next = node.next.next;
        }
        return position;
    }
}
```

```cpp
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);
        countFromEnd(&dummy, n);
        return dummy.next;
    }

private:
    int countFromEnd(ListNode* node, int n) {
        if (node == nullptr) {
            return 0;
        }
        int position = countFromEnd(node->next, n) + 1;
        if (position == n + 1) {
            node->next = node->next->next;
        }
        return position;
    }
};
```

```javascript
function removeNthFromEnd(head, n) {
  function countFromEnd(node) {
    if (!node) return 0;
    const position = countFromEnd(node.next) + 1;
    if (position === n + 1) {
      node.next = node.next.next;
    }
    return position;
  }

  const dummy = new ListNode(0, head);
  countFromEnd(dummy);
  return dummy.next;
}
```

</CodeTabs>

## Time and space complexity

Here L is the number of nodes in the list, because `n` already means the position.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Two pointers</td><td>O(L)</td><td>O(1)</td><td>You're asked for one pass. The best answer to give</td></tr>
    <tr><td>Count, then delete</td><td>O(L)</td><td>O(1)</td><td>You want the easiest version to get right</td></tr>
    <tr><td>Recursion</td><td>O(L)</td><td>O(L) call stack</td><td>You're asked for it, and the list is short</td></tr>
  </tbody>
</table>

The first two use a few pointers however long the list is. The recursion can't change anything until it reaches the end, so all L calls are on the stack at once.

## Common mistakes

- **Stopping on the node you want to delete.** You need the node before it, since that's the one whose link changes. Looping while `lead` isn't null, instead of while `lead.next` isn't null, moves `follow` one node too far.
- **Returning `head`.** If the first node was the one removed, `head` still points at it. Return `dummy.next`.
- **Mixing up two correct versions.** You can move `lead` ahead `n` times and stop at the last node, or move it `n + 1` times and stop at null. Half of one with half of the other is off by one.
- **Confusing the two ways of counting.** The last node is `n = 1` on LeetCode and `k = 0` in the course. Check a one-node list first, because it catches this right away.
- **Skipping the small cases.** Test a list of one node, removing the first node, and removing the last node.

## Questions people ask

### Is the two-pointer solution faster than counting first?

No. For a list of L nodes, both make L moves to reach the end and `L - n` moves to reach the node before the target. The two-pointer version makes them during the same walk, so it finishes as soon as it reaches the end of the list. That is what "one pass" means here.

### What if n is larger than the list?

LeetCode rules it out, but interviewers ask. In the loop that moves `lead` ahead, check whether `lead.next` is null before each move. If it is, the list has fewer than `n` nodes, so return `head` unchanged.

### How do I find the nth node from the end without removing it?

Start both pointers at the head with no dummy, and move `lead` ahead `n` nodes. Then move both until `lead` is null. `follow` is now on the `n`th node from the end.

### How do I delete the nth node from the start?

Start at a dummy node, move forward `n - 1` times, and set `node.next = node.next.next`. You don't need a second pointer, because you already know where to stop.

### Do I need to free the removed node?

Not in Python, Java, JavaScript, C#, Go or Kotlin, where the garbage collector handles it. Swift and Rust free it for you as well. In C++, a list that owns its nodes should keep a pointer to the removed node and `delete` it after relinking.

## What to practice next

- [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) is the other pointer problem to know by heart, with drawings of the loop and the recursion.
- [Merge Two Sorted Lists](/course/combine-blockchains/walkthrough) uses the same dummy node to build a new list.
- [Two pointers](/patterns/two-pointers) shows the same idea on arrays and strings.
- [How linked lists work](/course/linked-lists) covers nodes, links and the runner technique.
- [The linked list visualizer](/tools/linked-list-visualizer#nth-from-end) runs the nth-from-the-end pointers on a list you type in.
