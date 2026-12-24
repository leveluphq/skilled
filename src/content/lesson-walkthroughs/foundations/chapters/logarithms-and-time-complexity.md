## Why doubling the input adds only one step

The code above counts how many times you can halve a number before you reach 1. For 13 it goes 13, 6, 3, 1, so the answer is 3. Halving 8 also takes 3 steps. Watch what happens when we go from 8 items to 16.

<Steps title="Halving 8 items, then 16" frames={[
  { text: 'Start with 8 items. Each step throws away half of what is left.', rows: [{ cells: [1, 2, 3, 4, 5, 6, 7, 8] }], values: { left: 8, steps: 0 } },
  { text: 'After 1 step, 4 items are left.', rows: [{ cells: [1, 2, 3, 4, 5, 6, 7, 8], off: [0, 1, 2, 3], on: [4, 5, 6, 7] }], values: { left: 4, steps: 1 } },
  { text: 'After 2 steps, 2 items are left.', rows: [{ cells: [1, 2, 3, 4, 5, 6, 7, 8], off: [0, 1, 2, 3, 4, 5], on: [6, 7] }], values: { left: 2, steps: 2 } },
  { text: 'After 3 steps, 1 item is left and we stop. So log₂(8) is 3.', rows: [{ cells: [1, 2, 3, 4, 5, 6, 7, 8], off: [0, 1, 2, 3, 4, 5, 6], on: [7] }], values: { left: 1, steps: 3 } },
  { text: 'Now double the input to 16 items.', grid: { cells: [[1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15, 16]] }, values: { left: 16, steps: 0 } },
  { text: 'One step throws away 8 of them, which is as many as we added. From here it is the same problem as before, which takes 3 more steps. That makes 4 steps for 16 items.', grid: { cells: [[1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15, 16]], off: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7]], on: [[1,0],[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7]] }, values: { left: 8, steps: 1 } },
  { text: 'Keep doubling and each time you pay for one more step: 32 items take 5, 64 take 6, and 1,048,576 take 20.', rows: [{ label: 'items', cells: [8, 16, 32, 64] }, { label: 'steps', cells: [3, 4, 5, 6], on: [3] }] }
]} />

## O(log n) vs. O(n) and O(n log n)

<table>
  <thead><tr><th>Items (n)</th><th>O(log n)</th><th>O(n)</th><th>O(n log n)</th><th>O(n²)</th></tr></thead>
  <tbody>
    <tr><td>16</td><td>4</td><td>16</td><td>64</td><td>256</td></tr>
    <tr><td>1,024</td><td>10</td><td>1,024</td><td>10,240</td><td>1,048,576</td></tr>
    <tr><td>1,048,576</td><td>20</td><td>1,048,576</td><td>20,971,520</td><td>About 1.1 trillion</td></tr>
  </tbody>
</table>

- **O(log n)** never looks at most of the input. That only works when something tells you which part you can skip, such as the order of a sorted array.
- **O(n)** looks at everything once.
- **O(n log n)** does about log n steps of work for each of the n items. Merge sort is the usual example. It splits the array in half about log n times, and it goes through all n items at every level to merge them back together.

## Which loops are O(log n)?

Look at what happens to the loop variable. If it's multiplied or divided by a fixed number, the loop is O(log n). If a fixed number is added or subtracted, it's O(n). Then check how much work happens inside.

<table>
  <thead><tr><th>Loop</th><th>Steps when n is 16</th><th>Big O</th></tr></thead>
  <tbody>
    <tr><td>Start at 1 and double until you reach n</td><td>4</td><td>O(log n)</td></tr>
    <tr><td>Start at n and halve until you reach 1</td><td>4</td><td>O(log n)</td></tr>
    <tr><td>Start at 0 and add 2 until you reach n</td><td>8</td><td>O(n)</td></tr>
    <tr><td>Halve n each time, and scan everything that's left at each step</td><td>16 + 8 + 4 + 2 = 30</td><td>O(n)</td></tr>
    <tr><td>For each of the n items, run a halving loop</td><td>16 × 4 = 64</td><td>O(n log n)</td></tr>
    <tr><td>Start at 2 and square it until you reach n</td><td>2 (2, 4, 16)</td><td>O(log log n)</td></tr>
  </tbody>
</table>

The fourth row catches people out. The input is halved every time, but the scans add up to nearly 2n steps, so it's O(n).

## O(log n) code example: raising a number to a power

[Binary search](/course/searching-and-binary-search) is the example everyone knows. Here is another one that comes up in interviews: work out x to the power n. It's LeetCode 50, Pow(x, n).

