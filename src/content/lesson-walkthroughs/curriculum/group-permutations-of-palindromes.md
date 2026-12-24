You are given a list of words. Put the words that are anagrams of each other in the same group, and return the groups in any order. Two words are anagrams when they have the same letters, each the same number of times. For `["eat", "tea", "tan", "ate", "nat", "bat"]` the groups are `["eat", "tea", "ate"]`, `["tan", "nat"]` and `["bat"]`.

The course adds a rule to LeetCode's problem. It only keeps words whose letters can be rearranged into a palindrome, which is a word that reads the same in both directions. For `["naa", "aan", "todo", "doto", "code"]` the answer is `[["naa", "aan"]]`. That part is [explained below](#keep-only-the-groups-that-can-form-a-palindrome).

## LeetCode 49 solution

Sort the letters of each word. Anagrams turn into the same string, so use it as the key in a hash map.

<CodeTabs name="sorted-key">

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for word in strs:
            key = "".join(sorted(word))
            groups[key].append(word)
        return list(groups.values())
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String word : strs) {
            char[] letters = word.toCharArray();
            Arrays.sort(letters);
            String key = new String(letters);
            groups.computeIfAbsent(key, unused -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
    }
}
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& word : strs) {
            string key = word;
            sort(key.begin(), key.end());
            groups[key].push_back(word);
        }
        vector<vector<string>> result;
        for (auto& entry : groups) {
            result.push_back(entry.second);
        }
        return result;
    }
};
```

```javascript
function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
```

</CodeTabs>

## How to solve Group Anagrams

You could compare every word with every other word, and check each pair for the same letters. It works, but with n words that is about n² comparisons.

Think about how you'd sort a pile of word cards by hand. You wouldn't compare each card with all the others. You'd write a label on each one, then make a pile for each label. All you need is a label that comes out the same for every anagram, and different for everything else.

Putting the letters in alphabetical order does that:

```text
racecar -> aaccerr
acerrac -> aaccerr
aaccerr -> aaccerr
```

A hash map holds the piles. The key is the label, and the value is the list of original words. For each word, make its label, look it up, and add the word to that list. When you have been through every word, the values of the map are the answer.

<Steps title="Grouping six words by their sorted letters" frames={[
  { text: 'The letters of eat in order are aet. There is no group with that key yet, so start one.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], on: [0] }, { label: 'aet', cells: ['eat'], on: [0] }] },
  { text: 'tea also sorts to aet, so it joins the same group.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], done: [0], on: [1] }, { label: 'aet', cells: ['eat','tea'], on: [1] }] },
  { text: 'tan sorts to ant. That key is new, so start a second group.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], done: [0,1], on: [2] }, { label: 'aet', cells: ['eat','tea'] }, { label: 'ant', cells: ['tan'], on: [0] }] },
  { text: 'ate sorts to aet and joins the first group.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], done: [0,1,2], on: [3] }, { label: 'aet', cells: ['eat','tea','ate'], on: [2] }, { label: 'ant', cells: ['tan'] }] },
  { text: 'nat sorts to ant and joins the second group.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], done: [0,1,2,3], on: [4] }, { label: 'aet', cells: ['eat','tea','ate'] }, { label: 'ant', cells: ['tan','nat'], on: [1] }] },
  { text: 'bat sorts to abt, which gets a group of its own. Every word has been read, so return the three groups.', rows: [{ label: 'words', cells: ['eat','tea','tan','ate','nat','bat'], done: [0,1,2,3,4], on: [5] }, { label: 'aet', cells: ['eat','tea','ate'] }, { label: 'ant', cells: ['tan','nat'] }, { label: 'abt', cells: ['bat'], on: [0] }] }
]} />

## Letter count solution

Sorting does more than you need. The order of the letters doesn't matter, only how many there are of each. LeetCode's words use the 26 lowercase letters, so you can count them in a list of 26 numbers and use that list as the key.

This takes one pass over each word, with no sorting. If your interviewer asks whether you can do better than the sorted key, this is the answer.

The key has to be something your hash map can compare by its contents. In Python that is a tuple. In the other languages, join the counts into a string and put a separator between them.

<CodeTabs name="letter-count">

```python
class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for word in strs:
            counts = [0] * 26
            for letter in word:
                counts[ord(letter) - ord("a")] += 1
            groups[tuple(counts)].append(word)
        return list(groups.values())
```

```java
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String word : strs) {
            int[] counts = new int[26];
            for (char letter : word.toCharArray()) {
                counts[letter - 'a']++;
            }
            // Gives "[1, 0, 2, ...]", so the counts can't run together.
            String key = Arrays.toString(counts);
            groups.computeIfAbsent(key, unused -> new ArrayList<>()).add(word);
        }
        return new ArrayList<>(groups.values());
    }
}
```

```cpp
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& word : strs) {
            vector<int> counts(26, 0);
            for (char letter : word) {
                counts[letter - 'a']++;
            }
            string key;
            for (int count : counts) {
                key += to_string(count) + ',';
            }
            groups[key].push_back(word);
        }
        vector<vector<string>> result;
        for (auto& entry : groups) {
            result.push_back(entry.second);
        }
        return result;
    }
};
```

```javascript
function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const counts = new Array(26).fill(0);
    for (const letter of word) {
      counts[letter.charCodeAt(0) - 97]++;
    }
    const key = counts.join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
