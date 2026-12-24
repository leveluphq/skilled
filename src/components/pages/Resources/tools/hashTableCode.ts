import type { HashFunction, HashMethod } from 'utils/shared/hashTableSteps';

type Code = Record<'python' | 'java' | 'cpp' | 'javascript', string>;
type Piece = 'hash' | 'insert' | 'search' | 'delete' | 'grow';

/** `#@name` ties a line to the steps in hashTableSteps.ts. */
const hashCode: Record<HashFunction, Code> = {
  sum: {
    python: `
def hash_key(key):
    if key.isdigit():
        return int(key)
    total = 0
    for char in key:
        total += ord(char)
    return total #@hash`,
    java: `
long hashKey(String key) {
    if (key.matches("\\\\d+")) return Long.parseLong(key);
    long total = 0;
    for (char c : key.toCharArray()) {
        total += c;
    }
    return total; //#@hash
}`,
    cpp: `
long long hashKey(const std::string& key) {
    if (std::isdigit(key[0])) return std::stoll(key);
    long long total = 0;
    for (char c : key) {
        total += c;
    }
    return total; //#@hash
}`,
    javascript: `
function hashKey(key) {
  if (/^\\d+$/.test(key)) return Number(key);
  let total = 0;
  for (let i = 0; i < key.length; i++) {
    total += key.charCodeAt(i);
  }
  return total; //#@hash
}`,
  },
  times31: {
    python: `
def hash_key(key):
    if key.isdigit():
        return int(key)
    total = 0
    for char in key:
        total = (total * 31 + ord(char)) % 2**32
    return total #@hash`,
    java: `
long hashKey(String key) {
    if (key.matches("\\\\d+")) return Long.parseLong(key);
    long total = 0;
    for (char c : key.toCharArray()) {
        total = (total * 31 + c) % (1L << 32);
    }
    return total; //#@hash
}`,
    cpp: `
long long hashKey(const std::string& key) {
    if (std::isdigit(key[0])) return std::stoll(key);
    long long total = 0;
    for (char c : key) {
        total = (total * 31 + c) % (1LL << 32);
    }
    return total; //#@hash
}`,
    javascript: `
function hashKey(key) {
  if (/^\\d+$/.test(key)) return Number(key);
  let total = 0;
  for (let i = 0; i < key.length; i++) {
    total = (total * 31 + key.charCodeAt(i)) % 2 ** 32;
  }
  return total; //#@hash
}`,
  },
};