Say you want 3¹⁶. The slow way multiplies by 3 fifteen times. The fast way squares the number you have: 3, 9, 81, 6,561, 43,046,721. That's 4 multiplications, because each one doubles the power.

When the power isn't 1, 2, 4, 8 and so on, build it from the ones that are. For 3¹³, 13 is 8 + 4 + 1, so multiply 3⁸ × 3⁴ × 3¹. The loop halves n, and whenever n is odd it multiplies the current square into the result.

<CodeTabs name="fast-power">

```python
class Solution:
    def myPow(self, x: float, n: int) -> float:
        if n < 0:
            x = 1 / x
            n = -n
        result = 1.0
        while n > 0:
            if n % 2 == 1:
                result *= x
            x *= x
            n //= 2
        return result
```

```java
class Solution {
    public double myPow(double x, int n) {
        // A long, because -n doesn't fit in an int when n is the smallest int.
        long power = n;
        if (power < 0) {
            x = 1 / x;
            power = -power;
        }
        double result = 1;
        while (power > 0) {
            if (power % 2 == 1) {
                result *= x;
            }
            x *= x;
            power /= 2;
        }
        return result;
    }
}
```

```cpp
class Solution {
public:
    double myPow(double x, int n) {
        // A long long, because -n doesn't fit in an int when n is the smallest int.
        long long power = n;
        if (power < 0) {
            x = 1 / x;
            power = -power;
        }
        double result = 1;
        while (power > 0) {
            if (power % 2 == 1) {
                result *= x;
            }
            x *= x;
            power /= 2;
        }
        return result;
    }
};
```

```javascript
function myPow(x, n) {
  if (n < 0) {
    x = 1 / x;
    n = -n;
  }
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}
```

</CodeTabs>

The loop runs about log₂(n) times and does at most two multiplications each time, so it takes O(log n) time and O(1) space.

## Where you'll see O(log n)

- **Binary search** on a sorted array, or on a range of possible answers.
- **A balanced binary search tree.** Each step down goes left or right and skips the other half. If the tree isn't balanced, it can take O(n).
- **A [heap](/patterns/heaps-and-priority-queues).** Adding an item or removing the top moves along one path between the top and the bottom.
- **The digits of a number.** A number n has about log₁₀(n) digits, so a loop that removes one digit at a time is O(log n).

## Common mistakes

- **Halving the input but copying it at every step.** A recursive binary search that passes `nums[mid + 1:]` copies the half it keeps, which makes it O(n). Pass the two indexes instead.
- **Using binary search on data that isn't sorted.** Without an order, nothing tells you which half to throw away. Sorting first costs O(n log n), so for a single search a plain loop is faster.
- **Saying every binary search tree lookup is O(log n).** That's only true when the tree is balanced.
- **Calling merge sort O(log n) because it splits in half.** It still goes through every item at each level, so it's O(n log n).

## Questions people ask

### Is O(log n) faster than O(n)?

Yes, once the input is more than a few items, and the gap keeps growing. For a million sorted items, a loop may need a million steps and binary search needs about 20. The catch is that O(log n) needs the data prepared, usually by sorting it.

### Why don't we write the base of the log?

Because changing the base only multiplies the answer by a constant, and Big O drops constants. log₂(n) is always about 3.32 times log₁₀(n), whatever n is. In interviews, assume base 2, since most O(log n) algorithms cut the input in half.

### Is there a sorting algorithm that is O(log n)?

No. A sort has to look at every item at least once, so it can't be faster than O(n). Sorts that compare items, such as merge sort and heap sort, need O(n log n) in the worst case. [Counting sort](/course/age-sort/walkthrough) doesn't compare items, so it can beat that: it takes O(n + k) for whole numbers in a range of size k.

### How do I work out log₂(n) in my head?

Remember that 2¹⁰ is 1,024, or about a thousand. Every thousand is 10 steps: a thousand is about 10, a million is about 20, and a billion is about 30.

### Is O(log n) better than O(1)?

No, O(1) is better, because it doesn't grow at all. But O(log n) grows so slowly that the difference is often small. Going from a million items to a billion adds only 10 steps.

## What to practice next

1. [Searching and binary search](/course/searching-and-binary-search) explains the search itself.
2. [First Bad Version](/course/first-bad-version/walkthrough) is the simplest question that needs it.
3. [Search in Rotated Sorted Array](/course/shifted-search/walkthrough) asks which half you can throw away when the order is broken.
4. [Binary search template](/patterns/binary-search) helps with the off-by-one errors.
5. [The Big O visualizer](/tools/big-o-calculator) shows how flat log n is next to the others.
