You are given a string of brackets: `(`, `)`, `[`, `]`, `{` and `}`. Return true if every opening bracket is closed by the same type of bracket, in the right order. `([]{})` is valid. `([)]` is not, because the `)` arrives while the `[` is still open.

The course calls this Valid Brackets. Its strings can also contain other characters, such as letters, which you ignore. LeetCode's strings contain only brackets, and the solution below works for both.

## LeetCode 20 solution

One pass with a stack, in LeetCode's format.

<CodeTabs name="stack">

```python
class Solution:
    def isValid(self, s: str) -> bool:
        opener_for = {")": "(", "]": "[", "}": "{"}
        stack = []
        for char in s:
            if char in "([{":
                stack.append(char)
            elif char in opener_for:
                if not stack or stack.pop() != opener_for[char]:
                    return False
        return not stack
```

```java
class Solution {
    public boolean isValid(String s) {
        Map<Character, Character> openerFor = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                stack.push(c);
            } else if (openerFor.containsKey(c)) {
                char opener = openerFor.get(c);
                if (stack.isEmpty() || stack.pop() != opener) {
                    return false;
                }
            }
        }
        return stack.isEmpty();
    }
}
```

```cpp
class Solution {
public:
    bool isValid(string s) {
        unordered_map<char, char> openerFor = {{')', '('}, {']', '['}, {'}', '{'}};
        stack<char> open;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') {
                open.push(c);
            } else if (openerFor.count(c)) {
                if (open.empty() || open.top() != openerFor[c]) {
                    return false;
                }
                open.pop();
            }
        }
        return open.empty();
    }
};
```

```javascript
function isValid(s) {
  const openerFor = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const char of s) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else if (char in openerFor) {
      // pop() gives undefined on an empty stack, which never matches.
      if (stack.pop() !== openerFor[char]) return false;
    }
  }
  return stack.length === 0;
}
```

</CodeTabs>

## How to solve Valid Parentheses

Start with only opening brackets. Say you have seen `[ ( { [`. What would you have to type to close them all?

You would type `] } ) ]`. The last bracket you opened has to close first, then the one before it, and so on back to the start. The closing brackets are a mirror image of the opening ones.

<Picture src="/images/bracket-mirror.png" alt="The opening brackets [ ( { [ on the left of a mirror, and the closing brackets ] } ) ] on the right, in the reverse order." width={1724} height={740} />

So when you reach a closing bracket, only one opening bracket matters: the most recent one that isn't closed yet. If it's the same type, you can set the pair aside and forget it. If it isn't, the string is invalid, and nothing later can fix it.

<Picture src="/images/bracket-match-intuition.gif" alt="An animation. The closing bracket ] is matched with the last opening bracket [, then } with {, then ) with (, then ] with the first [." width={600} height={226} />

"The most recent one that isn't closed yet" is what a stack gives you. A stack is a list where you add and remove at the same end, so the last item in is the first one out. That gives three rules:

1. **Opening bracket:** push it on the stack.
2. **Closing bracket:** pop the stack and check that you got the matching opening bracket. If the stack is empty or the types differ, return false.
3. **End of the string:** the stack has to be empty. Anything left was never closed.

Real strings mix the two, opening some brackets, closing them, then opening more. Nothing changes, because each pair disappears as soon as it's matched.

<Picture src="/images/brackets-open-close-sequences.png" alt="The string ([()]{[]}) with each matching pair of brackets in its own color. Smaller pairs sit completely inside larger ones." width={1776} height={454} />

