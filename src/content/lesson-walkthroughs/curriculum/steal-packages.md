Each house on a street has some money in it, given as a list of values. You can't rob two houses that are next to each other, because that calls the police. Return the most you can take. For `[2, 3, 5, 1]` the answer is 7: rob the houses with 2 and 5.

This is LeetCode 198, where the list is called `nums`. The course has you stealing packages, calls the list `packageValues`, and also tests an empty street, which returns 0.

## LeetCode 198 solution

Dynamic programming with two variables, in LeetCode's format and ready to paste in.

<CodeTabs name="two-variables">

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        two_back = 0  # The best total up to two houses back.
        one_back = 0  # The best total up to the previous house.
        for value in nums:
            best = max(one_back, two_back + value)
            two_back = one_back
            one_back = best
        return one_back
```

```java
class Solution {
    public int rob(int[] nums) {
        int twoBack = 0; // The best total up to two houses back.
        int oneBack = 0; // The best total up to the previous house.
        for (int value : nums) {
            int best = Math.max(oneBack, twoBack + value);
            twoBack = oneBack;
            oneBack = best;
        }
        return oneBack;
    }
}
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        int twoBack = 0; // The best total up to two houses back.
        int oneBack = 0; // The best total up to the previous house.
        for (int value : nums) {
            int best = max(oneBack, twoBack + value);
            twoBack = oneBack;
            oneBack = best;
        }
        return oneBack;
    }
};
```

```javascript
function rob(nums) {
  let twoBack = 0; // The best total up to two houses back.
  let oneBack = 0; // The best total up to the previous house.
  for (const value of nums) {
    const best = Math.max(oneBack, twoBack + value);
    twoBack = oneBack;
    oneBack = best;
  }
  return oneBack;
}
```

</CodeTabs>

## How to solve House Robber

People usually have one of two reactions to this question:

1. It's easy, because you can skip every other house and add up the rest. (You can't, as we'll see.)
2. It's hard, because there are far too many combinations to try.

The truth is in between. Start with the smallest streets you can think of and build up.

- **No houses:** you get 0. **One house:** take it.
- **Two houses:** take the larger one. `[5, 10]` gives 10.
- **Three houses:** take the middle one, or both ends. `[5, 10, 20]` gives 25 from the ends. `[1, 20, 5]` gives 20 from the middle.

With four houses there are more ways to choose:

- `[10, 5, 20, 50]` gives 60, from the first and fourth.
- `[3, 10, 20, 8]` gives 23, from the first and third.
- `[1, 5, 18, 19]` gives 24, from the second and fourth.

The first of those skips two houses in a row, so "every other house" is already wrong. Listing combinations won't get us much further either. Look at one house instead.

When you reach a house, you have two choices:

1. **Rob it.** Then you can't have robbed the house before it, so add its value to the most you could have made up to two houses back.
2. **Skip it.** Then you keep the most you could have made up to the previous house.

Take the larger of the two. As a rule, that is `best[i] = max(best[i - 1], best[i - 2] + nums[i])`.

Keep two things apart here. `nums[i]` is the money in one house. `best[i]` is the most you can have after deciding about every house up to that one, so it never goes down as you walk along the street.

Those "best so far" totals are the subproblems. Once you have them for the last two houses, the next one takes a single comparison, and the total at the last house is the answer.

<Steps title="House Robber on [3, 11, 12, 2, 5, 20]" frames={[
  { text: 'The first house has 3. There is nothing before it, so the best total is 3.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [0] }, { label: 'Best', cells: [3,null,null,null,null,null], on: [0] }], values: { rob: '0 + 3 = 3', skip: 0 } },
  { text: 'The second house has 11. You can only have one of the first two, and 11 is more than 3.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [1] }, { label: 'Best', cells: [3,11,null,null,null,null], on: [1], done: [0] }], values: { rob: '0 + 11 = 11', skip: 3 } },
  { text: 'The third house has 12. Robbing it adds the best from two houses back, 3, for a total of 15. Skipping it keeps 11. Rob it.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [2] }, { label: 'Best', cells: [3,11,15,null,null,null], on: [2], done: [0,1] }], values: { rob: '3 + 12 = 15', skip: 11 } },
  { text: 'The fourth house has 2. Robbing it gives 11 + 2 = 13, which is worse than the 15 you already have. Skip it and carry 15 forward.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [3] }, { label: 'Best', cells: [3,11,15,15,null,null], on: [3], done: [1,2] }], values: { rob: '11 + 2 = 13', skip: 15 } },
  { text: 'The fifth house has 5. Robbing it gives 15 + 5 = 20, which beats 15.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [4] }, { label: 'Best', cells: [3,11,15,15,20,null], on: [4], done: [2,3] }], values: { rob: '15 + 5 = 20', skip: 15 } },
  { text: 'The last house has 20. Two houses back the best was 15, so robbing it gives 35. Skipping it keeps 20. The answer is 35, from the houses with 3, 12, and 20.', rows: [{ label: 'Houses', cells: [3,11,12,2,5,20], on: [5] }, { label: 'Best', cells: [3,11,15,15,20,35], on: [5], done: [3,4] }], values: { rob: '15 + 20 = 35', skip: 20 } }
]} />

Here are all of those decisions in one picture. A blue arrow adds a house to the best from two back, and the green arrow between two boxes carries a total forward.

<Picture src="/images/package-memo-array.png" alt="Houses worth 3, 11, 12, 2, 5 and 20 above their best totals 3, 11, 15, 15, 20 and 35. The 15 at the third house comes from 3 + 12, the fourth house carries 15 forward, the 20 comes from 15 + 5, and the 35 comes from 15 + 20." width={2576} height={864} />

### What if the best answer skips two houses in a row?

The rule only looks two houses back, so how can it skip two? Because the total two houses back may itself have been carried forward.

Take `[11, 10, 20, 50]`. The second house is worth less than the first, so the best there is still 11. When you get to the last house and look two back, you add 50 to that 11. You end up with 61 from the first and last houses, and you've skipped the two between them.

<Picture src="/images/package-memo-array-four-items.png" alt="Houses worth 11, 10, 20 and 50 above their best totals 11, 11, 31 and 61. The second house carries 11 forward from the first, and the last house adds 50 to that 11." width={1914} height={896} />

You never need to skip three in a row. If you did, you could rob the middle one of the three as well, since neither of its neighbors was robbed.

## Recursive solution

Written as recursion, the rule asks one question: from this house to the end of the street, what is the most you can take? Either skip to the next house, or rob this one and jump ahead two.

<CodeTabs name="recursion">

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        def best_from(house):
            if house >= len(nums):
                return 0
            skip = best_from(house + 1)
            take = nums[house] + best_from(house + 2)
            return max(skip, take)

        return best_from(0)
```