const chaining: Record<Exclude<Piece, 'hash'>, Code> = {
  insert: {
    python: `
def insert(table, key):
    n = len(table.buckets)
    bucket = table.buckets[hash_key(key) % n] #@home
    for other in bucket:
        if other == key: #@compare
            return #@exists
    bucket.append(key) #@add
    table.count += 1
    if table.count / n > table.max_load: #@check
        grow(table) #@done`,
    java: `
void insert(Table table, String key) {
    int n = table.buckets.size();
    List<String> bucket = table.buckets.get((int) (hashKey(key) % n)); //#@home
    for (String other : bucket) {
        if (other.equals(key)) { //#@compare
            return; //#@exists
        }
    }
    bucket.add(key); //#@add
    table.count++;
    if ((double) table.count / n > table.maxLoad) { //#@check
        grow(table); //#@done
    }
}`,
    cpp: `
void insert(Table& table, const std::string& key) {
    int n = table.buckets.size();
    auto& bucket = table.buckets[hashKey(key) % n]; //#@home
    for (const auto& other : bucket) {
        if (other == key) { //#@compare
            return; //#@exists
        }
    }
    bucket.push_back(key); //#@add
    table.count++;
    if ((double) table.count / n > table.maxLoad) { //#@check
        grow(table); //#@done
    }
}`,
    javascript: `
function insert(table, key) {
  const n = table.buckets.length;
  const bucket = table.buckets[hashKey(key) % n]; //#@home
  for (const other of bucket) {
    if (other === key) { //#@compare
      return; //#@exists
    }
  }
  bucket.push(key); //#@add
  table.count++;
  if (table.count / n > table.maxLoad) { //#@check
    grow(table); //#@done
  }
}`,
  },
  search: {
    python: `
def search(table, key):
    n = len(table.buckets)
    bucket = table.buckets[hash_key(key) % n] #@home
    for other in bucket:
        if other == key: #@compare
            return True #@found
    return False #@missing`,
    java: `
boolean search(Table table, String key) {
    int n = table.buckets.size();
    List<String> bucket = table.buckets.get((int) (hashKey(key) % n)); //#@home
    for (String other : bucket) {
        if (other.equals(key)) { //#@compare
            return true; //#@found
        }
    }
    return false; //#@missing
}`,
    cpp: `
bool search(const Table& table, const std::string& key) {
    int n = table.buckets.size();
    auto& bucket = table.buckets[hashKey(key) % n]; //#@home
    for (const auto& other : bucket) {
        if (other == key) { //#@compare
            return true; //#@found
        }
    }
    return false; //#@missing
}`,
    javascript: `
function search(table, key) {
  const n = table.buckets.length;
  const bucket = table.buckets[hashKey(key) % n]; //#@home
  for (const other of bucket) {
    if (other === key) { //#@compare
      return true; //#@found
    }
  }
  return false; //#@missing
}`,
  },
  delete: {
    python: `
def delete(table, key):
    n = len(table.buckets)
    bucket = table.buckets[hash_key(key) % n] #@home
    for i in range(len(bucket)):
        if bucket[i] == key: #@compare
            bucket.pop(i) #@remove
            table.count -= 1
            return True
    return False #@missing`,
    java: `
boolean delete(Table table, String key) {
    int n = table.buckets.size();
    List<String> bucket = table.buckets.get((int) (hashKey(key) % n)); //#@home
    for (int i = 0; i < bucket.size(); i++) {
        if (bucket.get(i).equals(key)) { //#@compare
            bucket.remove(i); //#@remove
            table.count--;
            return true;
        }
    }
    return false; //#@missing
}`,
    cpp: `
bool remove(Table& table, const std::string& key) {
    int n = table.buckets.size();
    auto& bucket = table.buckets[hashKey(key) % n]; //#@home
    for (int i = 0; i < (int) bucket.size(); i++) {
        if (bucket[i] == key) { //#@compare
            bucket.erase(bucket.begin() + i); //#@remove
            table.count--;
            return true;
        }
    }
    return false; //#@missing
}`,
    javascript: `
function remove(table, key) {
  const n = table.buckets.length;
  const bucket = table.buckets[hashKey(key) % n]; //#@home
  for (let i = 0; i < bucket.length; i++) {
    if (bucket[i] === key) { //#@compare
      bucket.splice(i, 1); //#@remove
      table.count--;
      return true;
    }
  }
  return false; //#@missing
}`,
  },
  grow: {
    python: `
def grow(table):
    old = table.buckets
    n = 2 * len(old)
    table.buckets = [[] for _ in range(n)] #@double
    for bucket in old:
        for key in bucket:
            at = hash_key(key) % n
            table.buckets[at].append(key) #@move`,
    java: `
void grow(Table table) {
    List<List<String>> old = table.buckets;
    int n = 2 * old.size();
    table.buckets = new ArrayList<>(); //#@double
    for (int i = 0; i < n; i++) {
        table.buckets.add(new ArrayList<>());
    }
    for (List<String> bucket : old) {
        for (String key : bucket) {
            int at = (int) (hashKey(key) % n);
            table.buckets.get(at).add(key); //#@move
        }
    }
}`,
    cpp: `
void grow(Table& table) {
    auto old = table.buckets;
    int n = 2 * old.size();
    table.buckets.assign(n, {}); //#@double
    for (const auto& bucket : old) {
        for (const auto& key : bucket) {
            int at = hashKey(key) % n;
            table.buckets[at].push_back(key); //#@move
        }
    }
}`,
    javascript: `
function grow(table) {
  const old = table.buckets;
  const n = 2 * old.length;
  table.buckets = Array.from({ length: n }, () => []); //#@double
  for (const bucket of old) {
    for (const key of bucket) {
      const at = hashKey(key) % n;
      table.buckets[at].push(key); //#@move
    }
  }
}`,
  },
};

