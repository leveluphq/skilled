## Why adding to a string in a loop is slow

The code above collects the pieces first and builds the string once. This is what happens if you don't, in a language where strings can't change. We'll build the word `code` one letter at a time.

<Steps title="Building a 4-letter string two ways" frames={[
  { text: 'First, the slow way. Start with an empty string and add c. We write 1 letter.', rows: [{ label: 'new', cells: ['c'], on: [0] }], values: { 'letters written': 1 } },
  { text: 'Add o. We can\'t change the old string, so we make a new one: copy c, then write o. That is 2 more letters.', rows: [{ label: 'old', cells: ['c'], off: [0] }, { label: 'new', cells: ['c', 'o'], done: [0], on: [1] }], values: { 'letters written': 3 } },
  { text: 'Add d. Copy 2 letters and write 1. That is 3 more.', rows: [{ label: 'old', cells: ['c', 'o'], off: [0, 1] }, { label: 'new', cells: ['c', 'o', 'd'], done: [0, 1], on: [2] }], values: { 'letters written': 6 } },
  { text: 'Add e. Copy 3 letters and write 1. We wrote 10 letters to build a word with 4. Every new letter costs more than the last one.', rows: [{ label: 'old', cells: ['c', 'o', 'd'], off: [0, 1, 2] }, { label: 'new', cells: ['c', 'o', 'd', 'e'], done: [0, 1, 2], on: [3] }], values: { 'letters written': 10 } },
  { text: 'Now the fast way. Add each letter to the end of an array. The letters already there don\'t have to be copied, so this writes 4 letters.', rows: [{ label: 'pieces', cells: ['c', 'o', 'd', 'e'], on: [0, 1, 2, 3] }], values: { 'letters written': 4 } },
  { text: 'Join the array into a string once at the end, which writes 4 more. That is 8 instead of 10. For 1,000 letters it is about 2,000 instead of 500,500.', rows: [{ label: 'string', cells: ['c', 'o', 'd', 'e'], done: [0, 1, 2, 3] }], values: { 'letters written': 8 } }
]} />

The slow way writes 1 + 2 + 3 + ... + n letters, which is O(n²). The fast way is O(n).

## String builders in each language

A **string builder** is an array of characters that grows, with a method that turns it into a string at the end. Some languages have one built in, and some use a plain array.

<table>
  <thead><tr><th>Language</th><th>Can a string change?</th><th>Build a long string with</th></tr></thead>
  <tbody>
    <tr><td>Python</td><td>No</td><td>A list, then `''.join(pieces)`</td></tr>
    <tr><td>JavaScript and TypeScript</td><td>No</td><td>An array, then `pieces.join('')`</td></tr>
    <tr><td>Java</td><td>No</td><td>`StringBuilder`</td></tr>
    <tr><td>C#</td><td>No</td><td>`StringBuilder`</td></tr>
    <tr><td>Kotlin</td><td>No</td><td>`buildString` or `StringBuilder`</td></tr>
    <tr><td>Go</td><td>No</td><td>`strings.Builder`</td></tr>
    <tr><td>C++</td><td>Yes</td><td>`+=` on the same string</td></tr>
    <tr><td>Rust</td><td>Yes, with `mut`</td><td>`push` and `push_str`</td></tr>
    <tr><td>Swift</td><td>Yes, with `var`</td><td>`append` or `+=`</td></tr>
  </tbody>
</table>

## String manipulation interview questions

Most string questions use one of a few techniques. Learn to spot the technique, and the question gets much easier.

<table>
  <thead><tr><th>Technique</th><th>Use it when</th><th>Questions, with LeetCode numbers</th></tr></thead>
  <tbody>
    <tr><td>Two pointers</td><td>You compare or swap from both ends</td><td>Reverse String (344), Valid Palindrome (125), Valid Palindrome II (680)</td></tr>
    <tr><td>Counting letters</td><td>The order doesn't matter, only how many</td><td>First Unique Character (387), Valid Anagram (242), Ransom Note (383)</td></tr>
    <tr><td>Grouping by a key</td><td>You sort strings into groups</td><td>Group Anagrams (49)</td></tr>
    <tr><td>Sliding window</td><td>You want the best substring</td><td>Longest Substring Without Repeating Characters (3), Permutation in String (567), Minimum Window Substring (76)</td></tr>
    <tr><td>Splitting and joining</td><td>You work with words or runs of letters</td><td>Reverse Words in a String (151), String Compression (443)</td></tr>
    <tr><td>Stack</td><td>Something opens and has to close</td><td>Valid Parentheses (20), Decode String (394)</td></tr>
    <tr><td>Growing from the middle</td><td>You look for palindromes inside a string</td><td>Longest Palindromic Substring (5), Palindromic Substrings (647)</td></tr>
    <tr><td>Reading one character at a time</td><td>You turn text into a value</td><td>String to Integer (8), Roman to Integer (13)</td></tr>
    <tr><td>Dynamic programming</td><td>You compare two strings that don't line up</td><td>Longest Common Subsequence (1143), Edit Distance (72)</td></tr>
  </tbody>