```java
class Solution {
    public int rob(int[] nums) {
        return bestFrom(nums, 0);
    }

    private int bestFrom(int[] nums, int house) {
        if (house >= nums.length) {
            return 0;
        }
        int skip = bestFrom(nums, house + 1);
        int take = nums[house] + bestFrom(nums, house + 2);
        return Math.max(skip, take);
    }
}
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        return bestFrom(nums, 0);
    }

private:
    int bestFrom(vector<int>& nums, int house) {
        if (house >= (int)nums.size()) {
            return 0;
        }
        int skip = bestFrom(nums, house + 1);
        int take = nums[house] + bestFrom(nums, house + 2);
        return max(skip, take);
    }
};
```

```javascript
function rob(nums) {
  function bestFrom(house) {
    if (house >= nums.length) return 0;
    const skip = bestFrom(house + 1);
    const take = nums[house] + bestFrom(house + 2);
    return Math.max(skip, take);
  }

  return bestFrom(0);
}
```

</CodeTabs>

This is correct and a good first thing to say in an interview, but it's too slow. Every call makes two more. House 2 is solved once after skipping house 1 and again after robbing house 0, and the repeats multiply from there. Thirty houses take more than 4 million calls, and LeetCode goes up to 100.

## Memoization (top-down) solution

There are only as many different questions as there are houses. Save the answer for each house the first time, and return the saved one after that.

