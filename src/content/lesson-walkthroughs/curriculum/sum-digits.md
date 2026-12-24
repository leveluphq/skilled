You are given a whole number that isn't negative. Add up its digits. For 123 the answer is 6, because 1 + 2 + 3 = 6. For 5510 it's 11, and for 0 it's 0.

There is one rule: you can't convert the number to a string or any other type. That means you have to get the digits out with arithmetic, and recursion is a neat way to do it.

## How to solve Sum of Digits with recursion

The first challenge is to separate the digits. You can't loop over a number the way you loop over an array.

Look at what a number is made of:

```text
6321 = 6000 + 300 + 20 + 1
```

The 1 is already in the ones place, so you can add it right away. The 2 is in the tens place, so divide 20 by 10. The 3 needs two divisions by 10, and the 6 needs three. Every digit can be moved to the ones place by dividing by 10 enough times.

To read the digit in the ones place, use `% 10`. The `%` operator gives you the remainder after a division, and the remainder after dividing by 10 is always the last digit:

```text
6321 % 10 = 1
 632 % 10 = 2
  63 % 10 = 3
   6 % 10 = 6
```

To remove the last digit, divide by 10 and drop the decimal part: 6321 becomes 632. In Java, C++ and most typed languages, dividing two integers already does that. In Python use `//`, and in JavaScript use `Math.floor(n / 10)`.

Now look at the problem again. The sum of the digits of 6321 is 1 plus the sum of the digits of 632. The second part is the same question with a smaller number, which is what recursion is for:

```text
sumDigits(n) = n % 10 + sumDigits(n / 10)
```

You also need to know when to stop. After the last digit is removed, the number is 0. There is nothing left to add, so return 0. This is the **base case**, and every recursive function needs one.

<Steps title="sumDigits(6321), call by call" frames={[
  { text: 'The last digit of 6321 is 1. This call has to wait for the sum of 632 before it can add its 1.', rows: [{ label: 'Calls', cells: ['1 + sum(632)'], on: [0] }], values: { n: 6321, 'last digit': 1 } },
  { text: 'The last digit of 632 is 2. This call waits for the sum of 63.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)'], on: [1] }], values: { n: 632, 'last digit': 2 } },
  { text: 'The last digit of 63 is 3. This call waits for the sum of 6.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)', '3 + sum(6)'], on: [2] }], values: { n: 63, 'last digit': 3 } },
  { text: 'The last digit of 6 is 6. This call waits for the sum of 0.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)', '3 + sum(6)', '6 + sum(0)'], on: [3] }], values: { n: 6, 'last digit': 6 } },
  { text: 'The number is 0, so there are no digits left. This is the base case, and it returns 0 without calling again.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)', '3 + sum(6)', '6 + sum(0)', '0'], on: [4] }], values: { n: 0, returns: 0 } },
  { text: 'Now the waiting calls finish, starting with the newest. 6 + 0 is 6, so this call returns 6.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)', '3 + sum(6)', '6 + 0'], on: [3] }], values: { n: 6, returns: 6 } },
  { text: '3 + 6 is 9, so this call returns 9.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + sum(63)', '3 + 6'], on: [2] }], values: { n: 63, returns: 9 } },
  { text: '2 + 9 is 11, so this call returns 11.', rows: [{ label: 'Calls', cells: ['1 + sum(632)', '2 + 9'], on: [1] }], values: { n: 632, returns: 11 } },
  { text: '1 + 11 is 12, so the first call returns 12. That is the sum of the digits of 6321.', rows: [{ label: 'Calls', cells: ['1 + 11'], done: [0] }], values: { n: 6321, returns: 12 } }
]} />

## Short recursive version

Once you're comfortable with the idea, the whole function is a base case and one line.

<CodeTabs name="short-recursion">

```python
class Solution:
    def sumDigits(self, n: int) -> int:
        if n == 0:
            return 0
        return n % 10 + self.sumDigits(n // 10)
```

```java
class Solution {
    public int sumDigits(int n) {
        if (n == 0) {
            return 0;
        }
        return n % 10 + sumDigits(n / 10);
    }
}
```

```cpp
class Solution {
public:
    int sumDigits(int n) {
        if (n == 0) {
            return 0;
        }
        return n % 10 + sumDigits(n / 10);
    }
};
```

```javascript
function sumDigits(n) {
  if (n === 0) return 0;
  return (n % 10) + sumDigits(Math.floor(n / 10));
}
```

</CodeTabs>

You will also see `if (n < 10) return n` as the base case. It gives the same answers and saves one call, because a single digit is its own sum.

## Sum of digits with a loop

A `while` loop uses the same two steps. Add the last digit to a total, remove it, and repeat until the number is 0. There are no waiting calls, so it uses a fixed amount of memory.

<CodeTabs name="loop">

```python
class Solution:
    def sumDigits(self, n: int) -> int:
        total = 0
        while n > 0:
            total += n % 10
            n //= 10
        return total
```

```java
class Solution {
    public int sumDigits(int n) {
        int total = 0;
        while (n > 0) {
            total += n % 10;
            n /= 10;
        }
        return total;
    }
}
```

```cpp
class Solution {
public:
    int sumDigits(int n) {
        int total = 0;
        while (n > 0) {
            total += n % 10;
            n /= 10;
        }
        return total;
    }
};
```

```javascript
function sumDigits(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}
```

</CodeTabs>

## Sum of digits by converting to a string

This breaks the rule in this problem, but it's a common way to do it in everyday code. Turn the number into text, then turn each character back into a digit.

<CodeTabs name="string">

