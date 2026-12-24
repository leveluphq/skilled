You are given a list of numbers. Return a new list where each position holds the product of every number except the one at that position, without using division. For `[2, 3, 4, 5]` the answer is `[60, 40, 30, 24]`. The first value is 3 × 4 × 5, the second is 2 × 4 × 5, and so on.

The course's problem is the same as LeetCode's. In both, the list you return doesn't count as extra space.

## LeetCode 238 solution

Two passes and no division, in LeetCode's format, ready to paste in.

<CodeTabs name="two-passes">

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        answer = [1] * n

        # Left to right: the product of everything before each position.
        for i in range(1, n):
            answer[i] = answer[i - 1] * nums[i - 1]

        # Right to left: multiply in the product of everything after it.
        right = 1
        for i in range(n - 2, -1, -1):
            right *= nums[i + 1]
            answer[i] *= right
        return answer
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];

        // Left to right: the product of everything before each position.
        answer[0] = 1;
        for (int i = 1; i < n; i++) {
            answer[i] = answer[i - 1] * nums[i - 1];
        }

        // Right to left: multiply in the product of everything after it.
        int right = 1;
        for (int i = n - 2; i >= 0; i--) {
            right *= nums[i + 1];
            answer[i] *= right;
        }
        return answer;
    }
}
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n, 1);

        // Left to right: the product of everything before each position.
        for (int i = 1; i < n; i++) {
            answer[i] = answer[i - 1] * nums[i - 1];
        }

        // Right to left: multiply in the product of everything after it.
        int right = 1;
        for (int i = n - 2; i >= 0; i--) {
            right *= nums[i + 1];
            answer[i] *= right;
        }
        return answer;
    }
};
```

```javascript
function productExceptSelf(nums) {
  const n = nums.length;
  const answer = new Array(n).fill(1);

  // Left to right: the product of everything before each position.
  for (let i = 1; i < n; i++) {
    answer[i] = answer[i - 1] * nums[i - 1];
  }

  // Right to left: multiply in the product of everything after it.
  let right = 1;
  for (let i = n - 2; i >= 0; i--) {
    right *= nums[i + 1];
    answer[i] *= right;
  }
  return answer;
}
```

</CodeTabs>

The course's version below fills in the right side first and the left side second. It's the same method in the other order.

## How to solve Product of Array Except Self

Start by writing the answer out in full for a short list. For `[2, 3, 4, 5]`, leave a gap where each number is left out:

```python
answer[0] =     3 * 4 * 5
answer[1] = 2 *     4 * 5
answer[2] = 2 * 3 *     5
answer[3] = 2 * 3 * 4
```

There is a lot of repeated work here, and it has a pattern. Look at the numbers to the left of the gap: nothing, then 2, then 2 × 3, then 2 × 3 × 4. Each row is the row above with one more number. The numbers to the right do the same from the bottom up: nothing, then 5, then 4 × 5, then 3 × 4 × 5.

So "everything except this number" is really two things multiplied together: **the product of everything to its left, and the product of everything to its right**. You can build both by walking along the list and multiplying as you go.

<table>
  <thead><tr><th>Number</th><th>Product of its left side</th><th>Product of its right side</th><th>Answer</th></tr></thead>
  <tbody>
    <tr><td>2</td><td>1</td><td>60</td><td>60</td></tr>
    <tr><td>3</td><td>2</td><td>20</td><td>40</td></tr>
    <tr><td>4</td><td>6</td><td>5</td><td>30</td></tr>
    <tr><td>5</td><td>24</td><td>1</td><td>24</td></tr>
  </tbody>
</table>

The first number has nothing to its left and the last has nothing to its right. Use 1 for both, because multiplying by 1 changes nothing.

You could store each of those columns in its own array. You don't have to. Write the left products straight into the answer. Then walk back from the right with the right product in a single variable, and multiply it in.

<Steps title="Two passes over [2, 3, 4, 5]" frames={[
  { text: 'Fill the answer with 1s. The first pass goes left to right.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true }, { label: 'answer', cells: [1, 1, 1, 1] }] },
  { text: 'Position 1. The only number to its left is 2, so its left product is 1 × 2 = 2.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [0] }, { label: 'answer', cells: [1, 2, 1, 1], on: [1] }] },
  { text: 'Position 2. Take the left product before it, 2, and multiply by the 3 we just passed. That makes 6.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [1] }, { label: 'answer', cells: [1, 2, 6, 1], on: [2] }] },
  { text: 'Position 3. 6 × 4 = 24. The last number has nothing to its right, so this value is already final.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [2] }, { label: 'answer', cells: [1, 2, 6, 24], on: [3] }] },
  { text: 'Now go back from right to left. For position 2, the right product is 5. Multiply it in: 6 × 5 = 30.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [3] }, { label: 'answer', cells: [1, 2, 30, 24], on: [2], done: [3] }], values: { right: 5 } },
  { text: 'For position 1, the right product grows to 5 × 4 = 20. The answer becomes 2 × 20 = 40.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [2] }, { label: 'answer', cells: [1, 40, 30, 24], on: [1], done: [2, 3] }], values: { right: 20 } },
  { text: 'For position 0, the right product grows to 20 × 3 = 60, and 1 × 60 = 60. Every position is done.', rows: [{ label: 'nums', cells: [2, 3, 4, 5], indexes: true, on: [1] }, { label: 'answer', cells: [60, 40, 30, 24], on: [0], done: [1, 2, 3] }], values: { right: 60 } }
]} />

## Prefix and suffix arrays

The product of everything before a position is called its prefix product, and the product of everything after it is its suffix product. If the two-pass version feels like a lot to keep in your head, give each one its own array first. It takes the same O(n) time, and it's easier to get right in an interview. Once it works, offer to save the memory.

<CodeTabs name="prefix-and-suffix-arrays">

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums)
        prefix = [1] * n
        suffix = [1] * n
        for i in range(1, n):
            prefix[i] = prefix[i - 1] * nums[i - 1]
        for i in range(n - 2, -1, -1):
            suffix[i] = suffix[i + 1] * nums[i + 1]
        return [prefix[i] * suffix[i] for i in range(n)]
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] prefix = new int[n];
        int[] suffix = new int[n];
        prefix[0] = 1;
        suffix[n - 1] = 1;
        for (int i = 1; i < n; i++) {
            prefix[i] = prefix[i - 1] * nums[i - 1];
        }
        for (int i = n - 2; i >= 0; i--) {
            suffix[i] = suffix[i + 1] * nums[i + 1];
        }

        int[] answer = new int[n];
        for (int i = 0; i < n; i++) {
            answer[i] = prefix[i] * suffix[i];
        }
        return answer;
    }
}
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> prefix(n, 1);
        vector<int> suffix(n, 1);
        for (int i = 1; i < n; i++) {
            prefix[i] = prefix[i - 1] * nums[i - 1];
        }
        for (int i = n - 2; i >= 0; i--) {
            suffix[i] = suffix[i + 1] * nums[i + 1];
        }

        vector<int> answer(n);
        for (int i = 0; i < n; i++) {
            answer[i] = prefix[i] * suffix[i];
        }
        return answer;
    }
};
```

