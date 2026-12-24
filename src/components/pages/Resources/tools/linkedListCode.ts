import { ListOperation } from 'utils/shared/linkedListSteps';

/**
 * The code beside each singly linked list operation. `#@name` ties a line to
 * the steps in linkedListSteps.ts. Every function takes the head and, if it
 * changes the list, returns the new one.
 */
export const singlyLinkedListCode: Record<ListOperation, Record<string, string>> = {
  'insert-head': {
    python: `
def insert_at_head(head, data): #@start
    node = Node(data) #@create
    node.next = head #@link-node
    return node #@done`,
    java: `
Node insertAtHead(Node head, int data) { //#@start
    Node node = new Node(data); //#@create
    node.next = head; //#@link-node
    return node; //#@done
}`,
    cpp: `
Node* insertAtHead(Node* head, int data) { //#@start
    Node* node = new Node(data); //#@create
    node->next = head; //#@link-node
    return node; //#@done
}`,
    javascript: `
function insertAtHead(head, data) { //#@start
  const node = new Node(data); //#@create
  node.next = head; //#@link-node
  return node; //#@done
}`,
  },
  'insert-tail': {
    python: `
def insert_at_tail(head, data): #@start
    node = Node(data) #@create
    if head is None:
        return node #@empty
    current = head #@first
    while current.next: #@stop
        current = current.next #@walk
    current.next = node #@link
    return head #@done`,
    java: `
Node insertAtTail(Node head, int data) { //#@start
    Node node = new Node(data); //#@create
    if (head == null) return node; //#@empty
    Node current = head; //#@first
    while (current.next != null) { //#@stop
        current = current.next; //#@walk
    }
    current.next = node; //#@link
    return head; //#@done
}`,
    cpp: `
Node* insertAtTail(Node* head, int data) { //#@start
    Node* node = new Node(data); //#@create
    if (!head) return node; //#@empty
    Node* current = head; //#@first
    while (current->next) { //#@stop
        current = current->next; //#@walk
    }
    current->next = node; //#@link
    return head; //#@done
}`,
    javascript: `
function insertAtTail(head, data) { //#@start
  const node = new Node(data); //#@create
  if (!head) return node; //#@empty
  let current = head; //#@first
  while (current.next) { //#@stop
    current = current.next; //#@walk
  }
  current.next = node; //#@link
  return head; //#@done
}`,
  },
  'insert-index': {
    python: `
def insert_at_index(head, index, data): #@start
    if index == 0:
        return Node(data, head) #@front
    prev = head #@first
    for _ in range(index - 1):
        prev = prev.next #@walk
    node = Node(data) #@create
    node.next = prev.next #@link-node
    prev.next = node #@link-prev
    return head #@done`,
    java: `
Node insertAtIndex(Node head, int index, int data) { //#@start
    if (index == 0) return new Node(data, head); //#@front
    Node prev = head; //#@first
    for (int i = 0; i < index - 1; i++) {
        prev = prev.next; //#@walk
    }
    Node node = new Node(data); //#@create
    node.next = prev.next; //#@link-node
    prev.next = node; //#@link-prev
    return head; //#@done
}`,
    cpp: `
Node* insertAtIndex(Node* head, int index, int data) { //#@start
    if (index == 0) return new Node(data, head); //#@front
    Node* prev = head; //#@first
    for (int i = 0; i < index - 1; i++) {
        prev = prev->next; //#@walk
    }
    Node* node = new Node(data); //#@create
    node->next = prev->next; //#@link-node
    prev->next = node; //#@link-prev
    return head; //#@done
}`,
    javascript: `
function insertAtIndex(head, index, data) { //#@start
  if (index === 0) return new Node(data, head); //#@front
  let prev = head; //#@first
  for (let i = 0; i < index - 1; i++) {
    prev = prev.next; //#@walk
  }
  const node = new Node(data); //#@create
  node.next = prev.next; //#@link-node
  prev.next = node; //#@link-prev
  return head; //#@done
}`,
  },
  'delete-head': {
    python: `
def delete_head(head): #@start
    if head is None:
        return None #@empty
    rest = head.next #@unlink
    return rest #@done`,
    java: `
Node deleteHead(Node head) { //#@start
    if (head == null) return null; //#@empty
    Node rest = head.next; //#@unlink
    return rest; //#@done
}`,
    cpp: `
Node* deleteHead(Node* head) { //#@start
    if (!head) return nullptr; //#@empty
    Node* rest = head->next; //#@unlink
    delete head;
    return rest; //#@done
}`,
    javascript: `
function deleteHead(head) { //#@start
  if (!head) return null; //#@empty
  const rest = head.next; //#@unlink
  return rest; //#@done
}`,
  },
  'delete-tail': {
    python: `
def delete_tail(head): #@start
    if head is None:
        return None #@empty
    if head.next is None:
        return None #@single
    prev = head #@first
    while prev.next.next: #@stop
        prev = prev.next #@walk
    prev.next = None #@unlink
    return head #@done`,
    java: `
Node deleteTail(Node head) { //#@start
    if (head == null) return null; //#@empty
    if (head.next == null) return null; //#@single
    Node prev = head; //#@first
    while (prev.next.next != null) { //#@stop
        prev = prev.next; //#@walk
    }
    prev.next = null; //#@unlink
    return head; //#@done
}`,
    cpp: `
Node* deleteTail(Node* head) { //#@start
    if (!head) return nullptr; //#@empty
    if (!head->next) { //#@single
        delete head;
        return nullptr;
    }
    Node* prev = head; //#@first
    while (prev->next->next) { //#@stop
        prev = prev->next; //#@walk
    }
    delete prev->next;
    prev->next = nullptr; //#@unlink
    return head; //#@done
}`,
    javascript: `
function deleteTail(head) { //#@start
  if (!head) return null; //#@empty
  if (!head.next) return null; //#@single
  let prev = head; //#@first
  while (prev.next.next) { //#@stop
    prev = prev.next; //#@walk
  }
  prev.next = null; //#@unlink
  return head; //#@done
}`,
  },
  'delete-value': {
    python: `
def delete_value(head, data): #@start
    prev, current = None, head #@first
    while current and current.data != data: #@compare
        prev, current = current, current.next #@walk
    if current is None:
        return head #@missing
    if prev is None:
        return head.next #@front
    prev.next = current.next #@unlink
    return head #@done`,
    java: `
Node deleteValue(Node head, int data) { //#@start
    Node prev = null; //#@first
    Node current = head; //#@first
    while (current != null && current.data != data) { //#@compare
        prev = current; //#@walk
        current = current.next; //#@walk
    }
    if (current == null) return head; //#@missing
    if (prev == null) return head.next; //#@front
    prev.next = current.next; //#@unlink
    return head; //#@done
}`,
    cpp: `
Node* deleteValue(Node* head, int data) { //#@start
    Node* prev = nullptr; //#@first
    Node* current = head; //#@first
    while (current && current->data != data) { //#@compare
        prev = current; //#@walk
        current = current->next; //#@walk
    }
    if (!current) return head; //#@missing
    if (!prev) head = current->next; //#@front
    else prev->next = current->next; //#@unlink
    delete current;
    return head; //#@done
}`,
    javascript: `
function deleteValue(head, data) { //#@start
  let prev = null; //#@first
  let current = head; //#@first
  while (current && current.data !== data) { //#@compare
    prev = current; //#@walk
    current = current.next; //#@walk
  }
  if (!current) return head; //#@missing
  if (!prev) return head.next; //#@front
  prev.next = current.next; //#@unlink
  return head; //#@done
}`,
  },
  'delete-index': {
    python: `
def delete_at_index(head, index): #@start
    if index == 0:
        return head.next #@front
    prev = head #@first
    for _ in range(index - 1):
        prev = prev.next #@walk
    prev.next = prev.next.next #@unlink
    return head #@done`,
    java: `
Node deleteAtIndex(Node head, int index) { //#@start
    if (index == 0) return head.next; //#@front
    Node prev = head; //#@first
    for (int i = 0; i < index - 1; i++) {
        prev = prev.next; //#@walk
    }
    prev.next = prev.next.next; //#@unlink
    return head; //#@done
}`,
    cpp: `
Node* deleteAtIndex(Node* head, int index) { //#@start
    if (index == 0) { //#@front
        Node* rest = head->next;
        delete head;
        return rest;
    }
    Node* prev = head; //#@first
    for (int i = 0; i < index - 1; i++) {
        prev = prev->next; //#@walk
    }
    Node* target = prev->next;
    prev->next = target->next; //#@unlink
    delete target;
    return head; //#@done
}`,
    javascript: `
function deleteAtIndex(head, index) { //#@start
  if (index === 0) return head.next; //#@front
  let prev = head; //#@first
  for (let i = 0; i < index - 1; i++) {
    prev = prev.next; //#@walk
  }
  prev.next = prev.next.next; //#@unlink
  return head; //#@done
}`,
  },
  search: {
    python: `
def search(head, data): #@start
    current = head #@first
    index = 0
    while current:
        if current.data == data: #@compare
            return index #@found
        current = current.next #@walk
        index += 1
    return -1 #@missing`,
    java: `
int search(Node head, int data) { //#@start
    Node current = head; //#@first
    int index = 0;
    while (current != null) {
        if (current.data == data) { //#@compare
            return index; //#@found
        }
        current = current.next; //#@walk
        index++;
    }
    return -1; //#@missing
}`,
    cpp: `
int search(Node* head, int data) { //#@start
    Node* current = head; //#@first
    int index = 0;
    while (current) {
        if (current->data == data) { //#@compare
            return index; //#@found
        }
        current = current->next; //#@walk
        index++;
    }
    return -1; //#@missing
}`,
    javascript: `
function search(head, data) { //#@start
  let current = head; //#@first
  let index = 0;
  while (current) {
    if (current.data === data) { //#@compare
      return index; //#@found
    }
    current = current.next; //#@walk
    index++;
  }
  return -1; //#@missing
}`,
  },
  reverse: {
    python: `
def reverse(head):
    prev = None #@start
    current = head #@start
    while current:
        next_node = current.next #@save
        current.next = prev #@flip
        prev = current #@move
        current = next_node #@move
    return prev #@done`,
    java: `
Node reverse(Node head) {
    Node prev = null; //#@start
    Node current = head; //#@start
    while (current != null) {
        Node next = current.next; //#@save
        current.next = prev; //#@flip
        prev = current; //#@move
        current = next; //#@move
    }
    return prev; //#@done
}`,
    cpp: `
Node* reverse(Node* head) {
    Node* prev = nullptr; //#@start
    Node* current = head; //#@start
    while (current) {
        Node* next = current->next; //#@save
        current->next = prev; //#@flip
        prev = current; //#@move
        current = next; //#@move
    }
    return prev; //#@done
}`,
    javascript: `
function reverse(head) {
  let prev = null; //#@start
  let current = head; //#@start
  while (current) {
    const next = current.next; //#@save
    current.next = prev; //#@flip
    prev = current; //#@move
    current = next; //#@move
  }
  return prev; //#@done
}`,
  },
  middle: {
    python: `
def find_middle(head):
    slow = fast = head #@start
    while fast and fast.next:
        slow = slow.next #@move
        fast = fast.next.next #@move
    return slow #@done`,
    java: `
Node findMiddle(Node head) {
    Node slow = head, fast = head; //#@start
    while (fast != null && fast.next != null) {
        slow = slow.next; //#@move
        fast = fast.next.next; //#@move
    }
    return slow; //#@done
}`,
    cpp: `
Node* findMiddle(Node* head) {
    Node *slow = head, *fast = head; //#@start
    while (fast && fast->next) {
        slow = slow->next; //#@move
        fast = fast->next->next; //#@move
    }
    return slow; //#@done
}`,
    javascript: `
function findMiddle(head) {
  let slow = head, fast = head; //#@start
  while (fast && fast.next) {
    slow = slow.next; //#@move
    fast = fast.next.next; //#@move
  }
  return slow; //#@done
}`,
  },
  cycle: {
    python: `
def find_cycle(head):
    slow = fast = head #@start
    while fast and fast.next:
        slow = slow.next #@move
        fast = fast.next.next #@move
        if slow is fast: #@meet
            slow = head #@restart
            while slow is not fast:
                slow = slow.next #@together
                fast = fast.next #@together
            return slow #@found
    return None #@none`,
    java: `
Node findCycle(Node head) {
    Node slow = head, fast = head; //#@start
    while (fast != null && fast.next != null) {
        slow = slow.next; //#@move
        fast = fast.next.next; //#@move
        if (slow == fast) { //#@meet
            slow = head; //#@restart
            while (slow != fast) {
                slow = slow.next; //#@together
                fast = fast.next; //#@together
            }
            return slow; //#@found
        }
    }
    return null; //#@none
}`,
    cpp: `
Node* findCycle(Node* head) {
    Node *slow = head, *fast = head; //#@start
    while (fast && fast->next) {
        slow = slow->next; //#@move
        fast = fast->next->next; //#@move
        if (slow == fast) { //#@meet
            slow = head; //#@restart
            while (slow != fast) {
                slow = slow->next; //#@together
                fast = fast->next; //#@together
            }
            return slow; //#@found
        }
    }
    return nullptr; //#@none
}`,
    javascript: `
function findCycle(head) {
  let slow = head, fast = head; //#@start
  while (fast && fast.next) {
    slow = slow.next; //#@move
    fast = fast.next.next; //#@move
    if (slow === fast) { //#@meet
      slow = head; //#@restart
      while (slow !== fast) {
        slow = slow.next; //#@together
        fast = fast.next; //#@together
      }
      return slow; //#@found
    }
  }
  return null; //#@none
}`,
  },
  'nth-from-end': {
    python: `
def remove_nth_from_end(head, n):
    slow = fast = head #@start
    for _ in range(n):
        fast = fast.next #@lead
    if fast is None:
        return head.next #@front
    while fast.next: #@stop
        slow = slow.next #@move
        fast = fast.next #@move
    slow.next = slow.next.next #@unlink
    return head #@done`,
    java: `
Node removeNthFromEnd(Node head, int n) {
    Node slow = head, fast = head; //#@start
    for (int i = 0; i < n; i++) {
        fast = fast.next; //#@lead
    }
    if (fast == null) return head.next; //#@front
    while (fast.next != null) { //#@stop
        slow = slow.next; //#@move
        fast = fast.next; //#@move
    }
    slow.next = slow.next.next; //#@unlink
    return head; //#@done
}`,
    cpp: `
Node* removeNthFromEnd(Node* head, int n) {
    Node *slow = head, *fast = head; //#@start
    for (int i = 0; i < n; i++) {
        fast = fast->next; //#@lead
    }
    if (!fast) { //#@front
        Node* rest = head->next;
        delete head;
        return rest;
    }
    while (fast->next) { //#@stop
        slow = slow->next; //#@move
        fast = fast->next; //#@move
    }
    Node* target = slow->next;
    slow->next = target->next; //#@unlink
    delete target;
    return head; //#@done
}`,
    javascript: `
function removeNthFromEnd(head, n) {
  let slow = head, fast = head; //#@start
  for (let i = 0; i < n; i++) {
    fast = fast.next; //#@lead
  }
  if (!fast) return head.next; //#@front
  while (fast.next) { //#@stop
    slow = slow.next; //#@move
    fast = fast.next; //#@move
  }
  slow.next = slow.next.next; //#@unlink
  return head; //#@done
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
        tail = tail.next #@advance
    tail.next = a or b #@rest
    return dummy.next #@done`,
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
        tail = tail.next; //#@advance
    }
    tail.next = a != null ? a : b; //#@rest
    return dummy.next; //#@done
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
        tail = tail->next; //#@advance
    }
    tail->next = a ? a : b; //#@rest
    return dummy.next; //#@done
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
    tail = tail.next; //#@advance
  }
  tail.next = a || b; //#@rest
  return dummy.next; //#@done
}`,
  },
};