```

</CodeTabs>

## Keep only the groups that can form a palindrome

This is the course's extra rule. Trying every arrangement of a word's letters would take far too long, since a word with 10 different letters has more than 3.6 million of them. There is a shortcut.

Split a palindrome down the middle. The right half is the left half backward, so every letter on the left has a partner on the right:

```text
n o | o n      n x 2, o x 2
```

So every letter appears an even number of times. If the word has an odd length, one letter sits alone in the middle, as the `e` does in `racecar`. That gives a simple rule: **the letters can form a palindrome when at most one of them appears an odd number of times.**

<table>
  <thead><tr><th>Word</th><th>Letters with an odd count</th><th>Palindrome</th></tr></thead>
  <tbody>
    <tr><td>aaccerr</td><td>e</td><td>racecar</td></tr>
    <tr><td>elevl</td><td>v</td><td>level</td></tr>
    <tr><td>noon</td><td>None</td><td>noon</td></tr>
    <tr><td>todo</td><td>t, d</td><td>Not possible</td></tr>
    <tr><td>code</td><td>c, o, d, e</td><td>Not possible</td></tr>
  </tbody>
</table>

The course's solution counts the letters and then counts the odd ones. You can also keep a set of letters that don't have a partner yet: add a letter when it's new, and remove it when its partner turns up. This check is a problem of its own, LeetCode 266, Palindrome Permutation.

<CodeTabs name="palindrome-check">

```python
class Solution:
    def canPermutePalindrome(self, s: str) -> bool:
        unpaired = set()
        for letter in s:
            if letter in unpaired:
                unpaired.remove(letter)
            else:
                unpaired.add(letter)
        return len(unpaired) <= 1
```

```java
class Solution {
    public boolean canPermutePalindrome(String s) {
        Set<Character> unpaired = new HashSet<>();
        for (char letter : s.toCharArray()) {
            // add returns false when the letter is already there.
            if (!unpaired.add(letter)) {
                unpaired.remove(letter);
            }
        }
        return unpaired.size() <= 1;
    }
}
```

```cpp
class Solution {
public:
    bool canPermutePalindrome(string s) {
        unordered_set<char> unpaired;
        for (char letter : s) {
            // erase returns how many it removed.
            if (unpaired.erase(letter) == 0) {
                unpaired.insert(letter);
            }
        }
        return unpaired.size() <= 1;
    }
};
```

```javascript
function canPermutePalindrome(s) {
  const unpaired = new Set();
  for (const letter of s) {
    // delete returns false when the letter isn't there.
    if (!unpaired.delete(letter)) unpaired.add(letter);
  }
  return unpaired.size <= 1;
}
```

</CodeTabs>

Run this check on each word before you add it to a group. Anagrams have the same counts, so a whole group passes or fails together. That means you could also group first and check only one word from each group.

## Time and space complexity

Here n is the number of words and k is the length of the longest one.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Sorted letters as the key</td><td>O(n × k log k)</td><td>O(n × k)</td><td>You want the shortest code, or the words can use any characters</td></tr>
    <tr><td>Letter counts as the key</td><td>O(n × k)</td><td>O(n × k)</td><td>The words are long and the alphabet is small and known</td></tr>
    <tr><td>Compare every pair of words</td><td>O(n² × k)</td><td>O(n × k)</td><td>Only as a first idea to improve on</td></tr>
  </tbody>
</table>

Sorting one word takes O(k log k), and you do it n times. Counting takes O(k) for each word, plus a fixed 26 steps to build the key. When the words are short, those 26 steps can cost as much as the sort, so the count version isn't always faster in practice.

The space is for the map, which holds every word and one key for each group. The palindrome check adds O(k) time for each word, which doesn't change either total.

## Common mistakes

- **Using a list or array as the key.** Python raises an error, because a list can't be a dictionary key. A JavaScript `Map` or a Java `HashMap` accepts an array but compares it by identity, so every word ends up in its own group. Turn it into a string or a tuple first.
- **Calling `toString()` on a Java `char[]`.** It doesn't give you the letters. Use `new String(letters)`.
- **Joining the counts without a separator.** Counts of 1 then 11 and counts of 11 then 1 both become `111`, so words that aren't anagrams can share a group.
- **Using a set of letters as the key.** `aab` and `abb` have the same set, but they aren't anagrams. How many there are of each letter matters.
- **Checking whether the word is a palindrome already.** In the course's version, `aaccerr` belongs in the answer because it can be rearranged into `racecar`.

## Questions people ask

### What is the difference between an anagram and a palindrome?

An anagram is about two words: they use the same letters in a different order, such as `eat` and `tea`. A palindrome is about one word: it reads the same forward and backward, such as `level`.

### Is it better to sort or to count letters?

Counting has the better time complexity, and sorting has the shorter code. Both are accepted on LeetCode. Start with sorting, say what it costs, then offer the count version as the improvement.

### What if the words have capital letters, spaces or accents?

The sorted key still works, because it doesn't care which characters there are. The 26-number list doesn't. Count with a hash map instead, and build the key from its entries in sorted order. Ask your interviewer whether `Eat` and `tea` should match. If so, change every word to lowercase before you make the key.

### Can I use prime numbers as the key?

You can give each letter its own prime number and multiply them. Anagrams get the same product, and no other word does. But the product gets too big. If z is 101, a word with ten z's already overflows a 64-bit integer, and then two different words can end up with the same key. A sorted key or a count is safer.

### How do I check whether just two words are anagrams?

Compare their sorted letters or their letter counts. If the lengths are different, you can stop right away. This is LeetCode 242, Valid Anagram.

## What to practice next

- [Palindromes, permutations and anagrams](/course/palindromes-permutataions-anagrams) explains all three ideas from the start.
- [Hash tables](/course/hash-tables) shows why looking up a key is so fast.
- [Permutations of a string](/course/generate-all-permutations/walkthrough) is for when you do need every arrangement.
- [Most Frequent Element](/course/catch-the-hacker/walkthrough) is more practice with counting in a hash map.
- [The hash table visualizer](/tools/hash-table-visualizer) shows where a key lands, and what happens when two keys land together.
