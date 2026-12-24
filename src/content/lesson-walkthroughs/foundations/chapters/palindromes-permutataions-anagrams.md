## Palindrome vs. anagram vs. permutation

A palindrome is about **order**, in one string. Anagrams and permutations are about **which letters you have**, and they compare two strings.

<table>
  <thead><tr><th></th><th>Palindrome</th><th>Anagram</th><th>Permutation</th></tr></thead>
  <tbody>
    <tr><td>What it means</td><td>Reads the same in both directions</td><td>Another word or phrase made from the same letters</td><td>The same characters in any order</td></tr>
    <tr><td>Strings involved</td><td>One</td><td>Two</td><td>Two</td></tr>
    <tr><td>Example</td><td>`racecar`</td><td>`listen` and `silent`</td><td>`abc` and `bca`</td></tr>
    <tr><td>Has to be a real word?</td><td>No</td><td>Yes in a dictionary, usually not in an interview</td><td>No</td></tr>
    <tr><td>How to check</td><td>Compare both ends and move inward</td><td>Count the characters in each</td><td>Same as an anagram</td></tr>
    <tr><td>Time</td><td>O(n)</td><td>O(n)</td><td>O(n)</td></tr>
  </tbody>
</table>

More examples:

- **Palindromes:** civic, kayak, level, madam, noon, radar, refer, rotator, redivider, and "A man, a plan, a canal: Panama".
- **Anagrams:** heart and earth, night and thing, elbow and below, stressed and desserts, dormitory and dirty room.

## How to check for a palindrome without extra space

The code above makes a cleaned-up copy of the string first. You can skip the copy. Put one pointer at each end, and step past anything that isn't a letter or a number.

This is LeetCode 125, Valid Palindrome. It takes O(n) time and O(1) extra space.

<CodeTabs name="valid-palindrome">

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            if not s[left].isalnum():
                left += 1
            elif not s[right].isalnum():
                right -= 1
            elif s[left].lower() != s[right].lower():
                return False
            else:
                left += 1
                right -= 1
        return True
```

```java
class Solution {
    public boolean isPalindrome(String s) {
        int left = 0;
        int right = s.length() - 1;
        while (left < right) {
            char first = s.charAt(left);
            char last = s.charAt(right);
            if (!Character.isLetterOrDigit(first)) {
                left++;
            } else if (!Character.isLetterOrDigit(last)) {
                right--;
            } else if (Character.toLowerCase(first) != Character.toLowerCase(last)) {
                return false;
            } else {
                left++;
                right--;
            }
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isPalindrome(string s) {
        int left = 0;
        int right = (int)s.size() - 1;
        while (left < right) {
            unsigned char first = s[left];
            unsigned char last = s[right];
            if (!isalnum(first)) {
                left++;
            } else if (!isalnum(last)) {
                right--;
            } else if (tolower(first) != tolower(last)) {
                return false;
            } else {
                left++;
                right--;
            }
        }
        return true;
    }
};
```

```javascript
function isPalindrome(s) {
  const isLetterOrDigit = (character) => /[a-z0-9]/i.test(character);
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (!isLetterOrDigit(s[left])) {
      left++;
    } else if (!isLetterOrDigit(s[right])) {
      right--;
    } else if (s[left].toLowerCase() !== s[right].toLowerCase()) {
      return false;
    } else {
      left++;
      right--;
    }
  }
  return true;
}
```

</CodeTabs>

## How to check for an anagram

Two strings are anagrams when every letter appears the same number of times in both. So count up for the first string and count down for the second. If every count ends at zero, they match.

If the lengths are different, you can say no right away. This is LeetCode 242, Valid Anagram, where the strings only have the letters a to z.

<CodeTabs name="valid-anagram">

```python
class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return len(s) == len(t) and Counter(s) == Counter(t)
```

```java
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) {
            return false;
        }
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int count : counts) {
            if (count != 0) {
                return false;
            }
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) {
            return false;
        }
        vector<int> counts(26);
        for (size_t i = 0; i < s.size(); i++) {
            counts[s[i] - 'a']++;
            counts[t[i] - 'a']--;
        }
        for (int count : counts) {
            if (count != 0) {
                return false;
            }
        }
        return true;
    }
};
```

```javascript
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const letter of s) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  for (const letter of t) {
    if (!counts.get(letter)) return false; // missing, or already used up
    counts.set(letter, counts.get(letter) - 1);
  }
  return true;
}
```

</CodeTabs>

Counting takes O(n) time. The space is O(1) for 26 letters, or O(k) for k different characters.

You can also sort both strings and compare them. That's one line in Python, `sorted(s) == sorted(t)`, but it takes O(n log n) time. It's a good first answer, and then you can offer counting as the faster one.

## Palindrome permutation

This question puts the two ideas together: can you rearrange a string's letters into a palindrome? For `acecarr` the answer is yes, because its letters spell `racecar`.

You don't need to try any rearrangements. Think about what a palindrome looks like. Every letter on the left has a partner on the right, so letters come in pairs. Only the one in the middle can be without a partner. So the answer is yes when **at most one letter appears an odd number of times**.

To track that, keep a set of letters that are waiting for a partner. If a letter isn't in the set, add it. If it is, its partner has arrived, so take it out.

<Steps title="Can acecarr become a palindrome?" frames={[
  { text: 'Read a. It has no partner yet, so put it in the set.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], on: [0] }, { label: 'waiting', cells: ['a'] }] },
  { text: 'Read c. It is new, so it waits too.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0], on: [1] }, { label: 'waiting', cells: ['a', 'c'] }] },
  { text: 'Read e. It is new, so it waits.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0, 1], on: [2] }, { label: 'waiting', cells: ['a', 'c', 'e'] }] },
  { text: 'Read c again. It has found its partner, so take c out of the set.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0, 1, 2], on: [3] }, { label: 'waiting', cells: ['a', 'e'] }] },
  { text: 'Read a again. That is another pair, so take a out.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0, 1, 2, 3], on: [4] }, { label: 'waiting', cells: ['e'] }] },
  { text: 'Read r. It is new, so it waits.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0, 1, 2, 3, 4], on: [5] }, { label: 'waiting', cells: ['e', 'r'] }] },
  { text: 'Read r again, and take it out. Only e is left. One letter without a partner is allowed, because it can go in the middle. The answer is yes.', rows: [{ label: 'string', cells: ['a', 'c', 'e', 'c', 'a', 'r', 'r'], done: [0, 1, 2, 3, 4, 5, 6] }, { label: 'waiting', cells: ['e'], on: [0] }, { label: 'answer', cells: ['r', 'a', 'c', 'e', 'c', 'a', 'r'], on: [3] }] }
]} />

This is LeetCode 266, Palindrome Permutation. It takes O(n) time, and the set never holds more than the number of different characters.

<CodeTabs name="palindrome-permutation">

```python
class Solution:
    def canPermutePalindrome(self, s: str) -> bool:
        waiting = set()
        for letter in s:
            if letter in waiting:
                waiting.remove(letter)
            else:
                waiting.add(letter)
        return len(waiting) <= 1
