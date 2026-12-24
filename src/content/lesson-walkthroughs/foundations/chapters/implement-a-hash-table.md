## Hash table that grows

The table above has a fixed size. Put a million items in 10 buckets and each bucket holds about 100,000 of them, so every lookup is slow. A real hash table adds buckets as it fills up.

Two things change:

1. **When to grow.** Keep a count of the items. When it passes 75% of the number of buckets, double the buckets. Items divided by buckets is called the **load factor**, so our limit is 0.75.
2. **How to grow.** Every key has to be hashed again. The bucket is the hash divided by the number of buckets, keeping the remainder, so changing the number of buckets can send a key somewhere new.

Here is a table with 4 buckets growing to 8. It uses the hash function from the code below.

<Steps title="Growing from 4 buckets to 8" frames={[
  { text: 'There are 3 items in 4 buckets. That is 75% full, which is as far as we let it go. The keys tea and ham collided in bucket 0.', rows: [{ label: '0', cells: ['tea', 'ham'] }, { label: '1', cells: ['egg'] }, { label: '2', cells: [''] }, { label: '3', cells: [''] }], values: { items: 3, buckets: 4 } },
  { text: 'Insert jam. It goes in bucket 2, and now there are 4 items in 4 buckets. That is past 75%, so it is time to grow.', rows: [{ label: '0', cells: ['tea', 'ham'] }, { label: '1', cells: ['egg'] }, { label: '2', cells: ['jam'], on: [0] }, { label: '3', cells: [''] }], values: { items: 4, buckets: 4 } },
  { text: 'Make 8 empty buckets, then hash every key again. With 8 buckets, tea still lands in bucket 0.', rows: [{ label: '0', cells: ['tea'], on: [0] }, { label: '1', cells: [''] }, { label: '2', cells: [''] }, { label: '3', cells: [''] }, { label: '4', cells: [''] }, { label: '5', cells: [''] }, { label: '6', cells: [''] }, { label: '7', cells: [''] }], values: { items: 4, buckets: 8 } },
  { text: 'The key ham moves from bucket 0 to bucket 4, so it no longer collides with tea.', rows: [{ label: '0', cells: ['tea'] }, { label: '1', cells: [''] }, { label: '2', cells: [''] }, { label: '3', cells: [''] }, { label: '4', cells: ['ham'], on: [0] }, { label: '5', cells: [''] }, { label: '6', cells: [''] }, { label: '7', cells: [''] }], values: { items: 4, buckets: 8 } },
  { text: 'The key egg moves from bucket 1 to bucket 5, and jam moves from bucket 2 to bucket 6. Every key has its own bucket again.', rows: [{ label: '0', cells: ['tea'] }, { label: '1', cells: [''] }, { label: '2', cells: [''] }, { label: '3', cells: [''] }, { label: '4', cells: ['ham'] }, { label: '5', cells: ['egg'], on: [0] }, { label: '6', cells: ['jam'], on: [0] }, { label: '7', cells: [''] }], values: { items: 4, buckets: 8 } }
]} />

You can watch the table grow, one key at a time, in the [hash table visualizer](/tools/hash-table-visualizer).

This version also has a better hash function. Adding up the letters gives every anagram the same hash, so `tea` and `eat` always collide. Multiplying by 31 before adding each letter makes the order count. Java's own `String.hashCode()` multiplies by 31 too.

<CodeTabs name="growing-table">

```python
class HashTable:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.count = 0

    def insert(self, key, value):
        bucket = self._bucket(key)
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])
        self.count += 1
        if self.count > 0.75 * len(self.buckets):
            self._grow()

    def get(self, key):
        for pair in self._bucket(key):
            if pair[0] == key:
                return pair[1]
        return None

    def has(self, key):
        return any(pair[0] == key for pair in self._bucket(key))

    def remove(self, key):
        bucket = self._bucket(key)
        for i, pair in enumerate(bucket):
            if pair[0] == key:
                bucket.pop(i)
                self.count -= 1
                return True
        return False

    def _bucket(self, key):
        index = 0
        for character in key:
            index = (index * 31 + ord(character)) % len(self.buckets)
        return self.buckets[index]

    def _grow(self):
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old))]
        for bucket in old:
            for pair in bucket:
                self._bucket(pair[0]).append(pair)
```