<Steps title="Checking ([]{}), which is valid" frames={[
  { text: 'The first bracket opens, so push it.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [0] }, { label: 'stack', cells: ['('] }] },
  { text: 'The next one opens too. Push it on top.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [1] }, { label: 'stack', cells: ['(', '['] }] },
  { text: 'A closing square bracket. Pop the stack and you get an opening square bracket. They match, so that pair is finished.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [2], done: [1] }, { label: 'stack', cells: ['('] }] },
  { text: 'A curly bracket opens. Push it.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [3], done: [1, 2] }, { label: 'stack', cells: ['(', '{'] }] },
  { text: 'A closing curly bracket. Pop the stack and you get its partner.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [4], done: [1, 2, 3] }, { label: 'stack', cells: ['('] }] },
  { text: 'A closing parenthesis. Pop the stack and you get the very first bracket, which matches.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], on: [5], done: [0, 1, 2, 3, 4] }, { label: 'stack', cells: [] }] },
  { text: 'The string is finished and the stack is empty, so every bracket found its partner. Return true.', rows: [{ label: 'string', cells: ['(', '[', ']', '{', '}', ')'], done: [0, 1, 2, 3, 4, 5] }, { label: 'stack', cells: [] }], values: { valid: 'true' } }
]} />

### Why counting the brackets isn't enough

It's tempting to count each type and check that the numbers match. `([)]` shows why that fails. It has one of each bracket, so every count is right, but the pairs cross.

<Steps title="Checking ([)], which is not valid" frames={[
  { text: 'Push the opening parenthesis.', rows: [{ label: 'string', cells: ['(', '[', ')', ']'], on: [0] }, { label: 'stack', cells: ['('] }] },
  { text: 'Push the opening square bracket.', rows: [{ label: 'string', cells: ['(', '[', ')', ']'], on: [1] }, { label: 'stack', cells: ['(', '['] }] },
  { text: 'A closing parenthesis needs an opening parenthesis on top of the stack. The top is a square bracket that is still open. Return false without reading the rest.', rows: [{ label: 'string', cells: ['(', '[', ')', ']'], on: [2], off: [3] }, { label: 'stack', cells: ['(', '['], on: [1] }], values: { valid: 'false' } }
]} />

## Brute force: remove matching pairs

Any valid string that isn't empty has an opening bracket sitting right next to its partner somewhere, because the innermost pair has nothing between it. So you can delete every `()`, `[]` and `{}`, and keep going until nothing changes. If the string ends up empty, it was valid.

For `([]{})`, the first round leaves `()` and the second leaves nothing. For `([)]`, there is no pair to delete, so it's invalid.

This is easy to explain and shows why the innermost pair matters. It's slower, though. For `((((()))))` each round scans the string and removes only the pair in the middle, so it takes O(n²) time.

<CodeTabs name="remove-pairs">

```python
class Solution:
    def isValid(self, s: str) -> bool:
        before = None
        while s != before:
            before = s
            s = s.replace("()", "").replace("[]", "").replace("{}", "")
        return s == ""
```

```java
class Solution {
    public boolean isValid(String s) {
        String before = "";
        while (!s.equals(before)) {
            before = s;
            s = s.replace("()", "").replace("[]", "").replace("{}", "");
        }
        return s.isEmpty();
    }
}
```

```cpp
class Solution {
public:
    bool isValid(string s) {
        bool removed = true;
        while (removed) {
            removed = false;
            for (string pair : {"()", "[]", "{}"}) {
                size_t at = s.find(pair);
                if (at != string::npos) {
                    s.erase(at, 2);
                    removed = true;
                }
            }
        }
        return s.empty();
    }
};
```

```javascript
function isValid(s) {
  let before = null;
  while (s !== before) {
    before = s;
    s = s.replace(/\(\)|\[\]|\{\}/g, '');
  }
  return s === '';
}
```

</CodeTabs>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Stack</td><td>O(n)</td><td>O(n)</td><td>Always. This is the expected answer</td></tr>
    <tr><td>Remove matching pairs</td><td>O(n²)</td><td>O(n) for the shorter copies</td><td>Only as a first idea to improve on</td></tr>
  </tbody>
</table>

The stack version looks at each character once, and each bracket is pushed and popped at most once. That makes the time O(n).

The stack only holds brackets that are still open, so its size is the depth of the nesting. `()()()()` never needs more than one entry. The worst case is a string like `((((((`, where all n characters go on the stack.

There's no recursion here, so deep nesting can't overflow the call stack.

## Common mistakes

- **Popping an empty stack.** A string that starts with `)` has nothing to match. Python and Java throw an error, and in C++ the behavior is undefined. Check that the stack isn't empty first.
- **Forgetting the last check.** For `((`, no closing bracket ever fails, so the loop reaches the end without finding a problem. Return whether the stack is empty instead of `true`.
- **Counting instead of stacking.** Counts can't tell `([)]` from `([])`.
- **Taking from the wrong end.** `pop(0)` in Python or `shift()` in JavaScript removes the oldest bracket. You need the newest.
- **Treating other text as a closing bracket.** In the course's version, a plain `else` for "not an opening bracket" makes `(a)` invalid. Check that the character is one of the three closing brackets.

## Questions people ask

### Can you solve Valid Parentheses without a stack?

If there is only one type of bracket, yes. Keep a count: add 1 for `(`, subtract 1 for `)`, return false if it ever goes below zero, and check that it ends at zero. That uses O(1) space. With three types, you also have to know which type was opened last, and a count can't tell you. That's what the stack is for.

### Is there a shorter version?

Push the closing bracket you expect instead of the opening one you saw. For `(`, push `)`. Then every closing bracket has to equal whatever you pop, and you don't need the map. On LeetCode you can also return false right away when the length is odd. Don't do that in the course's version, where letters count toward the length.

### Is an empty string valid?

Yes. Nothing was opened, so nothing is left open. LeetCode never tests it, because its strings have at least one character. The course does.

### What is Valid Parenthesis String?

It's a harder problem, LeetCode 678, where a `*` can stand for `(`, `)` or nothing. Instead of one count of open parentheses, keep the lowest and highest count that are still possible, and never let the lowest go below zero. The string is invalid if the highest drops below zero, and valid if the lowest is zero at the end.

### How do I make an invalid string valid?

Keep positions on the stack instead of brackets. A `)` with nothing to match has to be removed, and so does every `(` still on the stack at the end. This is LeetCode 1249, Minimum Remove to Make Valid Parentheses, which has only round brackets and letters.

## What to practice next

- [Min Stack](/course/max-min-stack/walkthrough) uses a second stack to remember the smallest value.
- [How stacks work](/course/stacks) explains push and pop from the start, and when to reach for a stack.
- [Implement a stack](/course/implement-a-stack) has you build the one used here.
- [Monotonic stack](/patterns/monotonic-stack) is the next stack technique to learn, for finding the next larger value.
- [The stack visualizer](/tools/stack-and-queue-visualizer#brackets) checks brackets you type in, one push or pop at a time.