<CodeTabs name="memoization">

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        memo = {}

        def best_from(house):
            if house >= len(nums):
                return 0
            if house not in memo:
                skip = best_from(house + 1)
                take = nums[house] + best_from(house + 2)
                memo[house] = max(skip, take)
            return memo[house]

        return best_from(0)
```

```java
class Solution {
    public int rob(int[] nums) {
        int[] memo = new int[nums.length];
        // -1 means "not solved yet". 0 won't do, because 0 can be a real answer.
        Arrays.fill(memo, -1);
        return bestFrom(nums, 0, memo);
    }

    private int bestFrom(int[] nums, int house, int[] memo) {
        if (house >= nums.length) {
            return 0;
        }
        if (memo[house] == -1) {
            int skip = bestFrom(nums, house + 1, memo);
            int take = nums[house] + bestFrom(nums, house + 2, memo);
            memo[house] = Math.max(skip, take);
        }
        return memo[house];
    }
}
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        // -1 means "not solved yet". 0 won't do, because 0 can be a real answer.
        vector<int> memo(nums.size(), -1);
        return bestFrom(nums, 0, memo);
    }

private:
    int bestFrom(vector<int>& nums, int house, vector<int>& memo) {
        if (house >= (int)nums.size()) {
            return 0;
        }
        if (memo[house] == -1) {
            int skip = bestFrom(nums, house + 1, memo);
            int take = nums[house] + bestFrom(nums, house + 2, memo);
            memo[house] = max(skip, take);
        }
        return memo[house];
    }
};
```

```javascript
function rob(nums) {
  const memo = new Map();

  function bestFrom(house) {
    if (house >= nums.length) return 0;
    if (!memo.has(house)) {
      const skip = bestFrom(house + 1);
      const take = nums[house] + bestFrom(house + 2);
      memo.set(house, Math.max(skip, take));
    }
    return memo.get(house);
  }

  return bestFrom(0);
}
```

</CodeTabs>

Each house is now solved once, so the time drops to O(n). The recursion still goes n calls deep.

## Bottom-up solution with a table

Now drop the recursion. Walk the street from the first house and fill in the totals as you go, just like the drawing above.

The table starts with two extra zeros that stand for "no houses yet". They let the first two houses follow the same rule as all the others, so there are no special cases to get wrong.

<CodeTabs name="table">

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        # best[i + 2] is the most you can take from houses 0 to i.
        best = [0] * (len(nums) + 2)
        for i, value in enumerate(nums):
            best[i + 2] = max(best[i + 1], best[i] + value)
        return best[-1]
```

```java
class Solution {
    public int rob(int[] nums) {
        // best[i + 2] is the most you can take from houses 0 to i.
        int[] best = new int[nums.length + 2];
        for (int i = 0; i < nums.length; i++) {
            best[i + 2] = Math.max(best[i + 1], best[i] + nums[i]);
        }
        return best[nums.length + 1];
    }
}
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        // best[i + 2] is the most you can take from houses 0 to i.
        vector<int> best(nums.size() + 2, 0);
        for (int i = 0; i < (int)nums.size(); i++) {
            best[i + 2] = max(best[i + 1], best[i] + nums[i]);
        }
        return best.back();
    }
};
```

```javascript
function rob(nums) {
  // best[i + 2] is the most you can take from houses 0 to i.
  const best = new Array(nums.length + 2).fill(0);
  for (let i = 0; i < nums.length; i++) {
    best[i + 2] = Math.max(best[i + 1], best[i] + nums[i]);
  }
  return best[nums.length + 1];
}
```

</CodeTabs>

## Constant space: from a table to two variables

Look at what each step reads: the total one house back and the total two houses back. Nothing older is ever used again. So you can throw the table away and keep those two numbers, the same way you would for Fibonacci.