```java
class HashTable<V> {
    private static class Entry<V> {
        final String key;
        V value;

        Entry(String key, V value) {
            this.key = key;
            this.value = value;
        }
    }

    private List<List<Entry<V>>> buckets = emptyBuckets(4);
    private int count = 0;

    public void insert(String key, V value) {
        Entry<V> found = find(key);
        if (found != null) {
            found.value = value;
            return;
        }
        bucket(key).add(new Entry<>(key, value));
        count++;
        if (count > 0.75 * buckets.size()) {
            grow();
        }
    }

    public V get(String key) {
        Entry<V> found = find(key);
        return found == null ? null : found.value;
    }

    public boolean has(String key) {
        return find(key) != null;
    }

    public boolean remove(String key) {
        Entry<V> found = find(key);
        if (found == null) {
            return false;
        }
        bucket(key).remove(found);
        count--;
        return true;
    }

    private Entry<V> find(String key) {
        for (Entry<V> entry : bucket(key)) {
            if (entry.key.equals(key)) {
                return entry;
            }
        }
        return null;
    }

    private List<Entry<V>> bucket(String key) {
        int index = 0;
        for (int i = 0; i < key.length(); i++) {
            // Taking the remainder every time keeps the number small and never negative.
            index = (int) ((index * 31L + key.charAt(i)) % buckets.size());
        }
        return buckets.get(index);
    }

    private void grow() {
        List<List<Entry<V>>> old = buckets;
        buckets = emptyBuckets(2 * old.size());
        for (List<Entry<V>> bucket : old) {
            for (Entry<V> entry : bucket) {
                bucket(entry.key).add(entry);
            }
        }
    }

    private List<List<Entry<V>>> emptyBuckets(int size) {
        List<List<Entry<V>>> empty = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            empty.add(new ArrayList<>());
        }
        return empty;
    }
}
```

```cpp
class HashTable {
public:
    void insert(const string& key, int value) {
        if (int* found = find(key)) {
            *found = value;
            return;
        }
        buckets[indexOf(key)].push_back({key, value});
        count++;
        if (count > 0.75 * buckets.size()) {
            grow();
        }
    }

    int get(const string& key) {
        if (int* found = find(key)) {
            return *found;
        }
        throw out_of_range("No such key: " + key);
    }

    bool has(const string& key) { return find(key) != nullptr; }

    bool remove(const string& key) {
        auto& bucket = buckets[indexOf(key)];
        for (size_t i = 0; i < bucket.size(); i++) {
            if (bucket[i].first == key) {
                bucket.erase(bucket.begin() + i);
                count--;
                return true;
            }
        }
        return false;
    }

private:
    vector<vector<pair<string, int>>> buckets = vector<vector<pair<string, int>>>(4);
    size_t count = 0;

    // Points at the key's value, or is null when the key isn't there.
    int* find(const string& key) {
        for (auto& entry : buckets[indexOf(key)]) {
            if (entry.first == key) {
                return &entry.second;
            }
        }
        return nullptr;
    }

    size_t indexOf(const string& key) const {
        size_t index = 0;
        for (unsigned char character : key) {
            index = (index * 31 + character) % buckets.size();
        }
        return index;
    }

    void grow() {
        vector<vector<pair<string, int>>> old(2 * buckets.size());
        swap(old, buckets);
        for (auto& bucket : old) {
            for (auto& entry : bucket) {
                buckets[indexOf(entry.first)].push_back(entry);
            }
        }
    }
};
```

```javascript
class HashTable {
  constructor() {
    this.buckets = Array.from({ length: 4 }, () => []);
    this.count = 0;
  }

  insert(key, value) {
    const bucket = this.bucket(key);
    const pair = bucket.find((entry) => entry.key === key);
    if (pair) {
      pair.value = value;
      return;
    }
    bucket.push({ key, value });
    this.count++;
    if (this.count > 0.75 * this.buckets.length) this.grow();
  }

  get(key) {
    return this.bucket(key).find((entry) => entry.key === key)?.value;
  }

  has(key) {
    return this.bucket(key).some((entry) => entry.key === key);
  }

  remove(key) {
    const bucket = this.bucket(key);
    const at = bucket.findIndex((entry) => entry.key === key);
    if (at === -1) return false;
    bucket.splice(at, 1);
    this.count--;
    return true;
  }

  bucket(key) {
    let index = 0;
    for (let i = 0; i < key.length; i++) {
      index = (index * 31 + key.charCodeAt(i)) % this.buckets.length;
    }
    return this.buckets[index];
  }

  grow() {
    const old = this.buckets;
    this.buckets = Array.from({ length: 2 * old.length }, () => []);
    for (const pair of old.flat()) this.bucket(pair.key).push(pair);
  }
}
```

</CodeTabs>

