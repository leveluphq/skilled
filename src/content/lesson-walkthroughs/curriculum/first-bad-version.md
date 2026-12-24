You have `n` versions of a product, numbered from 1 to `n`. One of them introduced a bug, and every version after it is broken too. You can call `isBadVersion(version)`, which returns true for a broken version. Return the first broken one, using as few calls as you can.

If `n` is 5 and version 4 is the first bad one, the versions look like `[good, good, good, bad, bad]` and the answer is 4. The course uses the same problem, with a story about a commit that breaks your code while you're on vacation.

## LeetCode 278 solution

Binary search in LeetCode's format, ready to paste in. LeetCode defines `isBadVersion` for you, so don't write your own.

<CodeTabs name="binary-search">

```python
class Solution:
    def firstBadVersion(self, n: int) -> int:
        low, high = 1, n
        while low < high:
            middle = (low + high) // 2
            if isBadVersion(middle):
                high = middle
            else:
                low = middle + 1
        return low
```

```java
class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        int low = 1;
        int high = n;
        while (low < high) {
            int middle = low + (high - low) / 2;
            if (isBadVersion(middle)) {
                high = middle;
            } else {
                low = middle + 1;
            }
        }
        return low;
    }
}
```

```cpp
class Solution {
public:
    int firstBadVersion(int n) {
        int low = 1;
        int high = n;
        while (low < high) {
            int middle = low + (high - low) / 2;
            if (isBadVersion(middle)) {
                high = middle;
            } else {
                low = middle + 1;
            }
        }
        return low;
    }
};
```

```javascript
var solution = function (isBadVersion) {
  return function (n) {
    let low = 1;
    let high = n;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (isBadVersion(middle)) {
        high = middle;
      } else {
        low = middle + 1;
      }
    }
    return low;
  };
};
```

</CodeTabs>

## How to solve First Bad Version

First think about how you would do this by hand. You would try version 1, then version 2, and keep going until one is broken. The first broken version you reach is the answer.

<Picture src="/images/first-bad-version-brute-force.png" alt="Five versions marked G, G, G, B, B. The search checks versions 1, 2 and 3 in turn, then stops at version 4, where isBadVersion(4) returns true." width={1692} height={1174} maxWidth={560} caption="G is a good version and B is a bad one. Checking in order takes four calls to reach version 4." />

That works, but picture it with a million good versions before the first bad one:

```text
G G G G G ... G G ... G G G G B B B B
```

You would make a million calls that all return the same thing. We'd rather skip big chunks of them, and we can, because the versions are in order. All the good ones come first and all the bad ones come after. **Whenever the data is ordered, think of binary search.**

Check the version in the middle. One call rules out about half of what's left:

- **The middle is good.** Every version before it is good too, so the first bad one is somewhere after it. Move `low` to `middle + 1`.
- **The middle is bad.** Every version after it is bad too, so the first bad one is this version or an earlier one. Move `high` to `middle`.

Look at the difference between those two moves. A good version can't be the answer, so we step past it. A bad version might be the answer, so we keep it.

The first bad version is always somewhere from `low` to `high`. When the two meet, only one version is left, and that's the answer.

<Steps title="Finding the first bad version out of 8" frames={[
  { text: 'There are 8 versions and we know nothing about them yet. The answer is somewhere from low = 1 to high = 8.', grid: { cells: [[1,2,3,4,5,6,7,8], ['?','?','?','?','?','?','?','?']] }, values: { low: 1, high: 8 } },
  { text: 'Check the middle, version 4. It is good, so versions 1 to 4 are all good. Move low to 5.', grid: { cells: [[1,2,3,4,5,6,7,8], ['G','G','G','G','?','?','?','?']], on: [[0,3],[1,3]], off: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]] }, values: { middle: 4, low: 5, high: 8 } },
  { text: 'The middle of 5 to 8 is version 6. It is bad, so versions 6 to 8 are all bad. Version 6 could still be the first bad one, so move high to 6 and keep it.', grid: { cells: [[1,2,3,4,5,6,7,8], ['G','G','G','G','?','B','B','B']], on: [[0,5],[1,5]], off: [[0,0],[0,1],[0,2],[0,3],[0,6],[0,7],[1,0],[1,1],[1,2],[1,3],[1,6],[1,7]] }, values: { middle: 6, low: 5, high: 6 } },
  { text: 'The middle of 5 and 6 rounds down to version 5. It is bad, so move high to 5.', grid: { cells: [[1,2,3,4,5,6,7,8], ['G','G','G','G','B','B','B','B']], on: [[0,4],[1,4]], off: [[0,0],[0,1],[0,2],[0,3],[0,5],[0,6],[0,7],[1,0],[1,1],[1,2],[1,3],[1,5],[1,6],[1,7]] }, values: { middle: 5, low: 5, high: 5 } },
  { text: 'low and high have met at version 5, so the loop ends. The first bad version is 5, and it took 3 calls.', grid: { cells: [[1,2,3,4,5,6,7,8], ['G','G','G','G','B','B','B','B']], done: [[0,4],[1,4]] }, values: { low: 5, high: 5 } }
]} />

Here is the same search running on nine versions, where version 6 is the first bad one.

<Picture src="/images/first-bad-version-binary-search.gif" alt="Animation of nine versions, five good and four bad. The search checks version 5, which is good, then version 7, then version 6, which are both bad, and stops at version 6." width={1325} height={596} />

## Brute force solution

This is the version you'd do by hand. Say it out loud in an interview, because it shows you understand the problem, then explain why you can do better. LeetCode allows up to 2,147,483,647 versions, so expect this to run out of time there.

<CodeTabs name="linear-scan">

