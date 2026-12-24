You are given a Sudoku board that is partly filled in. Return true if no digit appears twice in any row, any column, or any of the nine 3 by 3 boxes. Empty cells don't count, and the board doesn't have to be solvable.

LeetCode's board is always 9 by 9 and holds characters, with `"."` for an empty cell. The course's board can be any size and holds numbers, with 0 for an empty cell, so there you also have to check that the size makes sense.

## LeetCode 36 solution

One pass that remembers the digits seen in each row, column, and box, in LeetCode's format, ready to paste in.

<CodeTabs name="one-pass">

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        rows = [set() for _ in range(9)]
        cols = [set() for _ in range(9)]
        boxes = [set() for _ in range(9)]
        for row in range(9):
            for col in range(9):
                digit = board[row][col]
                if digit == ".":
                    continue
                box = (row // 3) * 3 + col // 3
                if digit in rows[row] or digit in cols[col] or digit in boxes[box]:
                    return False
                rows[row].add(digit)
                cols[col].add(digit)
                boxes[box].add(digit)
        return True
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        // rows[2][4] is true once row 2 has a 5.
        boolean[][] rows = new boolean[9][9];
        boolean[][] cols = new boolean[9][9];
        boolean[][] boxes = new boolean[9][9];
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                if (board[row][col] == '.') {
                    continue;
                }
                int digit = board[row][col] - '1';
                int box = (row / 3) * 3 + col / 3;
                if (rows[row][digit] || cols[col][digit] || boxes[box][digit]) {
                    return false;
                }
                rows[row][digit] = true;
                cols[col][digit] = true;
                boxes[box][digit] = true;
            }
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        // rows[2][4] is true once row 2 has a 5.
        bool rows[9][9] = {};
        bool cols[9][9] = {};
        bool boxes[9][9] = {};
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                if (board[row][col] == '.') {
                    continue;
                }
                int digit = board[row][col] - '1';
                int box = (row / 3) * 3 + col / 3;
                if (rows[row][digit] || cols[col][digit] || boxes[box][digit]) {
                    return false;
                }
                rows[row][digit] = true;
                cols[col][digit] = true;
                boxes[box][digit] = true;
            }
        }
        return true;
    }
};
```

```javascript
function isValidSudoku(board) {
  const newSets = () => Array.from({ length: 9 }, () => new Set());
  const [rows, cols, boxes] = [newSets(), newSets(), newSets()];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const digit = board[row][col];
      if (digit === '.') continue;
      const box = Math.floor(row / 3) * 3 + Math.floor(col / 3);
      if (rows[row].has(digit) || cols[col].has(digit) || boxes[box].has(digit)) return false;
      rows[row].add(digit);
      cols[col].add(digit);
      boxes[box].add(digit);
    }
  }
  return true;
}
```

</CodeTabs>

The Java and C++ versions use a small table of true and false values in place of each set, because there are only nine digits to keep track of.

## How to solve Valid Sudoku

By hand, you might take each digit and compare it with everything else in its row, its column, and its box. That reads the same cells again and again. It's easier to keep notes. Every time you pass a digit, write down which row, column, and box it was in. If you're about to write down something that's already there, the board is invalid.

In code, each of those notes is a set. There are nine rows, nine columns, and nine boxes, so keep three lists of nine sets.

<Picture src="/images/sudoku-data-structures.png" alt="Two arrays drawn as squares. The rows array holds nine hash tables, rows[0] to rows[8], and the columns array holds nine more, columns[0] to columns[8]." width={1546} height={866} caption="One hash table for each row and one for each column. A set does the same job." />

A cell's row and column tell you directly which of those sets to use. The box needs a little arithmetic.

### How to find the box number

Number the boxes from 0 to 8, left to right and top to bottom:

<Picture src="/images/sudoku-sub-squares.png" alt="A 9 by 9 board split into nine boxes numbered 0 to 8, left to right and top to bottom. Rows 0 to 2 cover boxes 0, 1, 2; rows 3 to 5 cover boxes 3, 4, 5; rows 6 to 8 cover boxes 6, 7, 8." width={1200} height={1176} maxWidth={420} />

Divide the row by 3 and round down to see which band of boxes you're in: 0, 1, or 2 from the top. Do the same with the column to see how far across you are. Each band has three boxes in it, so the box number is `(row / 3) * 3 + col / 3`, rounding down each time you divide.

Take the cell at row 5, column 6. 5 / 3 rounds down to 1, and 6 / 3 is 2, so the box is 1 × 3 + 2 = 5. That matches the picture.

You can also skip the numbering and keep the boxes in a 3 by 3 grid of sets, `boxes[row / 3][col / 3]`. The course's solution does it that way.

Here is the whole check on a small 4 by 4 board. Its boxes are 2 by 2, so you divide by 2 where a 9 by 9 board divides by 3.

<Steps title="Checking a 4 by 4 board" frames={[
  { text: 'The first digit is a 1 at row 0, column 0. That is box 0. All three sets are empty, so add the 1 to each.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[0,0]] }, values: { 'row 0': '1', 'column 0': '1', 'box 0': '1' } },
  { text: 'Skip the empty cells. Next is a 4 at row 0, column 3, in box 1. Row 0 has only a 1, and the other two sets are empty, so add it.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[0,3]], done: [[0,0]] }, values: { 'row 0': '1 4', 'column 3': '4', 'box 1': '4' } },
  { text: 'A 1 at row 1, column 2, in box 1. The board already has a 1, but not in this row, this column, or this box, so it is fine.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[1,2]], done: [[0,0],[0,3]] }, values: { 'row 1': '1', 'column 2': '1', 'box 1': '4 1' } },
  { text: 'A 1 at row 2, column 1, in box 2. All three sets are empty, so add it.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[2,1]], done: [[0,0],[0,3],[1,2]] }, values: { 'row 2': '1', 'column 1': '1', 'box 2': '1' } },
  { text: 'A 3 at row 2, column 2, in box 3. Row 2 and column 2 have only a 1, and box 3 is empty, so add it.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[2,2]], done: [[0,0],[0,3],[1,2],[2,1]] }, values: { 'row 2': '1 3', 'column 2': '1 3', 'box 3': '3' } },
  { text: 'A 3 at row 3, column 3, in box 3. The row and the column are fine, but box 3 already has a 3. The board is invalid, so return false.', grid: { cells: ['1..4', '..1.', '.13.', '...3'], on: [[2,2],[3,3]], done: [[0,0],[0,3],[1,2],[2,1]] }, values: { 'row 3': 'empty', 'column 3': '4', 'box 3': '3' } }
]} />

The two 3s are in different rows and different columns. Only the box check catches them.

## One set solution

If you'd rather not manage 27 sets, use one. Put three notes in it for every digit, such as "5 in row 0", "5 in column 4", and "5 in box 1". If any note is already there, the board is invalid.

There is only one thing to keep track of, and the notes are easy to explain out loud. It's a little slower, because it builds three pieces of text for every digit.

<CodeTabs name="one-set">

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        seen = set()
        for row in range(9):
            for col in range(9):
                digit = board[row][col]
                if digit == ".":
                    continue
                notes = {
                    f"{digit} in row {row}",
                    f"{digit} in column {col}",
                    f"{digit} in box {row // 3}, {col // 3}",
                }
                if seen & notes:
                    return False
                seen |= notes
        return True
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        Set<String> seen = new HashSet<>();
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                char digit = board[row][col];
                if (digit == '.') {
                    continue;
                }
                // add returns false when the note is already there.
                if (!seen.add(digit + " in row " + row)
                        || !seen.add(digit + " in column " + col)
                        || !seen.add(digit + " in box " + row / 3 + ", " + col / 3)) {
                    return false;
                }
            }
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        unordered_set<string> seen;
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                if (board[row][col] == '.') {
                    continue;
                }
                string digit(1, board[row][col]);
                // insert(...).second is false when the note is already there.
                if (!seen.insert(digit + " in row " + to_string(row)).second
                        || !seen.insert(digit + " in column " + to_string(col)).second
                        || !seen.insert(digit + " in box " + to_string(row / 3) + ", " + to_string(col / 3)).second) {
                    return false;
                }
            }
        }
        return true;
    }
};
```