</table>

Here are four to learn first. Each one is a pattern you'll use again.

### Reverse a string in place

LeetCode gives you an array of characters, because most languages can't change a string. Swap the first and last, move both pointers in, and stop when they meet. It takes O(n) time and O(1) extra space.

<CodeTabs name="reverse-string">

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        left, right = 0, len(s) - 1
        while left < right:
            s[left], s[right] = s[right], s[left]
            left += 1
            right -= 1
```

```java
class Solution {
    public void reverseString(char[] s) {
        int left = 0;
        int right = s.length - 1;
        while (left < right) {
            char saved = s[left];
            s[left] = s[right];
            s[right] = saved;
            left++;
            right--;
        }
    }
}
```

```cpp
class Solution {
public:
    void reverseString(vector<char>& s) {
        int left = 0;
        int right = (int)s.size() - 1;
        while (left < right) {
            swap(s[left], s[right]);
            left++;
            right--;
        }
    }
};
```

```javascript
function reverseString(s) {
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    [s[left], s[right]] = [s[right], s[left]];
    left++;
    right--;
  }
}
```

</CodeTabs>

### Find the first unique character

You can't tell whether a letter is unique until you've seen the whole string. So go through it twice: count every letter, then return the index of the first one with a count of 1. In `leetcode`, that's index 0, the `l`. Return -1 if every letter repeats.

It takes O(n) time. The space is O(1), because there are only 26 letters to count.

<CodeTabs name="first-unique-character">

```python
class Solution:
    def firstUniqChar(self, s: str) -> int:
        counts = Counter(s)
        for i, letter in enumerate(s):
            if counts[letter] == 1:
                return i
        return -1
```

```java
class Solution {
    public int firstUniqChar(String s) {
        int[] counts = new int[26];
        for (char letter : s.toCharArray()) {
            counts[letter - 'a']++;
        }
        for (int i = 0; i < s.length(); i++) {
            if (counts[s.charAt(i) - 'a'] == 1) {
                return i;
            }
        }
        return -1;
    }
}
```

```cpp
class Solution {
public:
    int firstUniqChar(string s) {
        vector<int> counts(26);
        for (char letter : s) {
            counts[letter - 'a']++;
        }
        for (int i = 0; i < (int)s.size(); i++) {
            if (counts[s[i] - 'a'] == 1) {
                return i;
            }
        }
        return -1;
    }
};
```

```javascript
function firstUniqChar(s) {
  const counts = new Map();
  for (const letter of s) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  for (let i = 0; i < s.length; i++) {
    if (counts.get(s[i]) === 1) return i;
  }
  return -1;
}
```

</CodeTabs>

### Reverse the words in a sentence

Turn `"  the sky   is blue "` into `"blue is sky the"`. Split the string into words, reverse the list of words, and join them with one space. The spaces are where people go wrong: there can be extra ones at the start, at the end, and between words.

It takes O(n) time and O(n) space.

<CodeTabs name="reverse-words">

```python
class Solution:
    def reverseWords(self, s: str) -> str:
        # split() with no argument skips extra spaces for us.
        return " ".join(reversed(s.split()))
```

```java
class Solution {
    public String reverseWords(String s) {
        List<String> words = Arrays.asList(s.trim().split("\\s+"));
        Collections.reverse(words);
        return String.join(" ", words);
    }
}
```

```cpp
class Solution {
public:
    string reverseWords(string s) {
        // Reading from a stream skips extra spaces for us.
        istringstream input(s);
        vector<string> words;
        string word;
        while (input >> word) {
            words.push_back(word);
        }
        string result;
        for (int i = (int)words.size() - 1; i >= 0; i--) {
            result += words[i];
            if (i > 0) {
                result += " ";
            }
        }
        return result;
    }
};
```

```javascript
function reverseWords(s) {
  return s.trim().split(/\s+/).reverse().join(' ');
}
```

</CodeTabs>

### Compress repeated letters

Turn `aaabcc` into `a3b1c2`. Walk through the string one run at a time. Remember where the run starts, move forward while the letter stays the same, and then add the letter and the length of the run.

We build the answer from pieces, so it takes O(n) time. LeetCode 443 asks for the same thing with two changes: you write the answer into the array you were given, and you leave out the number when it's 1.

<CodeTabs name="compress">

```python
class Solution:
    def compress(self, s: str) -> str:
        pieces = []
        start = 0
        while start < len(s):
            end = start
            while end < len(s) and s[end] == s[start]:
                end += 1
            pieces.append(s[start] + str(end - start))
            start = end
        return "".join(pieces)