## Hash table using only an array (linear probing)

You don't need a list in every bucket. With **linear probing**, each slot of the array holds one pair. If the slot you want is taken by another key, step to the next slot, and wrap around at the end. This is one kind of open addressing.

To look up a key, start at its slot and step forward until you find the key or an empty slot. An empty slot means the key isn't there, because `insert` would have used it.

Deleting needs care. If you empty a slot in the middle of a run, a later search stops there and misses the keys after it. So leave a "deleted" mark that searches step over. The marks count toward how full the table is, and moving to a new array clears them out.

<CodeTabs name="linear-probing">

```python
class HashTable:
    DELETED = (None, None)

    def __init__(self):
        self.slots = [None] * 8
        self.pairs = 0
        self.used = 0  # pairs plus deleted marks

    def insert(self, key, value):
        index = self._find(key)
        if self.slots[index] is None:
            self.pairs += 1
            self.used += 1
        self.slots[index] = (key, value)
        if self.used > len(self.slots) // 2:
            self._grow()

    def get(self, key):
        slot = self.slots[self._find(key)]
        return slot[1] if slot else None

    def has(self, key):
        return self.slots[self._find(key)] is not None

    def remove(self, key):
        index = self._find(key)
        if self.slots[index] is None:
            return False
        self.slots[index] = self.DELETED
        self.pairs -= 1
        return True

    # The slot holding this key, or the empty slot where the search ended.
    def _find(self, key):
        index = 0
        for character in key:
            index = (index * 31 + ord(character)) % len(self.slots)
        while self.slots[index] is not None and self.slots[index][0] != key:
            index = (index + 1) % len(self.slots)
        return index

    def _grow(self):
        old = self.slots
        # When it's mostly deleted marks, clearing them out is enough.
        size = 2 * len(old) if self.pairs > len(old) // 4 else len(old)
        self.slots = [None] * size
        self.pairs = self.used = 0
        for slot in old:
            if slot is not None and slot is not self.DELETED:
                self.insert(*slot)
```

```java
class HashTable {
    private record Slot(String key, int value) {}

    private static final Slot DELETED = new Slot(null, 0);

    private Slot[] slots = new Slot[8];
    private int pairs = 0;
    private int used = 0; // pairs plus deleted marks

    public void insert(String key, int value) {
        int index = find(key);
        if (slots[index] == null) {
            pairs++;
            used++;
        }
        slots[index] = new Slot(key, value);
        if (used > slots.length / 2) {
            grow();
        }
    }

    public Integer get(String key) {
        Slot slot = slots[find(key)];
        return slot == null ? null : slot.value();
    }

    public boolean has(String key) {
        return slots[find(key)] != null;
    }

    public boolean remove(String key) {
        int index = find(key);
        if (slots[index] == null) {
            return false;
        }
        slots[index] = DELETED;
        pairs--;
        return true;
    }

    // The slot holding this key, or the empty slot where the search ended.
    private int find(String key) {
        int index = 0;
        for (int i = 0; i < key.length(); i++) {
            index = (int) ((index * 31L + key.charAt(i)) % slots.length);
        }
        while (slots[index] != null && !key.equals(slots[index].key())) {
            index = (index + 1) % slots.length;
        }
        return index;
    }

    private void grow() {
        Slot[] old = slots;
        // When it's mostly deleted marks, clearing them out is enough.
        slots = new Slot[pairs > old.length / 4 ? 2 * old.length : old.length];
        pairs = 0;
        used = 0;
        for (Slot slot : old) {
            if (slot != null && slot != DELETED) {
                insert(slot.key(), slot.value());
            }
        }
    }
}
```

```cpp
class HashTable {
public:
    void insert(const string& key, int value) {
        size_t index = find(key);
        if (slots[index].state == EMPTY) {
            pairs++;
            used++;
        }
        slots[index] = {FULL, key, value};
        if (used > slots.size() / 2) {
            grow();
        }
    }

    int get(const string& key) const {
        const Slot& slot = slots[find(key)];
        if (slot.state == EMPTY) {
            throw out_of_range("No such key: " + key);
        }
        return slot.value;
    }

    bool has(const string& key) const { return slots[find(key)].state == FULL; }

    bool remove(const string& key) {
        Slot& slot = slots[find(key)];
        if (slot.state == EMPTY) {
            return false;
        }
        slot.state = DELETED;
        pairs--;
        return true;
    }

private:
    enum State { EMPTY, FULL, DELETED };
    struct Slot {
        State state = EMPTY;
        string key = "";
        int value = 0;
    };

    vector<Slot> slots = vector<Slot>(8);
    size_t pairs = 0;
    size_t used = 0;  // pairs plus deleted marks

    // The slot holding this key, or the empty slot where the search ended.
    size_t find(const string& key) const {
        size_t index = 0;
        for (unsigned char character : key) {
            index = (index * 31 + character) % slots.size();
        }
        while (slots[index].state == DELETED ||
               (slots[index].state == FULL && slots[index].key != key)) {
            index = (index + 1) % slots.size();
        }
        return index;
    }

    void grow() {
        // When it's mostly deleted marks, clearing them out is enough.
        vector<Slot> old(pairs > slots.size() / 4 ? 2 * slots.size() : slots.size());
        swap(old, slots);
        pairs = 0;
        used = 0;
        for (const Slot& slot : old) {
            if (slot.state == FULL) {
                insert(slot.key, slot.value);
            }
        }
    }
};
```