```python
class Solution:
    def sumDigits(self, n: int) -> int:
        return sum(int(digit) for digit in str(n))
```

```java
class Solution {
    public int sumDigits(int n) {
        int total = 0;
        for (char digit : String.valueOf(n).toCharArray()) {
            total += digit - '0';
        }
        return total;
    }
}
```

```cpp
class Solution {
public:
    int sumDigits(int n) {
        int total = 0;
        for (char digit : to_string(n)) {
            total += digit - '0';
        }
        return total;
    }
};
```

```javascript
function sumDigits(n) {
  let total = 0;
  for (const digit of String(n)) total += Number(digit);
  return total;
}
```

</CodeTabs>

In Java and C++, a `char` holds a character code. The code for `'7'` is 55, so subtract `'0'`, which is 48, to get the digit 7.

## Add digits until one is left (LeetCode 258)

A common follow-up asks you to keep going. The digits of 6321 add up to 12, and 1 + 2 = 3, so the answer is 3. This final digit is called the digital root.

You could call `sumDigits` again and again until the result is below 10. There's also a shortcut that needs no loop:

<CodeTabs name="add-digits">

```python
class Solution:
    def addDigits(self, num: int) -> int:
        if num == 0:
            return 0
        return 1 + (num - 1) % 9
```

```java
class Solution {
    public int addDigits(int num) {
        if (num == 0) {
            return 0;
        }
        return 1 + (num - 1) % 9;
    }
}
```

```cpp
class Solution {
public:
    int addDigits(int num) {
        if (num == 0) {
            return 0;
        }
        return 1 + (num - 1) % 9;
    }
};
```

```javascript
function addDigits(num) {
  if (num === 0) return 0;
  return 1 + ((num - 1) % 9);
}
```

</CodeTabs>

It works because 10, 100 and 1000 are each one more than a multiple of 9. So replacing 300 with 3 takes away a multiple of 9, and the remainder after dividing by 9 never changes, no matter how many times you add the digits. Subtracting 1 first and adding it back makes multiples of 9 give 9 instead of 0.

## Time and space complexity

Call the number of digits d.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Recursion</td><td>O(d)</td><td>O(d) call stack</td><td>You're asked for recursion, or you're learning it</td></tr>
    <tr><td>Loop</td><td>O(d)</td><td>O(1)</td><td>You can choose, and you want the least memory</td></tr>
    <tr><td>String</td><td>O(d)</td><td>O(d) for the text</td><td>Converting is allowed and short code matters most</td></tr>
    <tr><td>Digital root formula</td><td>O(1)</td><td>O(1)</td><td>You need the single digit from LeetCode 258</td></tr>
  </tbody>
</table>

There is one call for each digit, plus one for the base case. Each call waits on the call stack until the calls after it finish, so recursion needs space for all of them.

The size of the number itself matters much less than you'd expect. The largest 64-bit number, 18,446,744,073,709,551,615, has only 20 digits.

You may also see this written as O(log n), where n is the number itself. Both are right. A number n has about log₁₀(n) digits, so making n ten times larger adds just one more call.

## Common mistakes

- **Leaving out the base case.** Without it, the function keeps calling itself with 0 until the program crashes.
- **Dividing without rounding down.** In Python and JavaScript, `/` gives 12.3 for 123 / 10. The function then adds up fractions and returns about 6.67 for 123.
- **Stopping at a 0 in the middle.** Check whether the whole number is 0, not whether the last digit is. If you stop when `n % 10` is 0, then 50201 gives 1 when it should give 8.
- **Forgetting to add the current digit.** `return sumDigits(n / 10)` throws away every digit and always returns 0.
- **Using a very large number in JavaScript.** Whole numbers above 9,007,199,254,740,991 can't all be stored exactly, so the last digits may be wrong before you start. Use a `BigInt`, with `n % 10n`, `n / 10n` and `0n` in the base case.

## Questions people ask

### Is it better to use recursion or a loop?

The loop uses less memory and can't run out of call stack, so it's the safer choice in real code. Recursion is worth learning here because each step is so small. With ordinary integers the stack is never a problem, since there are 20 digits at most. Python has no limit on the size of an integer, and it stops at about 1,000 nested calls, so a number with 1,000 digits needs the loop.

### How do I write sum of digits with recursion in C?

It's the same function without the class:

```c
int sum_digits(int n) {
    if (n == 0) {
        return 0;
    }
    return n % 10 + sum_digits(n / 10);
}
```

Use `long long` or `unsigned long long` for `n` if the number doesn't fit in an `int`.

### What happens with negative numbers?

It depends on the language. In C, C++, Java, C#, Go, Kotlin, Swift and Rust, the remainder keeps the minus sign, so -123 gives -6. In Python, and in JavaScript with `Math.floor`, rounding down turns -1 into -1 again, so the recursive version never reaches 0 and runs out of call stack. Take the absolute value first if you want 6.

### How do I add the digits in another base?

Replace 10 with the base. For binary, `n % 2` reads the last bit and `n / 2` removes it, so the sum tells you how many 1 bits the number has. LeetCode 1837, Sum of Digits in Base K, is this problem with any base from 2 to 10.

## What to practice next

- [Recursion](/course/recursion) explains base cases and the call stack from the start.
- [Maximum Depth of a Binary Tree](/course/binary-tree-max-depth/walkthrough) is the next step up, where each call combines two smaller answers.
- [Permutations](/course/generate-all-permutations/walkthrough) uses recursion to try every choice.
- [The recursion visualizer](/tools/recursion-visualizer) shows the call stack grow and shrink one step at a time.