const probingSearch: Code = {
  python: `
def search(table, key):
    n = len(table.slots)
    home = hash_key(key) % n #@home
    for i in range(n):
        at = (home + STEP) % n
        if table.slots[at] == EMPTY:
            break
        if table.slots[at] == key: #@compare
            return at #@found
    return -1 #@missing`,
  java: `
int search(Table table, String key) {
    int n = table.slots.length;
    int home = (int) (hashKey(key) % n); //#@home
    for (int i = 0; i < n; i++) {
        int at = (home + STEP) % n;
        if (table.slots[at] == EMPTY) break;
        if (table.slots[at].equals(key)) { //#@compare
            return at; //#@found
        }
    }
    return -1; //#@missing
}`,
  cpp: `
int search(const Table& table, const std::string& key) {
    int n = table.slots.size();
    int home = hashKey(key) % n; //#@home
    for (int i = 0; i < n; i++) {
        int at = (home + STEP) % n;
        if (table.slots[at] == EMPTY) break;
        if (table.slots[at] == key) { //#@compare
            return at; //#@found
        }
    }
    return -1; //#@missing
}`,
  javascript: `
function search(table, key) {
  const n = table.slots.length;
  const home = hashKey(key) % n; //#@home
  for (let i = 0; i < n; i++) {
    const at = (home + STEP) % n;
    if (table.slots[at] === EMPTY) break;
    if (table.slots[at] === key) { //#@compare
      return at; //#@found
    }
  }
  return -1; //#@missing
}`,
};
const probing: Record<Exclude<Piece, 'hash'>, Code> = {
  insert: {
    python: `
def insert(table, key):
    n = len(table.slots)
    home = hash_key(key) % n #@home
    free = -1
    for i in range(n):
        at = (home + STEP) % n
        slot = table.slots[at]
        if slot == key: #@compare
            return #@exists
        if free < 0 and slot in (EMPTY, DELETED):
            free = at #@free
        if slot == EMPTY:
            break
    if free < 0:
        grow(table) #@full
        return insert(table, key)
    table.slots[free] = key #@add
    table.count += 1
    if table.count / n > table.max_load: #@check
        grow(table) #@done`,
    java: `
void insert(Table table, String key) {
    int n = table.slots.length;
    int home = (int) (hashKey(key) % n); //#@home
    int free = -1;
    for (int i = 0; i < n; i++) {
        int at = (home + STEP) % n;
        String slot = table.slots[at];
        if (key.equals(slot)) { //#@compare
            return; //#@exists
        }
        if ((slot == EMPTY || slot == DELETED) && free < 0) {
            free = at; //#@free
        }
        if (slot == EMPTY) break;
    }
    if (free < 0) {
        grow(table); //#@full
        insert(table, key);
        return;
    }
    table.slots[free] = key; //#@add
    table.count++;
    if ((double) table.count / n > table.maxLoad) { //#@check
        grow(table); //#@done
    }
}`,
    cpp: `
void insert(Table& table, const std::string& key) {
    int n = table.slots.size();
    int home = hashKey(key) % n; //#@home
    int free = -1;
    for (int i = 0; i < n; i++) {
        int at = (home + STEP) % n;
        const std::string& slot = table.slots[at];
        if (slot == key) { //#@compare
            return; //#@exists
        }
        if ((slot == EMPTY || slot == DELETED) && free < 0) {
            free = at; //#@free
        }
        if (slot == EMPTY) break;
    }
    if (free < 0) {
        grow(table); //#@full
        insert(table, key);
        return;
    }
    table.slots[free] = key; //#@add
    table.count++;
    if ((double) table.count / n > table.maxLoad) { //#@check
        grow(table); //#@done
    }
}`,
    javascript: `
function insert(table, key) {
  const n = table.slots.length;
  const home = hashKey(key) % n; //#@home
  let free = -1;
  for (let i = 0; i < n; i++) {
    const at = (home + STEP) % n;
    const slot = table.slots[at];
    if (slot === key) { //#@compare
      return; //#@exists
    }
    if ((slot === EMPTY || slot === DELETED) && free < 0) {
      free = at; //#@free
    }
    if (slot === EMPTY) break;
  }
  if (free < 0) {
    grow(table); //#@full
    insert(table, key);
    return;
  }
  table.slots[free] = key; //#@add
  table.count++;
  if (table.count / n > table.maxLoad) { //#@check
    grow(table); //#@done
  }
}`,
  },
  search: probingSearch,
  delete: {
    python: `${probingSearch.python}

def delete(table, key):
    at = search(table, key)
    if at < 0:
        return False
    table.slots[at] = DELETED #@remove
    table.count -= 1
    return True`,
    java: `${probingSearch.java}

boolean delete(Table table, String key) {
    int at = search(table, key);
    if (at < 0) return false;
    table.slots[at] = DELETED; //#@remove
    table.count--;
    return true;
}`,
    cpp: `${probingSearch.cpp}

bool remove(Table& table, const std::string& key) {
    int at = search(table, key);
    if (at < 0) return false;
    table.slots[at] = DELETED; //#@remove
    table.count--;
    return true;
}`,
    javascript: `${probingSearch.javascript}

function remove(table, key) {
  const at = search(table, key);
  if (at < 0) return false;
  table.slots[at] = DELETED; //#@remove
  table.count--;
  return true;
}`,
  },
  grow: {
    python: `
def grow(table):
    old = table.slots
    table.slots = [EMPTY] * (2 * len(old)) #@double
    table.count = 0
    for key in old:
        if key not in (EMPTY, DELETED):
            insert(table, key) #@move`,
    java: `
void grow(Table table) {
    String[] old = table.slots;
    table.slots = new String[2 * old.length]; //#@double
    table.count = 0;
    for (String key : old) {
        if (key != EMPTY && key != DELETED) {
            insert(table, key); //#@move
        }
    }
}`,
    cpp: `
void grow(Table& table) {
    auto old = table.slots;
    table.slots.assign(2 * old.size(), EMPTY); //#@double
    table.count = 0;
    for (const auto& key : old) {
        if (key != EMPTY && key != DELETED) {
            insert(table, key); //#@move
        }
    }
}`,
    javascript: `
function grow(table) {
  const old = table.slots;
  table.slots = Array(2 * old.length).fill(EMPTY); //#@double
  table.count = 0;
  for (const key of old) {
    if (key !== EMPTY && key !== DELETED) {
      insert(table, key); //#@move
    }
  }
}`,
  },
};

/** One function of a hash table, in every language. */
export const hashTableCode = (method: HashMethod, hash: HashFunction, piece: Piece): Code => {
  if (piece === 'hash') return hashCode[hash];
  if (method === 'chaining') return chaining[piece];
  const jump = method === 'linear-probing' ? 'i' : 'i * i';
  const code = probing[piece];
  return {
    python: code.python.replace('STEP', jump),
    java: code.java.replace('STEP', jump),
    cpp: code.cpp.replace('STEP', jump),
    javascript: code.javascript.replace('STEP', jump),
  };
};