```javascript
const DELETED = { key: null };

class HashTable {
  constructor() {
    this.slots = new Array(8).fill(null);
    this.pairs = 0;
    this.used = 0; // pairs plus deleted marks
  }

  insert(key, value) {
    const index = this.find(key);
    if (this.slots[index] === null) {
      this.pairs++;
      this.used++;
    }
    this.slots[index] = { key, value };
    if (this.used > this.slots.length / 2) this.grow();
  }

  get(key) {
    return this.slots[this.find(key)]?.value;
  }

  has(key) {
    return this.slots[this.find(key)] !== null;
  }

  remove(key) {
    const index = this.find(key);
    if (this.slots[index] === null) return false;
    this.slots[index] = DELETED;
    this.pairs--;
    return true;
  }

  // The slot holding this key, or the empty slot where the search ended.
  find(key) {
    let index = 0;
    for (let i = 0; i < key.length; i++) {
      index = (index * 31 + key.charCodeAt(i)) % this.slots.length;
    }
    while (this.slots[index] !== null && this.slots[index].key !== key) {
      index = (index + 1) % this.slots.length;
    }
    return index;
  }

  grow() {
    const old = this.slots;
    // When it's mostly deleted marks, clearing them out is enough.
    const size = this.pairs > old.length / 4 ? 2 * old.length : old.length;
    this.slots = new Array(size).fill(null);
    this.pairs = 0;
    this.used = 0;
    for (const slot of old) {
      if (slot !== null && slot !== DELETED) this.insert(slot.key, slot.value);
    }
  }
}
```

</CodeTabs>

This version grows when half the slots are used. It must never fill up completely, or a search for a missing key would go around forever.

## LeetCode 706: Design HashMap

LeetCode's version has whole-number keys from 0 to 1,000,000, and `get` returns -1 for a missing key. There are at most 10,000 calls, so a fixed number of buckets is enough and you don't need to grow. The key is already a number, so the hash is just the remainder.

<CodeTabs name="design-hashmap">

```python
class MyHashMap:
    def __init__(self):
        self.buckets = [[] for _ in range(1009)]

    def put(self, key: int, value: int) -> None:
        bucket = self.buckets[key % 1009]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key: int) -> int:
        for k, value in self.buckets[key % 1009]:
            if k == key:
                return value
        return -1

    def remove(self, key: int) -> None:
        bucket = self.buckets[key % 1009]
        for i, pair in enumerate(bucket):
            if pair[0] == key:
                bucket.pop(i)
                return
```

```java
class MyHashMap {
    private static class Node {
        int key, value;
        Node next;

        Node(int key, int value, Node next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    // Each bucket is a linked list that starts with an unused node.
    private final Node[] buckets = new Node[1009];

    public MyHashMap() {
        for (int i = 0; i < buckets.length; i++) {
            buckets[i] = new Node(-1, -1, null);
        }
    }

    public void put(int key, int value) {
        Node before = before(key);
        if (before.next != null) {
            before.next.value = value;
        } else {
            before.next = new Node(key, value, null);
        }
    }

    public int get(int key) {
        Node before = before(key);
        return before.next == null ? -1 : before.next.value;
    }

    public void remove(int key) {
        Node before = before(key);
        if (before.next != null) {
            before.next = before.next.next;
        }
    }

    // The node just before this key, or the last node when the key isn't there.
    private Node before(int key) {
        Node node = buckets[key % buckets.length];
        while (node.next != null && node.next.key != key) {
            node = node.next;
        }
        return node;
    }
}
```