That is the [code at the top of the page](#leetcode-198-solution). Here it is running on `[1, 5, 10, 20, 30]`. The "temp var" holds the old total while the new one is worked out, so it isn't lost before it becomes "two houses back".

<Picture src="/images/steal-five-items.gif" maxWidth={600} alt="An animation of houses worth 1, 5, 10, 20 and 30. The max profit goes from 0 to 1, 5, 11, 25 and 41 while the profit from two houses back follows it, and no table is kept." width={1000} height={434} />

The best total goes 1, 5, 11, 25, 41, and the answer is 41, from 1 + 10 + 30.

## House Robber II: houses in a circle

In LeetCode 213 the street is a circle, so the first and last houses are neighbors. You can't rob both.

That means at least one of them is skipped. Solve the straight street twice, once without the last house and once without the first, and take the larger answer. A single house is a special case, because leaving it out would leave nothing.

<CodeTabs name="house-robber-2">

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        def rob_line(houses):
            two_back = one_back = 0
            for value in houses:
                two_back, one_back = one_back, max(one_back, two_back + value)
            return one_back

        if len(nums) == 1:
            return nums[0]
        return max(rob_line(nums[:-1]), rob_line(nums[1:]))
```

```java
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        if (n == 1) {
            return nums[0];
        }
        return Math.max(robLine(nums, 0, n - 2), robLine(nums, 1, n - 1));
    }

    private int robLine(int[] nums, int first, int last) {
        int twoBack = 0;
        int oneBack = 0;
        for (int i = first; i <= last; i++) {
            int best = Math.max(oneBack, twoBack + nums[i]);
            twoBack = oneBack;
            oneBack = best;
        }
        return oneBack;
    }
}
```

```cpp
class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) {
            return nums[0];
        }
        return max(robLine(nums, 0, n - 2), robLine(nums, 1, n - 1));
    }

private:
    int robLine(vector<int>& nums, int first, int last) {
        int twoBack = 0;
        int oneBack = 0;
        for (int i = first; i <= last; i++) {
            int best = max(oneBack, twoBack + nums[i]);
            twoBack = oneBack;
            oneBack = best;
        }
        return oneBack;
    }
};
```

```javascript
function rob(nums) {
  function robLine(first, last) {
    let twoBack = 0;
    let oneBack = 0;
    for (let i = first; i <= last; i++) {
      const best = Math.max(oneBack, twoBack + nums[i]);
      twoBack = oneBack;
      oneBack = best;
    }
    return oneBack;
  }

  const n = nums.length;
  if (n === 1) return nums[0];
  return Math.max(robLine(0, n - 2), robLine(1, n - 1));
}
```

</CodeTabs>

## House Robber III: houses in a tree

In LeetCode 337 the houses form a binary tree, and you can't rob a house together with its parent. "One back" and "two back" don't mean anything in a tree, so have each house report both answers to its parent: the most you can take if you rob this house, and the most if you skip it.

- If you rob a house, both of its children must be skipped.
- If you skip it, each child can do whichever is better.

<CodeTabs name="house-robber-3">

```python
class Solution:
    def rob(self, root: Optional[TreeNode]) -> int:
        def best(node):
            if not node:
                return 0, 0
            left_take, left_skip = best(node.left)
            right_take, right_skip = best(node.right)
            take = node.val + left_skip + right_skip
            skip = max(left_take, left_skip) + max(right_take, right_skip)
            return take, skip

        return max(best(root))
```

```java
class Solution {
    public int rob(TreeNode root) {
        int[] answer = best(root);
        return Math.max(answer[0], answer[1]);
    }