```javascript
function isValidSudoku(board) {
  const seen = new Set();
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const digit = board[row][col];
      if (digit === '.') continue;
      const notes = [
        `${digit} in row ${row}`,
        `${digit} in column ${col}`,
        `${digit} in box ${Math.floor(row / 3)}, ${Math.floor(col / 3)}`,
      ];
      for (const note of notes) {
        if (seen.has(note)) return false;
        seen.add(note);
      }
    }
  }
  return true;
}
```

</CodeTabs>

## Bitmask solution

A set of nine digits fits in a single integer. Give each digit its own bit, and turn that bit on when you see the digit. To check for a repeat, see whether the bit is already on.

This uses the least memory: 27 integers. It's a good answer if you're asked to save space, and harder to read if you aren't.

<CodeTabs name="bitmask">

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        rows, cols, boxes = [0] * 9, [0] * 9, [0] * 9
        for row in range(9):
            for col in range(9):
                if board[row][col] == ".":
                    continue
                bit = 1 << int(board[row][col])
                box = (row // 3) * 3 + col // 3
                if (rows[row] | cols[col] | boxes[box]) & bit:
                    return False
                rows[row] |= bit
                cols[col] |= bit
                boxes[box] |= bit
        return True
```

```java
class Solution {
    public boolean isValidSudoku(char[][] board) {
        int[] rows = new int[9];
        int[] cols = new int[9];
        int[] boxes = new int[9];
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                if (board[row][col] == '.') {
                    continue;
                }
                int bit = 1 << (board[row][col] - '0');
                int box = (row / 3) * 3 + col / 3;
                if (((rows[row] | cols[col] | boxes[box]) & bit) != 0) {
                    return false;
                }
                rows[row] |= bit;
                cols[col] |= bit;
                boxes[box] |= bit;
            }
        }
        return true;
    }
}
```

```cpp
class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        int rows[9] = {};
        int cols[9] = {};
        int boxes[9] = {};
        for (int row = 0; row < 9; row++) {
            for (int col = 0; col < 9; col++) {
                if (board[row][col] == '.') {
                    continue;
                }
                int bit = 1 << (board[row][col] - '0');
                int box = (row / 3) * 3 + col / 3;
                if ((rows[row] | cols[col] | boxes[box]) & bit) {
                    return false;
                }
                rows[row] |= bit;
                cols[col] |= bit;
                boxes[box] |= bit;
            }
        }
        return true;
    }
};
```

```javascript
function isValidSudoku(board) {
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const boxes = new Array(9).fill(0);
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === '.') continue;
      const bit = 1 << Number(board[row][col]);
      const box = Math.floor(row / 3) * 3 + Math.floor(col / 3);
      if ((rows[row] | cols[col] | boxes[box]) & bit) return false;
      rows[row] |= bit;
      cols[col] |= bit;
      boxes[box] |= bit;
    }
  }
  return true;
}
```

</CodeTabs>

## Checking a board of any size

The course asks for a check that works on any board, so its solution starts with the shape. A board with k rows has to pass two tests:

1. **It is square.** The number of rows equals the number of columns, and there is at least one of each.
2. **It splits into square boxes.** A box has to hold every number from 1 to k exactly once, so it has k cells and each side is the square root of k. That has to be a whole number.

A 9 by 9 board has 3 by 3 boxes, and a 4 by 4 board has 2 by 2 boxes. A 5 by 5 board fails, because the square root of 5 is about 2.24. A 2 by 2 board looks fine at first, but it fails too, because the square root of 2 is about 1.41. A 1 by 1 board passes.

After that, the check is the same as above, with the box size in place of 3.

## Time and space complexity

On a 9 by 9 board you visit at most 81 cells and store at most nine digits in each set. Those limits never change, so strictly speaking everything here is O(1). Say that, then give the answer for a k by k board, which shows how the work grows:

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Sets for rows, columns, and boxes</td><td>O(k²)</td><td>O(k²)</td><td>This is the answer to give</td></tr>
    <tr><td>One set of notes</td><td>O(k²)</td><td>O(k²)</td><td>You want the fewest moving parts</td></tr>
    <tr><td>Bitmask</td><td>O(k²)</td><td>O(k)</td><td>You're asked to use less memory</td></tr>
  </tbody>
</table>

A k by k board has k² cells and each is visited once, so the time grows in line with the size of the board. There are 3k sets with up to k digits in each, which gives O(k²) space. The bitmask swaps each set for one integer. That works while k is no bigger than the number of bits in the integer.

## Common mistakes

- **Using the remainder to find the box.** `row % 3` tells you where you are inside a box. To find out which box, divide.
- **Forgetting to multiply by 3.** `row / 3 + col / 3` gives 1 for both row 0, column 3 and row 3, column 0. Those are different boxes, so valid boards get rejected.
- **Dividing without rounding down.** In JavaScript `4 / 3` is 1.33, so you need `Math.floor`. In Python use `//`.
- **Counting empty cells.** If you don't skip `"."`, any row with two empty cells looks like it has a repeat.
- **Making nine copies of the same set.** In Python, `[set()] * 9` is one set in nine places, and `Array(9).fill(new Set())` does the same in JavaScript. Make a new set for each one.