```python
class Solution:
    def firstBadVersion(self, n: int) -> int:
        for version in range(1, n):
            if isBadVersion(version):
                return version
        return n
```

```java
class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        for (int version = 1; version < n; version++) {
            if (isBadVersion(version)) {
                return version;
            }
        }
        return n;
    }
}
```

```cpp
class Solution {
public:
    int firstBadVersion(int n) {
        for (int version = 1; version < n; version++) {
            if (isBadVersion(version)) {
                return version;
            }
        }
        return n;
    }
};
```

```javascript
var solution = function (isBadVersion) {
  return function (n) {
    for (let version = 1; version < n; version++) {
      if (isBadVersion(version)) return version;
    }
    return n;
  };
};
```

</CodeTabs>

The loop stops before `n`. If every earlier version is good, `n` has to be the bad one, so there's no need to check it.

## Binary search with `low <= high`

You may have learned binary search with `while (low <= high)` and both ends moving past the middle. That works here too. A bad middle is thrown away for a moment, but `low` comes back to it if nothing earlier is bad.

<CodeTabs name="closed-range">

```python
class Solution:
    def firstBadVersion(self, n: int) -> int:
        low, high = 1, n
        while low <= high:
            middle = (low + high) // 2
            if isBadVersion(middle):
                high = middle - 1
            else:
                low = middle + 1
        return low
```

```java
class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        int low = 1;
        int high = n;
        while (low <= high) {
            int middle = low + (high - low) / 2;
            if (isBadVersion(middle)) {
                high = middle - 1;
            } else {
                low = middle + 1;
            }
        }
        return low;
    }
}
```

```cpp
class Solution {
public:
    int firstBadVersion(int n) {
        int low = 1;
        int high = n;
        while (low <= high) {
            int middle = low + (high - low) / 2;
            if (isBadVersion(middle)) {
                high = middle - 1;
            } else {
                low = middle + 1;
            }
        }
        return low;
    }
};
```

```javascript
var solution = function (isBadVersion) {
  return function (n) {
    let low = 1;
    let high = n;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (isBadVersion(middle)) {
        high = middle - 1;
      } else {
        low = middle + 1;
      }
    }
    return low;
  };
};
```

</CodeTabs>

In this version, everything below `low` is known to be good and everything above `high` is known to be bad. When they cross, `low` sits on the first bad version. Learn one of the two forms well and don't mix their lines.

## Time and space complexity

What counts here is the number of calls to `isBadVersion`. In real life each call might mean building and testing a release.

<table>
  <thead><tr><th>Approach</th><th>Calls</th><th>Extra space</th><th>Most calls for 100 versions</th><th>Most calls for 2,147,483,647 versions</th></tr></thead>
  <tbody>
    <tr><td>Binary search</td><td>O(log n)</td><td>O(1)</td><td>7</td><td>31</td></tr>
    <tr><td>Brute force</td><td>O(n)</td><td>O(1)</td><td>99</td><td>2,147,483,646</td></tr>
  </tbody>
</table>

Each call halves the versions that are left, and you can only halve 100 about seven times before one is left. That's what [O(log n)](/course/logarithms-and-time-complexity) means. Both approaches keep a few numbers and no list of versions, so the extra space is constant.

## Common mistakes

- **Adding two large numbers.** In Java, C++ and C#, `(low + high) / 2` can go past the largest `int`. LeetCode allows `n` up to that limit, so it does happen here. Write `low + (high - low) / 2`.
- **Using a bit shift in JavaScript.** `(low + high) >> 1` first cuts the sum down to 32 bits, so billions turn into a negative version number. Use `Math.floor`.
- **Throwing away the answer.** With `while (low < high)`, a bad middle must stay in the range. If you write `high = middle - 1`, then 3 versions with 2 as the first bad one gives you 1.
- **Looping forever.** If you write `low = middle` for a good version, two versions are enough to get stuck. The middle of 1 and 2 rounds down to 1, so `low` never moves.
- **Stopping at the first bad version you hit.** The middle can be bad without being the first bad one. Keep going until `low` and `high` meet.
- **Starting at 0.** Versions are numbered from 1.

## Questions people ask

### What if none of the versions are bad?

LeetCode promises there is at least one. Without that promise, the first solution on this page would return `n` even though `n` is good. Call `isBadVersion(low)` once at the end, and return something like -1 if it's false.

### Why is it `low < high` here and not `low <= high`?

Because `high` can stay on the middle. With `low <= high`, the loop would still run when both are on the same bad version, set `high` to that same version, and never end. Use `low <= high` only when both ends move past the middle.

### Is this how git bisect works?

Yes, it's the same idea. You give `git bisect` one good commit and one bad commit. It checks out a commit about halfway between them, you say whether that one works, and it repeats until it finds the commit that broke your code.

### How do I spot this pattern in other problems?

Look for a yes or no question whose answer changes once and never changes back. Good, good, bad, bad is one example. "Is this number at least the target?" in a sorted array is another. The [binary search pattern](/patterns/binary-search) covers more of these.

## What to practice next

- [Search in Rotated Sorted Array](/course/shifted-search/walkthrough) uses binary search when the order is broken in one place.
- [Search a 2D Matrix II](/course/sorted-matrix-search/walkthrough) uses sorted rows and columns to rule out many values at once.
- [Binary search](/course/searching-and-binary-search) explains the basic algorithm from the start.
- [lower_bound vs. upper_bound in C++](/guides/cpp-lower-bound-upper-bound) is this same search, already in the standard library.
- [The binary search visualizer](/tools/binary-search-visualizer#bad-version) shows low, middle and high move as the search runs.