    // The most you can take if you rob this house, then if you skip it.
    private int[] best(TreeNode node) {
        if (node == null) {
            return new int[] {0, 0};
        }
        int[] left = best(node.left);
        int[] right = best(node.right);
        int take = node.val + left[1] + right[1];
        int skip = Math.max(left[0], left[1]) + Math.max(right[0], right[1]);
        return new int[] {take, skip};
    }
}
```

```cpp
class Solution {
public:
    int rob(TreeNode* root) {
        auto [take, skip] = best(root);
        return max(take, skip);
    }

private:
    // The most you can take if you rob this house, then if you skip it.
    pair<int, int> best(TreeNode* node) {
        if (!node) {
            return {0, 0};
        }
        auto [leftTake, leftSkip] = best(node->left);
        auto [rightTake, rightSkip] = best(node->right);
        int take = node->val + leftSkip + rightSkip;
        int skip = max(leftTake, leftSkip) + max(rightTake, rightSkip);
        return {take, skip};
    }
};
```

```javascript
function rob(root) {
  // The most you can take if you rob this house, then if you skip it.
  function best(node) {
    if (!node) return [0, 0];
    const [leftTake, leftSkip] = best(node.left);
    const [rightTake, rightSkip] = best(node.right);
    const take = node.val + leftSkip + rightSkip;
    const skip = Math.max(leftTake, leftSkip) + Math.max(rightTake, rightSkip);
    return [take, skip];
  }

  return Math.max(...best(root));
}
```

</CodeTabs>

This visits every house once: O(n) time, and O(h) call stack for a tree of height h.

## Time and space complexity

For the street in LeetCode 198, with n houses:

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>What it's good for</th></tr></thead>
  <tbody>
    <tr><td>Plain recursion</td><td>O(2^n)</td><td>O(n) call stack</td><td>Finding the rule</td></tr>
    <tr><td>Memoization</td><td>O(n)</td><td>O(n) memo and call stack</td><td>A quick fix for the recursion</td></tr>
    <tr><td>Bottom-up table</td><td>O(n)</td><td>O(n)</td><td>When you also need to know which houses were robbed</td></tr>
    <tr><td>Two variables</td><td>O(n)</td><td>O(1)</td><td>The final answer when you only need the total</td></tr>
  </tbody>
</table>

In the plain recursion every call can make two more, so the calls can at most double with each house. The real growth is a little slower, about 1.6 times per house, because robbing a house jumps ahead by two. It's still exponential.

The other three do one comparison per house. What changes is how much they remember.

## Common mistakes

- **Adding up every other house.** For `[2, 1, 1, 2]`, both of the every-other-house sums are 3. The answer is 4, from the two ends.
- **Updating the variables in the wrong order.** If you overwrite `one_back` first and then copy it into `two_back`, both hold the new total. The next house then gets added to its own neighbor. On `[2, 3, 5, 1]` you would return 11, the sum of every house.
- **Setting the second table entry to the second house.** Without the two extra zeros, `best[1]` must be `max(nums[0], nums[1])`. If you use `nums[1]`, `[11, 10, 20, 50]` returns 60 instead of 61.
- **Failing on one house.** Code that sets `best[1]` before the loop goes out of bounds when there's only one house.
- **Using 0 for "not solved yet" in the memo.** House values can be 0 on LeetCode, so a street that ends in zeros has real answers of 0. Those get solved again and again.

## Questions people ask

### Can you solve House Robber with a greedy algorithm?

Not by taking the largest house first. In `[6, 8, 6]` that takes 8 and rules out both neighbors, but 6 + 6 = 12 is better. A choice now changes what you're allowed to do next, so you have to compare both options at every house.

### How do I return which houses were robbed?

Keep the table and walk it backward from the last house. If a total is the same as the one before it, that house was skipped, so move back one. If it's different, the house was robbed, so write it down and move back two. For the totals 3, 11, 15, 15, 20, 35, that gives the houses worth 20, 12, and 3.

### Why is this dynamic programming if there is no table?

Dynamic programming means solving small questions once and building the big answer from them. The table is only a place to store those answers. Here you never need more than the last two, so two variables are enough.

### Which other problems use the same idea?

[Climbing Stairs](/course/three-moves/walkthrough) also looks back one and two places, but adds the two answers instead of taking the larger one. LeetCode 740, Delete and Earn, turns into House Robber once you add up the points for each number: taking a number rules out the numbers right next to it.

## What to practice next

- [Climbing Stairs](/course/three-moves/walkthrough) goes from recursion to a few variables with an even simpler rule.
- [Coin Change](/course/vending-machine/walkthrough) looks back as many places as there are coins, so it has to keep its table.
- [Best Time to Buy and Sell Stock](/course/best-time-to-buy-and-sell-stock/walkthrough) also walks a list once and remembers only the best so far.
- [Dynamic programming](/course/dynamic-programming) explains subproblems, memoization, and tables from the start.
- [The dynamic programming visualizer](/tools/dynamic-programming-visualizer#house-robber) fills in the House Robber table one house at a time, with your own amounts.