## Questions people ask

### Does a valid Sudoku have to be solvable?

No. The question only asks whether the digits already on the board break a rule. Say the first row is 1 to 8 with the last cell empty, and there is a 9 lower down in the last column. No digit repeats, so the board is valid. It can't be solved, though, because the empty cell needs a 9 and its column already has one.

### How do I go through one box at a time?

Some people check the rows, then the columns, then the boxes in three separate passes. For box `b`, the top left cell is at row `(b / 3) * 3` and column `(b % 3) * 3`, rounding the division down. Loop over three rows and three columns from there. Box 5 starts at row 3, column 6.

### How would you solve the Sudoku?

That is LeetCode 37, Sudoku Solver. Keep the same sets, and go to each empty cell in turn. Try a digit that isn't in its row, column, or box, and move on to the next cell. If you get stuck, take the digit back and try another. That is [backtracking](/patterns/backtracking).

## What to practice next

- [Spiral Matrix](/course/walk-a-matrix/walkthrough) is another grid problem that depends on getting the indexes right.
- [Two Sum](/course/target-two-sum/walkthrough) is the simplest case of remembering what you've seen in a hash table.
- [Number of Islands](/course/count-islands/walkthrough) scans a grid and explores from each piece of land it finds.
- [Backtracking](/patterns/backtracking) is what you need to go from checking a board to solving one.
