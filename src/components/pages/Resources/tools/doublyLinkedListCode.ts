import { ListOperation } from 'utils/shared/linkedListSteps';
import { singlyLinkedListCode } from './linkedListCode';

/**
 * The same operations on a doubly linked list, which keeps `head` and `tail`.
 * Merging works on two heads. `#@name` ties a line to linkedListSteps.ts.
 */
export const doublyLinkedListCode: Record<ListOperation, Record<string, string>> = {
  'insert-head': {
    python: `
def insert_at_head(lst, data): #@start
    node = Node(data) #@create
    node.next = lst.head #@link-node
    if lst.head:
        lst.head.prev = node #@link-back
    else:
        lst.tail = node #@tail
    lst.head = node #@done`,
    java: `
void insertAtHead(LinkedList list, int data) { //#@start
    Node node = new Node(data); //#@create
    node.next = list.head; //#@link-node
    if (list.head != null) list.head.prev = node; //#@link-back
    else list.tail = node; //#@tail
    list.head = node; //#@done
}`,
    cpp: `
void insertAtHead(LinkedList& list, int data) { //#@start
    Node* node = new Node(data); //#@create
    node->next = list.head; //#@link-node
    if (list.head) list.head->prev = node; //#@link-back
    else list.tail = node; //#@tail
    list.head = node; //#@done
}`,
    javascript: `
function insertAtHead(list, data) { //#@start
  const node = new Node(data); //#@create
  node.next = list.head; //#@link-node
  if (list.head) list.head.prev = node; //#@link-back
  else list.tail = node; //#@tail
  list.head = node; //#@done
}`,
  },
  'insert-tail': {
    python: `
def insert_at_tail(lst, data): #@start
    node = Node(data) #@create
    node.prev = lst.tail #@link-node
    if lst.tail:
        lst.tail.next = node #@link-back
    else:
        lst.head = node #@head
    lst.tail = node #@done`,
    java: `
void insertAtTail(LinkedList list, int data) { //#@start
    Node node = new Node(data); //#@create
    node.prev = list.tail; //#@link-node
    if (list.tail != null) list.tail.next = node; //#@link-back
    else list.head = node; //#@head
    list.tail = node; //#@done
}`,
    cpp: `
void insertAtTail(LinkedList& list, int data) { //#@start
    Node* node = new Node(data); //#@create
    node->prev = list.tail; //#@link-node
    if (list.tail) list.tail->next = node; //#@link-back
    else list.head = node; //#@head
    list.tail = node; //#@done
}`,
    javascript: `
function insertAtTail(list, data) { //#@start
  const node = new Node(data); //#@create
  node.prev = list.tail; //#@link-node
  if (list.tail) list.tail.next = node; //#@link-back
  else list.head = node; //#@head
  list.tail = node; //#@done
}`,
  },
  'insert-index': {
    python: `
def insert_at_index(lst, index, data): #@start
    prev, current = None, lst.head #@first
    for _ in range(index):
        prev, current = current, current.next #@walk
    node = Node(data) #@create
    node.prev, node.next = prev, current #@link-node
    if prev:
        prev.next = node #@link-prev
    else:
        lst.head = node #@head
    if current:
        current.prev = node #@link-next
    else:
        lst.tail = node #@tail
    return node #@done`,
    java: `
void insertAtIndex(LinkedList list, int index, int data) { //#@start
    Node prev = null; //#@first
    Node current = list.head; //#@first
    for (int i = 0; i < index; i++) {
        prev = current; //#@walk
        current = current.next; //#@walk
    }
    Node node = new Node(data); //#@create
    node.prev = prev; //#@link-node
    node.next = current; //#@link-node
    if (prev != null) prev.next = node; //#@link-prev
    else list.head = node; //#@head
    if (current != null) current.prev = node; //#@link-next
    else list.tail = node; //#@tail
} //#@done`,
    cpp: `
void insertAtIndex(LinkedList& list, int index, int data) { //#@start
    Node* prev = nullptr; //#@first
    Node* current = list.head; //#@first
    for (int i = 0; i < index; i++) {
        prev = current; //#@walk
        current = current->next; //#@walk
    }
    Node* node = new Node(data); //#@create
    node->prev = prev; //#@link-node
    node->next = current; //#@link-node
    if (prev) prev->next = node; //#@link-prev
    else list.head = node; //#@head
    if (current) current->prev = node; //#@link-next
    else list.tail = node; //#@tail
} //#@done`,
    javascript: `
function insertAtIndex(list, index, data) { //#@start
  let prev = null; //#@first
  let current = list.head; //#@first
  for (let i = 0; i < index; i++) {
    prev = current; //#@walk
    current = current.next; //#@walk
  }
  const node = new Node(data); //#@create
  node.prev = prev; //#@link-node
  node.next = current; //#@link-node
  if (prev) prev.next = node; //#@link-prev
  else list.head = node; //#@head
  if (current) current.prev = node; //#@link-next
  else list.tail = node; //#@tail
  return node; //#@done
}`,
  },
  'delete-head': {
    python: `
def delete_head(lst): #@start
    first = lst.head
    if first is None:
        return None #@empty
    lst.head = first.next #@unlink
    if lst.head:
        lst.head.prev = None #@clear
    else:
        lst.tail = None #@clear-tail
    return first #@done`,
    java: `
void deleteHead(LinkedList list) { //#@start
    if (list.head == null) return; //#@empty
    list.head = list.head.next; //#@unlink
    if (list.head != null) list.head.prev = null; //#@clear
    else list.tail = null; //#@clear-tail
} //#@done`,
    cpp: `
void deleteHead(LinkedList& list) { //#@start
    Node* first = list.head;
    if (!first) return; //#@empty
    list.head = first->next; //#@unlink
    if (list.head) list.head->prev = nullptr; //#@clear
    else list.tail = nullptr; //#@clear-tail
    delete first; //#@done
}`,
    javascript: `
function deleteHead(list) { //#@start
  const first = list.head;
  if (!first) return null; //#@empty
  list.head = first.next; //#@unlink
  if (list.head) list.head.prev = null; //#@clear
  else list.tail = null; //#@clear-tail
  return first; //#@done
}`,
  },
  'delete-tail': {
    python: `
def delete_tail(lst): #@start
    last = lst.tail
    if last is None:
        return None #@empty
    lst.tail = last.prev #@unlink
    if lst.tail:
        lst.tail.next = None #@clear
    else:
        lst.head = None #@clear-head
    return last #@done`,
    java: `
void deleteTail(LinkedList list) { //#@start
    if (list.tail == null) return; //#@empty
    list.tail = list.tail.prev; //#@unlink
    if (list.tail != null) list.tail.next = null; //#@clear
    else list.head = null; //#@clear-head
} //#@done`,
    cpp: `
void deleteTail(LinkedList& list) { //#@start
    Node* last = list.tail;
    if (!last) return; //#@empty
    list.tail = last->prev; //#@unlink
    if (list.tail) list.tail->next = nullptr; //#@clear
    else list.head = nullptr; //#@clear-head
    delete last; //#@done
}`,
    javascript: `
function deleteTail(list) { //#@start
  const last = list.tail;
  if (!last) return null; //#@empty
  list.tail = last.prev; //#@unlink
  if (list.tail) list.tail.next = null; //#@clear
  else list.head = null; //#@clear-head
  return last; //#@done
}`,
  },
  'delete-value': {
    python: `
def delete_value(lst, data): #@start
    current = lst.head #@first
    while current and current.data != data: #@compare
        current = current.next #@walk
    if current is None:
        return None #@missing
    if current.prev:
        current.prev.next = current.next #@skip-next
    else:
        lst.head = current.next #@head
    if current.next:
        current.next.prev = current.prev #@skip-prev
    else:
        lst.tail = current.prev #@tail
    return current #@done`,
    java: `
void deleteValue(LinkedList list, int data) { //#@start
    Node current = list.head; //#@first
    while (current != null && current.data != data) { //#@compare
        current = current.next; //#@walk
    }
    if (current == null) return; //#@missing
    if (current.prev != null) current.prev.next = current.next; //#@skip-next
    else list.head = current.next; //#@head
    if (current.next != null) current.next.prev = current.prev; //#@skip-prev
    else list.tail = current.prev; //#@tail
} //#@done`,
    cpp: `
void deleteValue(LinkedList& list, int data) { //#@start
    Node* current = list.head; //#@first
    while (current && current->data != data) { //#@compare
        current = current->next; //#@walk
    }
    if (!current) return; //#@missing
    if (current->prev) current->prev->next = current->next; //#@skip-next
    else list.head = current->next; //#@head
    if (current->next) current->next->prev = current->prev; //#@skip-prev
    else list.tail = current->prev; //#@tail
    delete current; //#@done
}`,
    javascript: `
function deleteValue(list, data) { //#@start
  let current = list.head; //#@first
  while (current && current.data !== data) { //#@compare
    current = current.next; //#@walk
  }
  if (!current) return null; //#@missing
  if (current.prev) current.prev.next = current.next; //#@skip-next
  else list.head = current.next; //#@head
  if (current.next) current.next.prev = current.prev; //#@skip-prev
  else list.tail = current.prev; //#@tail
  return current; //#@done
}`,
  },
  'delete-index': {
    python: `
def delete_at_index(lst, index): #@start
    current = lst.head #@first
    for _ in range(index):
        current = current.next #@walk
    if current.prev:
        current.prev.next = current.next #@skip-next
    else:
        lst.head = current.next #@head
    if current.next:
        current.next.prev = current.prev #@skip-prev
    else:
        lst.tail = current.prev #@tail
    return current #@done`,
    java: `
void deleteAtIndex(LinkedList list, int index) { //#@start
    Node current = list.head; //#@first
    for (int i = 0; i < index; i++) {
        current = current.next; //#@walk
    }
    if (current.prev != null) current.prev.next = current.next; //#@skip-next
    else list.head = current.next; //#@head
    if (current.next != null) current.next.prev = current.prev; //#@skip-prev
    else list.tail = current.prev; //#@tail
} //#@done`,
    cpp: `
void deleteAtIndex(LinkedList& list, int index) { //#@start
    Node* current = list.head; //#@first
    for (int i = 0; i < index; i++) {
        current = current->next; //#@walk
    }
    if (current->prev) current->prev->next = current->next; //#@skip-next
    else list.head = current->next; //#@head
    if (current->next) current->next->prev = current->prev; //#@skip-prev
    else list.tail = current->prev; //#@tail
    delete current; //#@done
}`,
    javascript: `
function deleteAtIndex(list, index) { //#@start
  let current = list.head; //#@first
  for (let i = 0; i < index; i++) {
    current = current.next; //#@walk
  }
  if (current.prev) current.prev.next = current.next; //#@skip-next
  else list.head = current.next; //#@head
  if (current.next) current.next.prev = current.prev; //#@skip-prev
  else list.tail = current.prev; //#@tail
  return current; //#@done
}`,
  },
  reverse: {
    python: `
def reverse(lst):
    current = lst.head #@start
    while current:
        next_node = current.next #@swap
        current.next = current.prev #@swap
        current.prev = next_node #@swap
        current = current.prev #@move
    lst.head, lst.tail = lst.tail, lst.head #@done`,
    java: `
void reverse(LinkedList list) {
    Node current = list.head; //#@start
    while (current != null) {
        Node next = current.next; //#@swap
        current.next = current.prev; //#@swap
        current.prev = next; //#@swap
        current = current.prev; //#@move
    }
    Node oldHead = list.head; //#@done
    list.head = list.tail; //#@done
    list.tail = oldHead; //#@done
}`,
    cpp: `
void reverse(LinkedList& list) {
    Node* current = list.head; //#@start
    while (current) {
        std::swap(current->next, current->prev); //#@swap
        current = current->prev; //#@move
    }
    std::swap(list.head, list.tail); //#@done
}`,
    javascript: `
function reverse(list) {
  let current = list.head; //#@start
  while (current) {
    const next = current.next; //#@swap
    current.next = current.prev; //#@swap
    current.prev = next; //#@swap
    current = current.prev; //#@move
  }
  [list.head, list.tail] = [list.tail, list.head]; //#@done
}`,
  },
  'nth-from-end': {
    python: `
def remove_nth_from_end(lst, n):
    current = lst.tail #@start
    for _ in range(n - 1):
        current = current.prev #@walk
    if current.prev:
        current.prev.next = current.next #@skip-next
    else:
        lst.head = current.next #@head
    if current.next:
        current.next.prev = current.prev #@skip-prev
    else:
        lst.tail = current.prev #@tail
    return current #@done`,
    java: `
void removeNthFromEnd(LinkedList list, int n) {
    Node current = list.tail; //#@start
    for (int i = 0; i < n - 1; i++) {
        current = current.prev; //#@walk
    }
    if (current.prev != null) current.prev.next = current.next; //#@skip-next
    else list.head = current.next; //#@head
    if (current.next != null) current.next.prev = current.prev; //#@skip-prev
    else list.tail = current.prev; //#@tail
} //#@done`,
    cpp: `
void removeNthFromEnd(LinkedList& list, int n) {
    Node* current = list.tail; //#@start
    for (int i = 0; i < n - 1; i++) {
        current = current->prev; //#@walk
    }
    if (current->prev) current->prev->next = current->next; //#@skip-next
    else list.head = current->next; //#@head
    if (current->next) current->next->prev = current->prev; //#@skip-prev
    else list.tail = current->prev; //#@tail
    delete current; //#@done
}`,
    javascript: `
function removeNthFromEnd(list, n) {
  let current = list.tail; //#@start
  for (let i = 0; i < n - 1; i++) {
    current = current.prev; //#@walk
  }
  if (current.prev) current.prev.next = current.next; //#@skip-next
  else list.head = current.next; //#@head
  if (current.next) current.next.prev = current.prev; //#@skip-prev
  else list.tail = current.prev; //#@tail
  return current; //#@done
}`,
  },
  merge: {
    python: `
def merge(a, b):
    dummy = tail = Node(0) #@start
    while a and b:
        if a.data <= b.data: #@compare
            tail.next = a #@take-a
            a = a.next #@take-a
        else:
            tail.next = b #@take-b
            b = b.next #@take-b
        tail.next.prev = tail #@advance
        tail = tail.next #@advance
    tail.next = a or b #@rest
    if tail.next:
        tail.next.prev = tail #@rest
    head = dummy.next
    if head:
        head.prev = None #@done
    return head #@done`,
    java: `
Node merge(Node a, Node b) {
    Node dummy = new Node(0), tail = dummy; //#@start
    while (a != null && b != null) {
        if (a.data <= b.data) { //#@compare
            tail.next = a; //#@take-a
            a = a.next; //#@take-a
        } else {
            tail.next = b; //#@take-b
            b = b.next; //#@take-b
        }
        tail.next.prev = tail; //#@advance
        tail = tail.next; //#@advance
    }
    tail.next = a != null ? a : b; //#@rest
    if (tail.next != null) tail.next.prev = tail; //#@rest
    Node head = dummy.next;
    if (head != null) head.prev = null; //#@done
    return head; //#@done
}`,
    cpp: `
Node* merge(Node* a, Node* b) {
    Node dummy(0); //#@start
    Node* tail = &dummy; //#@start
    while (a && b) {
        if (a->data <= b->data) { //#@compare
            tail->next = a; //#@take-a
            a = a->next; //#@take-a
        } else {
            tail->next = b; //#@take-b
            b = b->next; //#@take-b
        }
        tail->next->prev = tail; //#@advance
        tail = tail->next; //#@advance
    }
    tail->next = a ? a : b; //#@rest
    if (tail->next) tail->next->prev = tail; //#@rest
    Node* head = dummy.next;
    if (head) head->prev = nullptr; //#@done
    return head; //#@done
}`,
    javascript: `
function merge(a, b) {
  const dummy = new Node(0); //#@start
  let tail = dummy; //#@start
  while (a && b) {
    if (a.data <= b.data) { //#@compare
      tail.next = a; //#@take-a
      a = a.next; //#@take-a
    } else {
      tail.next = b; //#@take-b
      b = b.next; //#@take-b
    }
    tail.next.prev = tail; //#@advance
    tail = tail.next; //#@advance
  }
  tail.next = a || b; //#@rest
  if (tail.next) tail.next.prev = tail; //#@rest
  const head = dummy.next;
  if (head) head.prev = null; //#@done
  return head; //#@done
}`,
  },
  // These only follow `next`, so nothing changes.
  search: singlyLinkedListCode.search,
  middle: singlyLinkedListCode.middle,
  cycle: singlyLinkedListCode.cycle,
};