```javascript
function productExceptSelf(nums) {
  const n = nums.length;
  const prefix = new Array(n).fill(1);
  const suffix = new Array(n).fill(1);
  for (let i = 1; i < n; i++) {
    prefix[i] = prefix[i - 1] * nums[i - 1];
  }
  for (let i = n - 2; i >= 0; i--) {
    suffix[i] = suffix[i + 1] * nums[i + 1];
  }
  return nums.map((_, i) => prefix[i] * suffix[i]);
}
```

</CodeTabs>

## Brute force solution

The direct way is to multiply everything else together for each position. It needs no memory besides the answer. It is slow because it repeats the multiplications you saw written out above.

<CodeTabs name="brute-force">

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        answer = []
        for i in range(len(nums)):
            product = 1
            for j in range(len(nums)):
                if i != j:
                    product *= nums[j]
            answer.append(product)
        return answer
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int[] answer = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            int product = 1;
            for (int j = 0; j < nums.length; j++) {
                if (i != j) {
                    product *= nums[j];
                }
            }
            answer[i] = product;
        }
        return answer;
    }
}
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n);
        for (int i = 0; i < n; i++) {
            int product = 1;
            for (int j = 0; j < n; j++) {
                if (i != j) {
                    product *= nums[j];
                }
            }
            answer[i] = product;
        }
        return answer;
    }
};
```

```javascript
function productExceptSelf(nums) {
  return nums.map((_, i) => {
    let product = 1;
    for (let j = 0; j < nums.length; j++) {
      if (i !== j) product *= nums[j];
    }
    return product;
  });
}
```

</CodeTabs>

## Using division

The rule against division is there because division makes the problem easy: multiply everything together once, then divide by each number. An interviewer may still ask how you'd do it, and the interesting part is zeros. You can't divide by one, so count them first:

- **No zeros:** divide the total by each number.
- **One zero:** every answer is 0 except at the zero itself, where it's the product of the other numbers.
- **Two or more zeros:** every answer is 0, because each product includes at least one of them.

<CodeTabs name="division">

```python
class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        zeros = nums.count(0)
        if zeros > 1:
            return [0] * len(nums)

        product = 1
        for num in nums:
            if num != 0:
                product *= num

        if zeros == 1:
            return [product if num == 0 else 0 for num in nums]
        return [product // num for num in nums]
```

```java
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int[] answer = new int[nums.length];
        int zeros = 0;
        long product = 1;
        for (int num : nums) {
            if (num == 0) {
                zeros++;
            } else {
                product *= num;
            }
        }
        if (zeros > 1) {
            return answer;
        }
        for (int i = 0; i < nums.length; i++) {
            if (zeros == 0) {
                answer[i] = (int) (product / nums[i]);
            } else if (nums[i] == 0) {
                answer[i] = (int) product;
            }
        }
        return answer;
    }
}
```

```cpp
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        vector<int> answer(nums.size(), 0);
        int zeros = count(nums.begin(), nums.end(), 0);
        if (zeros > 1) {
            return answer;
        }
        long long product = 1;
        for (int num : nums) {
            if (num != 0) {
                product *= num;
            }
        }
        for (int i = 0; i < (int)nums.size(); i++) {
            if (zeros == 0) {
                answer[i] = product / nums[i];
            } else if (nums[i] == 0) {
                answer[i] = product;
            }
        }
        return answer;
    }
};
```

```javascript
function productExceptSelf(nums) {
  const zeros = nums.filter((num) => num === 0).length;
  if (zeros > 1) return nums.map(() => 0);

  const product = nums.reduce((total, num) => (num === 0 ? total : total * num), 1);
  if (zeros === 1) return nums.map((num) => (num === 0 ? product : 0));
  return nums.map((num) => product / num);
}
```

</CodeTabs>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Two passes</td><td>O(n)</td><td>O(1)</td><td>This is the answer to give</td></tr>
    <tr><td>Prefix and suffix arrays</td><td>O(n)</td><td>O(n)</td><td>You want the clearest version first</td></tr>
    <tr><td>Division</td><td>O(n)</td><td>O(1)</td><td>The question allows division</td></tr>
    <tr><td>Brute force</td><td>O(n²)</td><td>O(1)</td><td>You need a simple version to check against</td></tr>
  </tbody>
</table>

The two passes run one after the other, so together they still take O(n) time. The only extra memory is the single running product. The answer list is not counted, because the problem says so. If you did count it, every approach would need at least O(n). There is no recursion, so there is no call stack to add.

## Common mistakes

- **Including the number itself.** Position `i` needs the product of the numbers before it, so the last one you multiply by is `nums[i - 1]`. If you use `nums[i]`, you put back the number you were meant to leave out.
- **Starting the running product at 0.** Everything after that is 0. Start at 1.
- **Overwriting the input.** The second pass still needs the original numbers, so write the left products into a new list.
- **Reaching for division.** It breaks the rule, and it crashes or gives nonsense when the list contains a zero.
- **Overflowing.** LeetCode promises that each answer fits in 32 bits, but the product of the whole list might not. The two-pass code never multiplies the whole list together. The division code does, which is why it uses 64-bit numbers in Java and C++.

## Questions people ask

### How does it handle zeros?

There is nothing extra to do. For `[2, 0, 4]` the answer is `[0, 8, 0]`. The zero ends up in the left or right product of every position except its own. With two zeros, every position has one on its left or its right, so the whole answer is 0.

### Is it really O(1) space if I return a list?

It is by the usual rule, which this problem spells out: the output doesn't count as extra space. If your interviewer says it does count, then O(n) is the best anyone can do, because you have to return n numbers.

### Can you do it in one loop?

Yes. Keep a left product and a right product, and update the answer from both ends in the same loop: multiply `answer[i]` by the left one and `answer[n - 1 - i]` by the right one, then update both products. It does the same number of multiplications, so it isn't faster, and it's harder to follow.

### Is this a prefix sum problem?

It's the same idea with multiplication in place of addition. Both save the total of everything before each position so you never have to add it up again. [Prefix sums](/patterns/prefix-sums) shows how to use that for sums over any part of a list.

## What to practice next

- [Best Time to Buy and Sell Stock](/course/best-time-to-buy-and-sell-stock/walkthrough) also carries one value along a list to avoid a nested loop.
- [Two Sum](/course/target-two-sum/walkthrough) removes a nested loop with a hash map.
- [Spiral Matrix](/course/walk-a-matrix/walkthrough) is good practice at keeping your indexes straight.
- [Array interview questions](/topics/arrays) lists the rest of the array problems.