```

```java
class Solution {
    public boolean canPermutePalindrome(String s) {
        Set<Character> waiting = new HashSet<>();
        for (char letter : s.toCharArray()) {
            // add returns false when the letter is already waiting.
            if (!waiting.add(letter)) {
                waiting.remove(letter);
            }
        }
        return waiting.size() <= 1;
    }
}
```

```cpp
class Solution {
public:
    bool canPermutePalindrome(string s) {
        unordered_set<char> waiting;
        for (char letter : s) {
            // erase returns 0 when the letter wasn't waiting.
            if (waiting.erase(letter) == 0) {
                waiting.insert(letter);
            }
        }
        return waiting.size() <= 1;
    }
};
```

```javascript
function canPermutePalindrome(s) {
  const waiting = new Set();
  for (const letter of s) {
    // delete returns false when the letter wasn't waiting.
    if (!waiting.delete(letter)) waiting.add(letter);
  }
  return waiting.size <= 1;
}
```

</CodeTabs>

## Common mistakes

- **Comparing sets of letters to find an anagram.** `aab` and `abb` use the same letters but aren't anagrams. The counts have to match.
- **Generating every permutation.** A string with 10 different letters has 3,628,800 of them. If the question is only whether two strings are permutations of each other, count the letters.
- **Forgetting about case, spaces, and punctuation.** `Listen` and `Silent` only match if you ignore case. Ask before you write the code.
- **Sorting a string to check for a palindrome.** Sorting destroys the order, and the order is the whole question.
- **Not moving both pointers after a match.** The loop then compares the same pair forever.

## Questions people ask

### Can a word be both a palindrome and an anagram?

"Anagram" describes a pair, so a palindrome can be one half of it. `abba` and `baab` are both palindromes, and they're anagrams of each other. Also, any word and its reverse are always anagrams, because reversing keeps the same letters. If the reverse is the same word, it's a palindrome.

### How many permutations does a string have?

If all n characters are different, n! (n × (n − 1) × ... × 1). If some repeat, divide by the factorial of each count. `book` has two o's, so it has 4! / 2! = 12 different orderings.

### How do I check whether one string contains a permutation of another?

Slide a window the length of the shorter string along the longer one, and keep a count of the letters inside it. When the counts match, you've found one. That's LeetCode 567, Permutation in String, and it takes O(n) time. The [sliding window pattern](/patterns/sliding-window) shows how to update the count as the window moves.

### How do I find the longest palindrome inside a string?

Try every position as the middle, and move outward while the letters on both sides match. Check the gaps between letters too, because a palindrome like `noon` has no middle letter. That's LeetCode 5, Longest Palindromic Substring, and this way takes O(n²) time and O(1) extra space.

### Is an empty string a palindrome?

Yes. There's nothing in it that doesn't match. The same goes for a single character. LeetCode's Valid Palindrome also counts a string with only punctuation, because nothing is left after you skip it.

## What to practice next

1. [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) puts all three ideas in one question.
2. [Permutations](/course/generate-all-permutations/walkthrough) builds every ordering, for when you really do need them all.
3. [Two pointers](/patterns/two-pointers) covers the technique behind the palindrome check.
4. [String interview questions](/topics/strings) has the full list.