```cpp
class MyHashMap {
public:
    void put(int key, int value) {
        auto& bucket = buckets[key % 1009];
        for (auto& entry : bucket) {
            if (entry.first == key) {
                entry.second = value;
                return;
            }
        }
        bucket.push_back({key, value});
    }

    int get(int key) {
        for (auto& entry : buckets[key % 1009]) {
            if (entry.first == key) {
                return entry.second;
            }
        }
        return -1;
    }

    void remove(int key) {
        auto& bucket = buckets[key % 1009];
        for (size_t i = 0; i < bucket.size(); i++) {
            if (bucket[i].first == key) {
                bucket.erase(bucket.begin() + i);
                return;
            }
        }
    }

private:
    vector<vector<pair<int, int>>> buckets = vector<vector<pair<int, int>>>(1009);
};
```

```javascript
class MyHashMap {
  constructor() {
    this.buckets = Array.from({ length: 1009 }, () => []);
  }

  put(key, value) {
    const bucket = this.buckets[key % 1009];
    const pair = bucket.find((entry) => entry[0] === key);
    if (pair) pair[1] = value;
    else bucket.push([key, value]);
  }

  get(key) {
    const pair = this.buckets[key % 1009].find((entry) => entry[0] === key);
    return pair ? pair[1] : -1;
  }

  remove(key) {
    const bucket = this.buckets[key % 1009];
    const at = bucket.findIndex((entry) => entry[0] === key);
    if (at !== -1) bucket.splice(at, 1);
  }
}
```

</CodeTabs>

The Java version uses a linked list for each bucket, which is how the idea is usually drawn. 1,009 is a prime number. Dividing by a prime spreads the keys out better when they follow a pattern, such as all being even.

## Time and space complexity

<table>
  <thead><tr><th>Operation</th><th>Average</th><th>Worst case</th><th>When the worst case happens</th></tr></thead>
  <tbody>
    <tr><td>`get`, `remove`</td><td>O(1)</td><td>O(n)</td><td>Every key landed in the same bucket</td></tr>
    <tr><td>`insert`</td><td>O(1)</td><td>O(n)</td><td>The same, or the table has to grow</td></tr>
  </tbody>
</table>

The table takes O(n) space. Hashing also reads the whole key, so a key with k characters adds O(k) to each operation.

## How to test your hash table

Keys that land in different buckets hide most bugs. Force a collision instead. In the first version, use `new HashTable(1)`, so every key shares one bucket. Then check that:

- Inserting two keys lets you read both back.
- Inserting the same key twice leaves one pair with the new value.
- Removing one key leaves its neighbor alone.
- Removing a key and inserting it again works.
- Looking up a key you never added gives you nothing.
- A value of 0 comes back as 0, and isn't treated as missing.

## Common mistakes

- **Storing only the value.** Once two keys share a bucket, you can't tell whose value is whose.
- **Returning the first item in the bucket.** Always compare the keys. Landing in the same bucket doesn't make them equal.
- **Making the buckets with `[[]] * size` in Python.** That puts the same list in every bucket. Use `[[] for _ in range(size)]`.
- **Getting a negative index in Java.** `hashCode()` can be negative, and so is its remainder. Use `Math.floorMod(key.hashCode(), size)`.
- **Copying buckets across when you grow.** The keys belong in different buckets now, so each one has to be hashed again.
- **Emptying a slot with linear probing.** Leave a deleted mark, or later searches will stop too soon.

## Questions people ask

### What is a good hash function for strings?

For an interview, multiply by 31 and add each character, as in the growing version above. It's short, it's fast, and it depends on the order of the letters. Real languages often add a secret random number as well, so that nobody can choose keys that all collide. Python does this for strings.

### How many buckets should a hash table have?

Enough that most buckets hold zero or one item. Start small, with 8 or 16, and double when it's about 75% full. With linear probing, grow sooner, because runs of full slots slow every search down.

### Should each bucket be a linked list or an array?

Either works, and the Big O is the same. A linked list is the traditional answer. An array is less code in most languages, and it's quick to scan because buckets are short.

### Do I need to write the growing part in an interview?

Usually not at first. Build it with a fixed number of buckets, then say that you'd double the buckets and rehash every key at a load factor of about 0.75. Write it if they ask.

## What to practice next

1. [Hash tables](/course/hash-tables) covers how they work and what each language calls them.
2. [Two Sum](/course/target-two-sum/walkthrough) and [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) use one to solve a problem.
3. [Implement an array](/course/implement-an-array) explains why doubling keeps inserts cheap.
4. [Implement a linked list](/course/implement-a-linked-list) builds the other half of the classic design.
