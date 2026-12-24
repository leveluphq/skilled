You are given a matrix of integers. The values in each row go up from left to right, and the values in each column go up from top to bottom. Find out whether a target is in the matrix.

LeetCode asks for `true` or `false`. The course asks for the position, so it returns `[row, column]`, or `[-1, -1]` when the target is missing. For this matrix and the target 19, LeetCode's answer is `true` and the course's answer is `[2, 3]`.

```text
 0  2  5  8 10
 1  4  9 15 20
 3  7 14 19 21
17 22 23 24 25
```

## LeetCode 240 solution

Start in the bottom-left corner and rule out a whole row or column at every step. This is in LeetCode's format, ready to paste in.

<CodeTabs name="staircase">

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        row, col = len(matrix) - 1, 0
        while row >= 0 and col < len(matrix[0]):
            if matrix[row][col] == target:
                return True
            if matrix[row][col] > target:
                row -= 1  # Everything to the right is even larger
            else:
                col += 1  # Everything above is even smaller
        return False
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int row = matrix.length - 1;
        int col = 0;
        while (row >= 0 && col < matrix[0].length) {
            if (matrix[row][col] == target) {
                return true;
            }
            if (matrix[row][col] > target) {
                row--; // Everything to the right is even larger
            } else {
                col++; // Everything above is even smaller
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int row = (int)matrix.size() - 1;
        int col = 0;
        while (row >= 0 && col < (int)matrix[0].size()) {
            if (matrix[row][col] == target) {
                return true;
            }
            if (matrix[row][col] > target) {
                row--; // Everything to the right is even larger
            } else {
                col++; // Everything above is even smaller
            }
        }
        return false;
    }
};
```

```javascript
function searchMatrix(matrix, target) {
  let row = matrix.length - 1;
  let col = 0;
  while (row >= 0 && col < matrix[0].length) {
    if (matrix[row][col] === target) return true;
    if (matrix[row][col] > target) {
      row--; // Everything to the right is even larger
    } else {
      col++; // Everything above is even smaller
    }
  }
  return false;
}
```

</CodeTabs>

To get the course's answer, return `[row, col]` where this returns `true`, and `[-1, -1]` where it returns `false`.

## How to solve Search a 2D Matrix II

The brute force answer is easy to see. Check every cell, one row at a time. That takes O(m × n) time for m rows and n columns, and it doesn't use the sorted order at all.

So what does the order tell us? Pick any cell and look around it. Moving right or down always gives a larger value. Moving left or up always gives a smaller one. That means everything in the box down and to the right is larger, and everything in the box up and to the left is smaller.

<Picture src="/images/1-bigger-smaller-matrix-search.png" alt="A matrix with the 9 in row 1, column 2 selected. The values above and to the left, 0, 2, 5, 1 and 4, are marked smaller. The values below and to the right, 15, 20, 14, 19, 21, 23, 24 and 25, are marked larger." width={1486} height={1316} maxWidth={480} />

What about the other two corners, up-right and down-left? Up makes values smaller and right makes them larger, so a cell in that direction can be either one. We don't know anything about those two areas.

<Picture src="/images/quadrants-matrix-search.png" alt="A diagram of the four areas around a cell. Up-left is smaller, down-right is larger, and both up-right and down-left are unknown." width={1486} height={1316} maxWidth={480} />

If you start in the middle, you have two unknown areas to search. So start somewhere that has only one. In the bottom-left corner there is nothing below and nothing to the left, which leaves you with two directions that mean different things:

- **Up** is always smaller.
- **Right** is always larger.

Now every comparison tells you exactly where to go.

- If the value is larger than the target, everything to its right is larger too. Rule out the whole row and move up.
- If the value is smaller than the target, everything above it is smaller too. Rule out the whole column and move right.

<Steps title="Searching for 5 from the bottom-left corner" frames={[
  { text: 'Start at 17 in the bottom-left corner. 17 is larger than 5, and everything to its right is larger still, so the whole bottom row is out. Move up.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], on: [[3,0]] }, values: { target: 5 } },
  { text: '3 is smaller than 5, and everything above it is smaller still, so the first column is out. Move right.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], on: [[2,0]], off: [[3,0],[3,1],[3,2],[3,3],[3,4]] }, values: { target: 5 } },
  { text: '7 is larger than 5, so the rest of this row is out. Move up.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], on: [[2,1]], off: [[3,0],[3,1],[3,2],[3,3],[3,4],[0,0],[1,0],[2,0]] }, values: { target: 5 } },
  { text: '4 is smaller than 5, so the rest of this column is out. Move right.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], on: [[1,1]], off: [[3,0],[3,1],[3,2],[3,3],[3,4],[0,0],[1,0],[2,0],[2,1],[2,2],[2,3],[2,4]] }, values: { target: 5 } },
  { text: '9 is larger than 5, so the rest of this row is out. Move up.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], on: [[1,2]], off: [[3,0],[3,1],[3,2],[3,3],[3,4],[0,0],[1,0],[2,0],[2,1],[2,2],[2,3],[2,4],[0,1],[1,1]] }, values: { target: 5 } },
  { text: 'This is 5, in row 0, column 2. It took 6 checks in a matrix of 20 values.', grid: { cells: [[0,2,5,8,10],[1,4,9,15,20],[3,7,14,19,21],[17,22,23,24,25]], done: [[0,2]], off: [[3,0],[3,1],[3,2],[3,3],[3,4],[0,0],[1,0],[2,0],[2,1],[2,2],[2,3],[2,4],[0,1],[1,1],[1,2],[1,3],[1,4]] }, values: { target: 5 } }
]} />

If the target isn't there, you walk off the top or the right edge. At that point every row or every column has been ruled out, so the answer is `false`.

People call this a staircase search because of the path it takes. The longest path goes all the way from the bottom-left corner to the top-right one. Here the target is 10, and the search visits 8 cells: 4 rows plus 5 columns, minus 1.

<Picture src="/images/full-path-matrix-search.png" alt="The search for 10 visits 17, 3, 7, 14, 9, 15, 8 and 10, a staircase from the bottom-left corner to the top-right corner." width={1486} height={1206} maxWidth={480} />

## Binary search on each row

Sorted data should always make you think of binary search. Each row is sorted, so you can run one binary search per row.

<Picture src="/images/matrix-binary-search.gif" alt="Animation that runs a binary search on the first row of a matrix, then the second, and so on, for r times log c work in total." width={1200} height={661} maxWidth={560} />

<CodeTabs name="binary-search-rows">

```python
class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        for row in matrix:
            low, high = 0, len(row) - 1
            while low <= high:
                mid = (low + high) // 2
                if row[mid] == target:
                    return True
                if row[mid] < target:
                    low = mid + 1
                else:
                    high = mid - 1
        return False