```

```java
class Solution {
    public String compress(String s) {
        StringBuilder result = new StringBuilder();
        int start = 0;
        while (start < s.length()) {
            int end = start;
            while (end < s.length() && s.charAt(end) == s.charAt(start)) {
                end++;
            }
            result.append(s.charAt(start)).append(end - start);
            start = end;
        }
        return result.toString();
    }
}
```

```cpp
class Solution {
public:
    string compress(string s) {
        string result;
        size_t start = 0;
        while (start < s.size()) {
            size_t end = start;
            while (end < s.size() && s[end] == s[start]) {
                end++;
            }
            result += s[start];
            result += to_string(end - start);
            start = end;
        }
        return result;
    }
};
```

```javascript
function compress(s) {
  const pieces = [];
  let start = 0;
  while (start < s.length) {
    let end = start;
    while (end < s.length && s[end] === s[start]) end++;
    pieces.push(s[start] + (end - start));
    start = end;
  }
  return pieces.join('');
}
```

</CodeTabs>

It has a loop inside a loop, but `end` never moves backward, so each letter is read a fixed number of times. That's still O(n).

## What to ask before you start

String questions are often vague on purpose. These questions change the code, so ask them first:

- Do uppercase and lowercase count as the same letter?
- Do spaces and punctuation count?
- Is it only the letters a to z, or can it be any character? With 26 letters you can count in a small array. Otherwise use a [hash table](/course/hash-tables).
- Can the string be empty?

## Common mistakes

- **Expecting a string method to change the string.** `s.toUpperCase()` and `s.replace(...)` return a new string. If you don't save the result, nothing happens.
- **Comparing strings with `==` in Java.** That asks whether they're the same object. Use `equals`.
- **Taking a substring in every pass of a loop.** In most languages each one copies its characters, so the loop can become O(n²). Keep a start and end index instead.
- **Replacing only the first match in JavaScript.** `'a-b-c'.replace('-', '')` gives `ab-c`. Use `replaceAll`.
- **Adding a number to a character in Java.** `'a' + 1` is the number 98. Cast it back with `(char) ('a' + 1)`.

## Questions people ask

### Why are strings immutable?

It makes them safe to share. Two variables can point to the same text without one of them changing it under the other. A string that can't change also works well as a hash table key, because its hash can't change either.

### Is `+=` in a loop always O(n²)?

No. It is in Java, C#, and Go, where every `+=` copies the string. Python can sometimes add to the string in place, but Python's own style guide says not to rely on that. JavaScript engines usually put off the copying, so `+=` is often fine there. In an interview, collect the pieces and join them. It's O(n) in every language.

### Is a string an array?

Nearly. It's a list of characters you can read by index, so array techniques work on it. The differences are that many languages won't let you change a character, and that one visible character can take more than one slot. An emoji such as 😀 has a length of 2 in JavaScript and Java, 1 in Python, and 4 in Go, which counts bytes.

### What's the difference between StringBuilder and StringBuffer in Java?

`StringBuffer` takes a lock on each call, so several threads can share it. `StringBuilder` doesn't, which makes it faster. Use `StringBuilder` in interviews.

### Can I use built-in methods like reverse or split?

Ask. If the question is "reverse a string", the built-in method is the whole answer, so write it by hand. If reversing is one small step in a bigger problem, the built-in is usually fine. Know what it costs: `split`, `join`, and `reverse` are all O(n).

## What to practice next

1. [Palindromes, anagrams, and permutations](/course/palindromes-permutataions-anagrams) covers the three words you'll hear most in string questions.
2. [Group Anagrams](/course/group-permutations-of-palindromes/walkthrough) puts counting and hash tables together.
3. [Valid Parentheses](/course/valid-brackets/walkthrough) is the string question that needs a stack.
4. [The sliding window pattern](/patterns/sliding-window) handles the substring questions.
5. [Permutations](/course/generate-all-permutations/walkthrough) builds every ordering of a string.
6. [String interview questions](/topics/strings) has the full list.
