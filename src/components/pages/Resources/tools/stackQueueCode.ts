/** The code beside each structure. `#@name` ties a line to the steps in stackQueueSteps.ts. */
export const stackQueueCode = {
  stack: {
    python: `
class Stack:
    def __init__(self):
        self.items = []

    def push(self, value): #@push
        self.items.append(value) #@add

    def pop(self): #@pop
        if not self.items:
            return None #@pop-empty
        return self.items.pop() #@take

    def peek(self):
        if not self.items:
            return None #@peek-empty
        return self.items[-1] #@look`,
    java: `
class Stack {
    private final List<String> items = new ArrayList<>();

    void push(String value) { //#@push
        items.add(value); //#@add
    }

    String pop() { //#@pop
        if (items.isEmpty()) return null; //#@pop-empty
        return items.remove(items.size() - 1); //#@take
    }

    String peek() {
        if (items.isEmpty()) return null; //#@peek-empty
        return items.get(items.size() - 1); //#@look
    }
}`,
    cpp: `
class Stack {
    std::vector<std::string> items;

public:
    void push(std::string value) { //#@push
        items.push_back(value); //#@add
    }

    std::string pop() { //#@pop
        if (items.empty()) return ""; //#@pop-empty
        std::string value = items.back();
        items.pop_back(); //#@take
        return value;
    }

    std::string peek() {
        if (items.empty()) return ""; //#@peek-empty
        return items.back(); //#@look
    }
};`,
    javascript: `
class Stack {
  items = [];

  push(value) { //#@push
    this.items.push(value); //#@add
  }

  pop() { //#@pop
    if (!this.items.length) return null; //#@pop-empty
    return this.items.pop(); //#@take
  }

  peek() {
    if (!this.items.length) return null; //#@peek-empty
    return this.items[this.items.length - 1]; //#@look
  }
}`,
  },
  queue: {
    python: `
class Queue:
    def __init__(self):
        self.front = self.rear = None

    def enqueue(self, value):
        node = Node(value) #@create
        if self.rear:
            self.rear.next = node #@link
        else:
            self.front = node #@first
        self.rear = node #@rear

    def dequeue(self):
        if self.front is None:
            return None #@dequeue-empty
        node = self.front #@take
        self.front = node.next #@advance
        if self.front is None:
            self.rear = None #@last
        return node.value #@return

    def peek(self):
        if self.front is None:
            return None #@peek-empty
        return self.front.value #@look`,
    java: `
class Queue {
    private Node front, rear;

    void enqueue(String value) {
        Node node = new Node(value); //#@create
        if (rear != null) rear.next = node; //#@link
        else front = node; //#@first
        rear = node; //#@rear
    }

    String dequeue() {
        if (front == null) return null; //#@dequeue-empty
        Node node = front; //#@take
        front = node.next; //#@advance
        if (front == null) rear = null; //#@last
        return node.value; //#@return
    }

    String peek() {
        if (front == null) return null; //#@peek-empty
        return front.value; //#@look
    }
}`,
    cpp: `
class Queue {
    Node* front = nullptr;
    Node* rear = nullptr;

public:
    void enqueue(std::string value) {
        Node* node = new Node{value}; //#@create
        if (rear) rear->next = node; //#@link
        else front = node; //#@first
        rear = node; //#@rear
    }

    std::string dequeue() {
        if (!front) return ""; //#@dequeue-empty
        Node* node = front; //#@take
        front = node->next; //#@advance
        if (!front) rear = nullptr; //#@last
        std::string value = node->value;
        delete node;
        return value; //#@return
    }

    std::string peek() {
        if (!front) return ""; //#@peek-empty
        return front->value; //#@look
    }
};`,
    javascript: `
class Queue {
  front = null;
  rear = null;

  enqueue(value) {
    const node = { value, next: null }; //#@create
    if (this.rear) this.rear.next = node; //#@link
    else this.front = node; //#@first
    this.rear = node; //#@rear
  }

  dequeue() {
    if (!this.front) return null; //#@dequeue-empty
    const node = this.front; //#@take
    this.front = node.next; //#@advance
    if (!this.front) this.rear = null; //#@last
    return node.value; //#@return
  }

  peek() {
    if (!this.front) return null; //#@peek-empty
    return this.front.value; //#@look
  }
}`,
  },
  'circular-queue': {
    python: `
class CircularQueue:
    def __init__(self, capacity):
        self.items = [None] * capacity
        self.capacity = capacity
        self.front = 0
        self.rear = capacity - 1
        self.size = 0

    def enqueue(self, value): #@add-rear
        if self.size == self.capacity:
            return False #@add-rear-full
        self.rear = (self.rear + 1) % self.capacity #@add-rear-move
        self.items[self.rear] = value #@add-rear-write
        self.size += 1
        return True

    def dequeue(self):
        if self.size == 0:
            return None #@remove-front-empty
        value = self.items[self.front] #@remove-front-read
        self.items[self.front] = None
        self.front = (self.front + 1) % self.capacity #@remove-front-move
        self.size -= 1
        return value

    def peek(self):
        if self.size == 0:
            return None #@peek-front-empty
        return self.items[self.front] #@peek-front-look`,
    java: `
class CircularQueue {
    private final String[] items;
    private int front = 0, rear, size = 0;

    CircularQueue(int capacity) {
        items = new String[capacity];
        rear = capacity - 1;
    }

    boolean enqueue(String value) { //#@add-rear
        if (size == items.length) return false; //#@add-rear-full
        rear = (rear + 1) % items.length; //#@add-rear-move
        items[rear] = value; //#@add-rear-write
        size++;
        return true;
    }

    String dequeue() {
        if (size == 0) return null; //#@remove-front-empty
        String value = items[front]; //#@remove-front-read
        items[front] = null;
        front = (front + 1) % items.length; //#@remove-front-move
        size--;
        return value;
    }

    String peek() {
        if (size == 0) return null; //#@peek-front-empty
        return items[front]; //#@peek-front-look
    }
}`,
    cpp: `
class CircularQueue {
    std::vector<std::string> items;
    int n, front = 0, rear, size = 0;

public:
    CircularQueue(int capacity) : items(capacity), n(capacity), rear(capacity - 1) {}

    bool enqueue(std::string value) { //#@add-rear
        if (size == n) return false; //#@add-rear-full
        rear = (rear + 1) % n; //#@add-rear-move
        items[rear] = value; //#@add-rear-write
        size++;
        return true;
    }

    std::string dequeue() {
        if (size == 0) return ""; //#@remove-front-empty
        std::string value = items[front]; //#@remove-front-read
        items[front] = "";
        front = (front + 1) % n; //#@remove-front-move
        size--;
        return value;
    }

    std::string peek() {
        if (size == 0) return ""; //#@peek-front-empty
        return items[front]; //#@peek-front-look
    }
};`,
    javascript: `
class CircularQueue {
  constructor(capacity) {
    this.items = Array(capacity).fill(null);
    this.capacity = capacity;
    this.front = 0;
    this.rear = capacity - 1;
    this.size = 0;
  }

  enqueue(value) { //#@add-rear
    if (this.size === this.capacity) return false; //#@add-rear-full
    this.rear = (this.rear + 1) % this.capacity; //#@add-rear-move
    this.items[this.rear] = value; //#@add-rear-write
    this.size++;
    return true;
  }

  dequeue() {
    if (this.size === 0) return null; //#@remove-front-empty
    const value = this.items[this.front]; //#@remove-front-read
    this.items[this.front] = null;
    this.front = (this.front + 1) % this.capacity; //#@remove-front-move
    this.size--;
    return value;
  }

  peek() {
    if (this.size === 0) return null; //#@peek-front-empty
    return this.items[this.front]; //#@peek-front-look
  }
}`,
  },
  deque: {
    python: `
class Deque:
    def __init__(self, capacity):
        self.items = [None] * capacity
        self.capacity = capacity
        self.front = 0
        self.rear = capacity - 1
        self.size = 0

    def add_front(self, value): #@add-front
        if self.size == self.capacity:
            return False #@add-front-full
        n = self.capacity
        self.front = (self.front - 1 + n) % n #@add-front-move
        self.items[self.front] = value #@add-front-write
        self.size += 1
        return True

    def add_rear(self, value): #@add-rear
        if self.size == self.capacity:
            return False #@add-rear-full
        self.rear = (self.rear + 1) % self.capacity #@add-rear-move
        self.items[self.rear] = value #@add-rear-write
        self.size += 1
        return True

    def remove_front(self):
        if self.size == 0:
            return None #@remove-front-empty
        value = self.items[self.front] #@remove-front-read
        self.items[self.front] = None
        self.front = (self.front + 1) % self.capacity #@remove-front-move
        self.size -= 1
        return value

    def remove_rear(self):
        if self.size == 0:
            return None #@remove-rear-empty
        value = self.items[self.rear] #@remove-rear-read
        self.items[self.rear] = None
        n = self.capacity
        self.rear = (self.rear - 1 + n) % n #@remove-rear-move
        self.size -= 1
        return value

    def peek_front(self):
        if self.size == 0:
            return None #@peek-front-empty
        return self.items[self.front] #@peek-front-look

    def peek_rear(self):
        if self.size == 0:
            return None #@peek-rear-empty
        return self.items[self.rear] #@peek-rear-look`,
    java: `
class Deque {
    private final String[] items;
    private int front = 0, rear, size = 0;

    Deque(int capacity) {
        items = new String[capacity];
        rear = capacity - 1;
    }

    boolean addFront(String value) { //#@add-front
        if (size == items.length) return false; //#@add-front-full
        front = (front - 1 + items.length) % items.length; //#@add-front-move
        items[front] = value; //#@add-front-write
        size++;
        return true;
    }

    boolean addRear(String value) { //#@add-rear
        if (size == items.length) return false; //#@add-rear-full
        rear = (rear + 1) % items.length; //#@add-rear-move
        items[rear] = value; //#@add-rear-write
        size++;
        return true;
    }

    String removeFront() {
        if (size == 0) return null; //#@remove-front-empty
        String value = items[front]; //#@remove-front-read
        items[front] = null;
        front = (front + 1) % items.length; //#@remove-front-move
        size--;
        return value;
    }

    String removeRear() {
        if (size == 0) return null; //#@remove-rear-empty
        String value = items[rear]; //#@remove-rear-read
        items[rear] = null;
        rear = (rear - 1 + items.length) % items.length; //#@remove-rear-move
        size--;
        return value;
    }

    String peekFront() {
        if (size == 0) return null; //#@peek-front-empty
        return items[front]; //#@peek-front-look
    }

    String peekRear() {
        if (size == 0) return null; //#@peek-rear-empty
        return items[rear]; //#@peek-rear-look
    }
}`,
    cpp: `
class Deque {
    std::vector<std::string> items;
    int n, front = 0, rear, size = 0;

public:
    Deque(int capacity) : items(capacity), n(capacity), rear(capacity - 1) {}

    bool addFront(std::string value) { //#@add-front
        if (size == n) return false; //#@add-front-full
        front = (front - 1 + n) % n; //#@add-front-move
        items[front] = value; //#@add-front-write
        size++;
        return true;
    }

    bool addRear(std::string value) { //#@add-rear
        if (size == n) return false; //#@add-rear-full
        rear = (rear + 1) % n; //#@add-rear-move
        items[rear] = value; //#@add-rear-write
        size++;
        return true;
    }

    std::string removeFront() {
        if (size == 0) return ""; //#@remove-front-empty
        std::string value = items[front]; //#@remove-front-read
        items[front] = "";
        front = (front + 1) % n; //#@remove-front-move
        size--;
        return value;
    }

    std::string removeRear() {
        if (size == 0) return ""; //#@remove-rear-empty
        std::string value = items[rear]; //#@remove-rear-read
        items[rear] = "";
        rear = (rear - 1 + n) % n; //#@remove-rear-move
        size--;
        return value;
    }

    std::string peekFront() {
        if (size == 0) return ""; //#@peek-front-empty
        return items[front]; //#@peek-front-look
    }

    std::string peekRear() {
        if (size == 0) return ""; //#@peek-rear-empty
        return items[rear]; //#@peek-rear-look
    }
};`,
    javascript: `
class Deque {
  constructor(capacity) {
    this.items = Array(capacity).fill(null);
    this.capacity = capacity;
    this.front = 0;
    this.rear = capacity - 1;
    this.size = 0;
  }

  addFront(value) { //#@add-front
    if (this.size === this.capacity) return false; //#@add-front-full
    const n = this.capacity;
    this.front = (this.front - 1 + n) % n; //#@add-front-move
    this.items[this.front] = value; //#@add-front-write
    this.size++;
    return true;
  }

  addRear(value) { //#@add-rear
    if (this.size === this.capacity) return false; //#@add-rear-full
    this.rear = (this.rear + 1) % this.capacity; //#@add-rear-move
    this.items[this.rear] = value; //#@add-rear-write
    this.size++;
    return true;
  }

  removeFront() {
    if (this.size === 0) return null; //#@remove-front-empty
    const value = this.items[this.front]; //#@remove-front-read
    this.items[this.front] = null;
    this.front = (this.front + 1) % this.capacity; //#@remove-front-move
    this.size--;
    return value;
  }

  removeRear() {
    if (this.size === 0) return null; //#@remove-rear-empty
    const value = this.items[this.rear]; //#@remove-rear-read
    this.items[this.rear] = null;
    const n = this.capacity;
    this.rear = (this.rear - 1 + n) % n; //#@remove-rear-move
    this.size--;
    return value;
  }

  peekFront() {
    if (this.size === 0) return null; //#@peek-front-empty
    return this.items[this.front]; //#@peek-front-look
  }

  peekRear() {
    if (this.size === 0) return null; //#@peek-rear-empty
    return this.items[this.rear]; //#@peek-rear-look
  }
}`,
  },
  brackets: {
    python: `
def is_balanced(text):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = [] #@start
    for c in text:
        if c in '([{':
            stack.append(c) #@push
        elif c in pairs:
            if not stack or stack[-1] != pairs[c]: #@compare
                return False #@wrong
            stack.pop() #@pop
    return not stack #@end`,
    java: `
boolean isBalanced(String text) {
    Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
    Deque<Character> stack = new ArrayDeque<>(); //#@start
    for (char c : text.toCharArray()) {
        if (pairs.containsValue(c)) {
            stack.push(c); //#@push
        } else if (pairs.containsKey(c)) {
            if (!pairs.get(c).equals(stack.peek())) { //#@compare
                return false; //#@wrong
            }
            stack.pop(); //#@pop
        }
    }
    return stack.isEmpty(); //#@end
}`,
    cpp: `
bool isBalanced(const std::string& text) {
    std::unordered_map<char, char> pairs = {{')', '('}, {']', '['}, {'}', '{'}};
    std::stack<char> stack; //#@start
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c); //#@push
        } else if (pairs.count(c)) {
            if (stack.empty() || stack.top() != pairs[c]) { //#@compare
                return false; //#@wrong
            }
            stack.pop(); //#@pop
        }
    }
    return stack.empty(); //#@end
}`,
    javascript: `
function isBalanced(text) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = []; //#@start
  for (const c of text) {
    if ('([{'.includes(c)) {
      stack.push(c); //#@push
    } else if (c in pairs) {
      if (stack[stack.length - 1] !== pairs[c]) { //#@compare
        return false; //#@wrong
      }
      stack.pop(); //#@pop
    }
  }
  return stack.length === 0; //#@end
}`,
  },
};
