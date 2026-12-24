You are given the heads of two linked lists that are already sorted. Join their nodes into one sorted list and return its head. For `1 → 2 → 4` and `1 → 3 → 4`, the answer is `1 → 1 → 2 → 3 → 4 → 4`.

The course tells this as a story about two blockchains, Combine Blockchains, where each node's `data` is the time the block was added. It promises that neither chain is empty. LeetCode allows empty lists, and the solution below handles them.

## LeetCode 21 solution

One loop and a dummy node, in LeetCode's format. The recursive version is [further down](#recursive-solution).

<CodeTabs name="iterative">

```python
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode()
        tail = dummy
        while list1 and list2:
            if list1.val <= list2.val:
                tail.next = list1
                list1 = list1.next
            else:
                tail.next = list2
                list2 = list2.next
            tail = tail.next
        tail.next = list1 or list2
        return dummy.next
```

```java
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode();
        ListNode tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                tail.next = list1;
                list1 = list1.next;
            } else {
                tail.next = list2;
                list2 = list2.next;
            }
            tail = tail.next;
        }
        tail.next = list1 != null ? list1 : list2;
        return dummy.next;
    }
}
```

```cpp
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy;
        ListNode* tail = &dummy;
        while (list1 != nullptr && list2 != nullptr) {
            if (list1->val <= list2->val) {
                tail->next = list1;
                list1 = list1->next;
            } else {
                tail->next = list2;
                list2 = list2->next;
            }
            tail = tail->next;
        }
        tail->next = list1 != nullptr ? list1 : list2;
        return dummy.next;
    }
};
```

```javascript
function mergeTwoLists(list1, list2) {
  const dummy = new ListNode();
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) {
      tail.next = list1;
      list1 = list1.next;
    } else {
      tail.next = list2;
      list2 = list2.next;
    }
    tail = tail.next;
  }
  tail.next = list1 || list2;
  return dummy.next;
}
```

</CodeTabs>

## How to solve Merge Two Sorted Lists

Imagine two piles of numbered cards, each sorted with the smallest on top. To make one sorted pile, you would look at the two top cards, take the smaller one, and repeat. You never need to look deeper, because everything under a top card is at least as big as it.

The lists work the same way. The smallest node that's left is always at the front of one of them. So compare the two front nodes, add the smaller one to the result, and move forward in the list it came from.

<Picture src="/images/full-combine-blockchains.gif" alt="An animation merging the lists 2, 10, 11 and 4, 42, 50. The front nodes are compared each time and the smaller one joins the combined list. After 11, the first list is empty, so 42 and 50 are attached together." width={600} height={338} caption="Merging two chains in the course's version of the problem." />

You need to keep track of four places:

- **The front of each list.** These are the next two nodes to compare.
- **The tail of the result.** This is where the next node goes. It moves forward after every node you add.
- **The head of the result.** You need it at the end, because that's what you return.

The head is awkward, because you don't know which list it comes from until you compare the first two nodes. A dummy node solves that. Start the result with a throwaway node, add everything after it, and return `dummy.next`. It also handles empty lists without any extra code.

The loop runs while both lists have nodes. When one runs out, the rest of the other list is already sorted, and all of it is at least as big as anything in the result. Attach the whole thing with one link. There's nothing left to compare.

<Picture src="/images/combine-remaining-nodes.png" alt="The combined list 2, 4, 10, 11. The other input still has 42 and 50, so the link from 11 is pointed at 42, which brings 50 along with it." width={1614} height={576} />

Here is the whole loop on two lists that share a value.

<Steps title="Merging 1 → 4 → 6 and 1 → 3" frames={[
  { text: 'Start with a dummy node as the result. The front nodes are both 1.', rows: [{ label: 'list1', cells: [1, 4, 6], pointers: { front: 0 }, on: [0] }, { label: 'list2', cells: [1, 3], pointers: { front: 0 }, on: [0] }, { label: 'result', cells: ['dummy'], pointers: { tail: 0 } }] },
  { text: 'It is a tie, so either one is fine. This code takes the node from list1 and moves forward in list1.', rows: [{ label: 'list1', cells: [1, 4, 6], pointers: { front: 1 }, off: [0], on: [1] }, { label: 'list2', cells: [1, 3], pointers: { front: 0 }, on: [0] }, { label: 'result', cells: ['dummy', 1], pointers: { tail: 1 }, done: [1] }] },
  { text: 'Compare 4 and 1. The 1 is smaller, so it joins the result and list2 moves forward.', rows: [{ label: 'list1', cells: [1, 4, 6], pointers: { front: 1 }, off: [0], on: [1] }, { label: 'list2', cells: [1, 3], pointers: { front: 1 }, off: [0], on: [1] }, { label: 'result', cells: ['dummy', 1, 1], pointers: { tail: 2 }, done: [1, 2] }] },
  { text: 'Compare 4 and 3. The 3 is smaller, so it joins the result. Now list2 is empty and the loop ends.', rows: [{ label: 'list1', cells: [1, 4, 6], pointers: { front: 1 }, off: [0], on: [1] }, { label: 'list2', cells: [1, 3], pointers: {}, off: [0, 1] }, { label: 'result', cells: ['dummy', 1, 1, 3], pointers: { tail: 3 }, done: [1, 2, 3] }] },
  { text: 'Point the tail at the front of list1. That one link brings both 4 and 6.', rows: [{ label: 'list1', cells: [1, 4, 6], pointers: {}, off: [0, 1, 2] }, { label: 'list2', cells: [1, 3], pointers: {}, off: [0, 1] }, { label: 'result', cells: ['dummy', 1, 1, 3, 4, 6], pointers: { tail: 3 }, done: [1, 2, 3, 4, 5] }] },
  { text: 'Return the node after the dummy: 1 → 1 → 3 → 4 → 6.', rows: [{ label: 'result', cells: [1, 1, 3, 4, 6], done: [0, 1, 2, 3, 4] }] }
]} />