```

```java
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        for (int[] row : matrix) {
            if (Arrays.binarySearch(row, target) >= 0) {
                return true;
            }
        }
        return false;
    }
}
```

```cpp
class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        for (vector<int>& row : matrix) {
            if (binary_search(row.begin(), row.end(), target)) {
                return true;
            }
        }
        return false;
    }
};
```

```javascript
function searchMatrix(matrix, target) {
  for (const row of matrix) {
    let low = 0;
    let high = row.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (row[mid] === target) return true;
      if (row[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
  }
  return false;
}
```

</CodeTabs>

This takes O(m log n) time. It beats brute force, but it only uses the order of the rows and never looks at the columns.

It isn't always slower than the staircase, though. Picture a matrix with 2 rows and a million columns. Two binary searches need about 40 checks, while the staircase might walk across all million columns. When one side is much longer than the other, binary search along the long side wins. When the matrix is close to square, the staircase wins.

## Time and space complexity

For a matrix with m rows and n columns:

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Staircase from a corner</td><td>O(m + n)</td><td>O(1)</td><td>Almost always. It's short and uses all of the sorted order</td></tr>
    <tr><td>Binary search on each row</td><td>O(m log n)</td><td>O(1)</td><td>There are few rows and they are very long</td></tr>
    <tr><td>Check every cell</td><td>O(m × n)</td><td>O(1)</td><td>You need a simple version to test against</td></tr>
  </tbody>
</table>

The staircase only ever moves up or right. It can move up at most m times and right at most n times before it leaves the matrix, so it takes at most m + n steps. It stores a row and a column number and nothing else.

## Common mistakes

- **Starting in the top-left or bottom-right corner.** From the top-left, both moves make the value larger, so a value that's too small doesn't tell you which way to go. Use the bottom-left or the top-right.
- **Treating the matrix as one long sorted list.** That works for LeetCode 74, not here. In the example, the first row ends in 10 and the second row starts with 1.
- **Picking one row and searching only that.** You might look for the last row whose first value is not larger than the target. For the target 5, that's the row starting with 3, and the 5 isn't in it.
- **Moving the wrong way.** From the bottom-left, too large means up and too small means right. If you start at the top-right, too large means left and too small means down.
- **Reading `matrix[0]` when there are no rows.** LeetCode always gives you at least one row. If you can't count on that, check `row >= 0` first, as the code here does.

## Questions people ask

### What's the difference between Search a 2D Matrix and Search a 2D Matrix II?

In the first one, LeetCode 74, each row starts with a value larger than the last value of the row above. If you joined the rows end to end, you would get one sorted list, so a single binary search over all the cells takes O(log(m × n)) time. Turn a position in that list into a cell with `row = position / n`, rounded down, and `col = position % n`. In the second one, LeetCode 240, the rows overlap, so that doesn't work. The staircase solves both, but it's slower than it needs to be for LeetCode 74.

### Can I start from the top-right corner instead?

Yes. From there, left is smaller and down is larger, so you have the same two clear choices. The code is the same with the directions swapped, and the cost is the same.

### Is there anything faster than O(m + n)?

Not for a square matrix. Think of the cells on the diagonal from the bottom-left to the top-right. You can fill a matrix so that everything above that line is smaller than the target and everything below it is larger. Then the target could be in any cell on the line, and checking one tells you nothing about the others. An n by n matrix has n of those cells, so the worst case is at least n checks. The staircase takes at most 2n, which is the same order.

### Can I use divide and conquer?

You can, and LeetCode tags the problem that way. Compare the target with the middle cell, and one of the four quarters is ruled out. If the middle is too small, it's the top-left quarter, and if it's too large, it's the bottom-right one. Then search the other three. Three quarters is a lot to have left, so on a square matrix this takes about O(n^1.58) time, which is slower than the staircase and harder to write.

### Does it still work if values repeat?

Yes. If a value is too large, the ones to its right are at least as large, so ruling them out is still safe. The same goes for columns. If the target appears more than once, you find one of its positions, and it may not be the first.

## What to practice next

- [Search in Rotated Sorted Array](/course/shifted-search/walkthrough) is another search where the data is only partly in order.
- [First Bad Version](/course/first-bad-version/walkthrough) uses binary search to find where good turns to bad.
- [Spiral Matrix](/course/walk-a-matrix/walkthrough) is good practice for moving through rows and columns without going out of bounds.
- [Binary search](/course/searching-and-binary-search) covers the search used on each row.