The course's solution leaves out the dummy node. It compares the first two nodes before the loop, keeps the smaller one as the head, and moves that list forward once. That works because neither chain is empty. The dummy version is shorter and has fewer cases to get wrong.

## Recursive solution

The same idea fits in a few lines of recursion. The smaller front node is the head of the answer. What comes after it is the merge of everything that's left, which is the same problem with one node fewer.

If either list is empty, the answer is the other list. That's where the recursion stops.

<CodeTabs name="recursive">

```python
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        if not list1:
            return list2
        if not list2:
            return list1
        if list1.val <= list2.val:
            list1.next = self.mergeTwoLists(list1.next, list2)
            return list1
        list2.next = self.mergeTwoLists(list1, list2.next)
        return list2
```

```java
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        if (list1 == null) {
            return list2;
        }
        if (list2 == null) {
            return list1;
        }
        if (list1.val <= list2.val) {
            list1.next = mergeTwoLists(list1.next, list2);
            return list1;
        }
        list2.next = mergeTwoLists(list1, list2.next);
        return list2;
    }
}
```

```cpp
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        if (list1 == nullptr) {
            return list2;
        }
        if (list2 == nullptr) {
            return list1;
        }
        if (list1->val <= list2->val) {
            list1->next = mergeTwoLists(list1->next, list2);
            return list1;
        }
        list2->next = mergeTwoLists(list1, list2->next);
        return list2;
    }
};
```

```javascript
function mergeTwoLists(list1, list2) {
  if (!list1) return list2;
  if (!list2) return list1;
  if (list1.val <= list2.val) {
    list1.next = mergeTwoLists(list1.next, list2);
    return list1;
  }
  list2.next = mergeTwoLists(list1, list2.next);
  return list2;
}
```

</CodeTabs>

Take `1 → 4` and `3`. The first call keeps 1 and asks for the merge of `4` and `3`. That call keeps 3 and asks for the merge of `4` and an empty list, which is `4`. As the calls return, 3 is linked to 4, then 1 is linked to 3.

It's a neat solution, but every node it picks leaves a call waiting. On long lists that can overflow the call stack, so the loop is the safer answer.

## Time and space complexity

Here n and m are the lengths of the two lists.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Loop with a dummy node</td><td>O(n + m)</td><td>O(1)</td><td>Almost always</td></tr>
    <tr><td>Recursion</td><td>O(n + m)</td><td>O(n + m) call stack</td><td>The lists are short and you want the least code</td></tr>
  </tbody>
</table>

Every comparison adds one node to the result, so there are at most n + m − 1 of them. The loop can stop much sooner: if one list is a single small node, it makes one comparison and attaches the rest.

Neither version makes new nodes for the values. They change the links between the nodes you were given, so the only extra memory is a few pointers, plus the call stack in the recursive version.

## Common mistakes

- **Forgetting the leftover nodes.** When the loop ends, one list still has nodes. Without `tail.next = list1 or list2`, they're lost.
- **Not moving the tail.** If `tail` stays on the dummy, each new node replaces the last one, and you return only the leftover part.
- **Looping while either list has nodes.** `while list1 or list2` lets one of them be null, and reading its value crashes. Use `and`.
- **Returning `dummy` or `tail`.** The dummy holds a made-up value, and the tail is at the wrong end. Return `dummy.next`.
- **Copying the values into new nodes.** The order comes out right, but it uses O(n + m) memory, and LeetCode asks you to reuse the nodes you're given.

## Questions people ask

### Does it matter which node I take when the values are equal?

Not for this problem, since both orders are sorted. Using `<=` takes the node from `list1` first, which keeps equal items in their original order. That's called a stable merge, and it matters when nodes carry more than the value you sort by.

### Can I still use the original lists afterward?

No. The merge changes the links inside them, so `list1` and `list2` now lead into the combined list. If you need the originals, copy the nodes first.

### How do I merge two sorted arrays or Python lists?

Use the same comparison with two indexes, and add the smaller value to a new array. In everyday Python, `list(heapq.merge(a, b))` or `sorted(a + b)` does it for you. LeetCode 88, Merge Sorted Array, puts the result in the first array, so you fill it from the back to avoid writing over values you still need.

### How do I merge k sorted lists?

Put the front node of every list in a min-heap, take the smallest out, and add the node after it. With N nodes in total that takes O(N log k) time. Merging the lists in pairs, then the results in pairs, takes the same time and reuses this function. This is LeetCode 23, Merge k Sorted Lists.

### Is this the same as merge sort?

It's the merge step. Merge sort splits a list in half until each piece has one node, then runs this function on the way back up. LeetCode 148, Sort List, asks for that.

## What to practice next

- [Reverse Linked List](/course/reverse-a-linked-list/walkthrough) changes the links in one list, with drawings of the loop and the recursion.
- [Remove Nth Node From End of List](/course/mirror-delete/walkthrough) uses the dummy node to delete.
- [Sorting algorithms](/course/sorting) shows where the merge fits in merge sort.
- [Heaps and priority queues](/patterns/heaps-and-priority-queues) is what you need for merging k lists.
- [The linked list visualizer](/tools/linked-list-visualizer#merge) merges two of your own lists, one link at a time.
