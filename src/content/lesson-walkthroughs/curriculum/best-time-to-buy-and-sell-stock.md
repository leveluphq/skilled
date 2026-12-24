You are given the price of a stock on each day. Pick one day to buy and a later day to sell, and return the largest profit you can make. For `[9, 2, 4, 3, 8, 5]` the answer is 6, because you buy at 2 and sell at 8.

If no trade makes money, return 0. The course's problem is the same as LeetCode's, except that its list can also be empty.

## LeetCode 121 solution

One pass that remembers the lowest price so far, in LeetCode's format, ready to paste in.

<CodeTabs name="one-pass">

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        lowest = prices[0]
        best = 0
        for price in prices:
            best = max(best, price - lowest)
            lowest = min(lowest, price)
        return best
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int lowest = prices[0];
        int best = 0;
        for (int price : prices) {
            best = Math.max(best, price - lowest);
            lowest = Math.min(lowest, price);
        }
        return best;
    }
}
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int lowest = prices[0];
        int best = 0;
        for (int price : prices) {
            best = max(best, price - lowest);
            lowest = min(lowest, price);
        }
        return best;
    }
};
```

```javascript
function maxProfit(prices) {
  let lowest = prices[0];
  let best = 0;
  for (const price of prices) {
    best = Math.max(best, price - lowest);
    lowest = Math.min(lowest, price);
  }
  return best;
}
```

</CodeTabs>

## How to solve Best Time to Buy and Sell Stock

Your first idea may be to subtract the smallest price from the largest. That works for `[1, 3, 9]`, where 9 - 1 = 8. It fails for `[9, 1, 3]`. You would have to buy at 1 on the second day and sell at 9 on the first, and nobody has invented time travel yet. The real answer is 2.

So the order of the days matters, and you have to go through them from left to right. On each day, ask one question: if I sold today, what is the most I could make?

You don't need to check every earlier day to answer it. You would always have bought at the lowest price so far, so that is the only earlier price worth remembering. Keep two numbers as you go:

1. **The lowest price so far.** Update it whenever today's price is lower.
2. **The best profit so far.** Today's price minus the lowest price is what you'd make by selling today. Keep it if it beats your best.

<Picture src="/images/stock-example-1.png" alt="A line chart of the prices 9, 2, 4, 3, 8, 5 over days 0 to 5. The low of 2 on day 1 and the later high of 8 on day 4 are marked." width={2354} height={1216} caption="Buy at 2 on day 1 and sell at 8 on day 4 for a profit of 6." />

Now add a lower price on day 2 and a higher one on day 6. From day 2 on, any sale would have bought at 1, so the best trade becomes 9 - 1 = 8.

<Picture src="/images/stock-example-3.png" alt="A line chart of the prices 9, 2, 1, 4, 3, 8, 9, 5 over days 0 to 7. The low of 1 on day 2 and the later high of 9 on day 6 are marked." width={2374} height={1216} caption="The new low on day 2 replaces the 2 from day 1." />

A new low doesn't always lead to a better trade, though. The best profit you already found stays until something beats it, because that trade is already finished.

<Steps title="Best trade in [20, 15, 100, 2, 6, 202]" frames={[
  { text: 'Day 0. The price is 20, so that is the lowest price so far. No sale has made money yet, so the best profit is 0.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [0] }], values: { lowest: 20, best: 0 } },
  { text: 'Day 1. Selling at 15 would lose 5, so the best stays 0. But 15 is a new low.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [1] }], values: { lowest: 15, best: 0 } },
  { text: 'Day 2. Selling at 100 after buying at 15 makes 85. That is the new best.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [2], done: [1] }], values: { lowest: 15, best: 85 } },
  { text: 'Day 3. The price drops to 2, a new low. The 85 stays, because that trade ended yesterday.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [3], done: [1, 2] }], values: { lowest: 2, best: 85 } },
  { text: 'Day 4. Buying at 2 and selling at 6 makes only 4, so the best is still 85.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [4], done: [1, 2] }], values: { lowest: 2, best: 85 } },
  { text: 'Day 5. Buying at 2 and selling at 202 makes 200, which beats 85. That is the answer.', rows: [{ label: 'price', cells: [20, 15, 100, 2, 6, 202], indexes: true, on: [5], done: [3] }], values: { lowest: 2, best: 200 } }
]} />

If the list had ended on day 4, the answer would have been 85, even though the lowest price came after that sale.

## Brute force solution

The slow way is to try every day you could buy with every later day you could sell. It shows where the repeated work is: every selling day gets compared with all the earlier prices, when only the lowest one matters.

<CodeTabs name="brute-force">

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        best = 0
        for buy in range(len(prices)):
            for sell in range(buy + 1, len(prices)):
                best = max(best, prices[sell] - prices[buy])
        return best
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int best = 0;
        for (int buy = 0; buy < prices.length; buy++) {
            for (int sell = buy + 1; sell < prices.length; sell++) {
                best = Math.max(best, prices[sell] - prices[buy]);
            }
        }
        return best;
    }
}
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int best = 0;
        for (int buy = 0; buy < (int)prices.size(); buy++) {
            for (int sell = buy + 1; sell < (int)prices.size(); sell++) {
                best = max(best, prices[sell] - prices[buy]);
            }
        }
        return best;
    }
};
```

```javascript
function maxProfit(prices) {
  let best = 0;
  for (let buy = 0; buy < prices.length; buy++) {
    for (let sell = buy + 1; sell < prices.length; sell++) {
      best = Math.max(best, prices[sell] - prices[buy]);
    }
  }
  return best;
}
```

</CodeTabs>

LeetCode's lists go up to 100,000 days, which is about 5 billion pairs. That is too slow, and the one-pass version looks at each price once.

## Two pointers solution

Some people solve this with two pointers, or call it a sliding window. It's the same idea, but you keep the day of the lowest price as well as the price. The `buy` pointer always sits on the lowest price so far, and `sell` moves forward one day at a time. When `sell` lands on a lower price, `buy` jumps to it.

<CodeTabs name="two-pointers">

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        buy = 0
        best = 0
        for sell in range(1, len(prices)):
            if prices[sell] < prices[buy]:
                buy = sell
            else:
                best = max(best, prices[sell] - prices[buy])
        return best
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int buy = 0;
        int best = 0;
        for (int sell = 1; sell < prices.length; sell++) {
            if (prices[sell] < prices[buy]) {
                buy = sell;
            } else {
                best = Math.max(best, prices[sell] - prices[buy]);
            }
        }
        return best;
    }
}
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int buy = 0;
        int best = 0;
        for (int sell = 1; sell < (int)prices.size(); sell++) {
            if (prices[sell] < prices[buy]) {
                buy = sell;
            } else {
                best = max(best, prices[sell] - prices[buy]);
            }
        }
        return best;
    }
};
```

```javascript
function maxProfit(prices) {
  let buy = 0;
  let best = 0;
  for (let sell = 1; sell < prices.length; sell++) {
    if (prices[sell] < prices[buy]) {
      buy = sell;
    } else {
      best = Math.max(best, prices[sell] - prices[buy]);
    }
  }
  return best;
}
```

</CodeTabs>

Use this one when you have to return which days to trade on. Each time `best` improves, save `buy` and `sell`.

## Best Time to Buy and Sell Stock II, III and IV

The usual follow-ups change how many trades you can make. In all of them you hold at most one share at a time.

<table>
  <thead><tr><th>Problem</th><th>What changes</th><th>How to solve it</th></tr></thead>
  <tbody>
    <tr><td>II (LeetCode 122)</td><td>As many trades as you like</td><td>Add up every rise from one day to the next</td></tr>
    <tr><td>III (LeetCode 123)</td><td>At most two trades</td><td>The code for k trades below, with k = 2</td></tr>
    <tr><td>IV (LeetCode 188)</td><td>At most k trades</td><td>Track the best balance after each buy and each sale</td></tr>
    <tr><td>With Cooldown (LeetCode 309)</td><td>You wait a day after selling before you buy again</td><td>Track three balances: holding a share, just sold, and free to buy</td></tr>
    <tr><td>With Transaction Fee (LeetCode 714)</td><td>Every trade costs a fee</td><td>Track two balances: holding a share, and not holding one</td></tr>
  </tbody>
</table>

Version II is the easiest. If the price goes from 1 to 3 to 6, holding for both days makes 5, and so do the two daily rises, 2 + 3. So take every rise and skip every fall. For `[9, 2, 4, 3, 8, 5]` that is 2 + 5 = 7, one more than the best single trade.

<CodeTabs name="unlimited-trades">

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        total = 0
        for day in range(1, len(prices)):
            total += max(0, prices[day] - prices[day - 1])
        return total
```

```java
class Solution {
    public int maxProfit(int[] prices) {
        int total = 0;
        for (int day = 1; day < prices.length; day++) {
            total += Math.max(0, prices[day] - prices[day - 1]);
        }
        return total;
    }
}
```

```cpp
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int total = 0;
        for (int day = 1; day < (int)prices.size(); day++) {
            total += max(0, prices[day] - prices[day - 1]);
        }
        return total;
    }
};
```

```javascript
function maxProfit(prices) {
  let total = 0;
  for (let day = 1; day < prices.length; day++) {
    total += Math.max(0, prices[day] - prices[day - 1]);
  }
  return total;
}
```

</CodeTabs>

With a limit on trades, you have to choose which rises to take. Picture your bank balance, starting at 0. For each trade, keep the best balance you could have while holding that share, and the best balance after selling it. Buying the next share starts from the balance after the last sale.

This is LeetCode 188. Call it with `k = 2` for version III. With `k = 1` it gives the same answer as the problem on this page.

<CodeTabs name="k-trades">

```python
class Solution:
    def maxProfit(self, k: int, prices: List[int]) -> int:
        holding = [-math.inf] * (k + 1)
        sold = [0] * (k + 1)
        for price in prices:
            for trade in range(1, k + 1):
                holding[trade] = max(holding[trade], sold[trade - 1] - price)
                sold[trade] = max(sold[trade], holding[trade] + price)
        return sold[k]
```

```java
class Solution {
    public int maxProfit(int k, int[] prices) {
        int[] holding = new int[k + 1];
        int[] sold = new int[k + 1];
        Arrays.fill(holding, Integer.MIN_VALUE);
        for (int price : prices) {
            for (int trade = 1; trade <= k; trade++) {
                holding[trade] = Math.max(holding[trade], sold[trade - 1] - price);
                sold[trade] = Math.max(sold[trade], holding[trade] + price);
            }
        }
        return sold[k];
    }
}
```

```cpp
class Solution {
public:
    int maxProfit(int k, vector<int>& prices) {
        vector<int> holding(k + 1, INT_MIN);
        vector<int> sold(k + 1, 0);
        for (int price : prices) {
            for (int trade = 1; trade <= k; trade++) {
                holding[trade] = max(holding[trade], sold[trade - 1] - price);
                sold[trade] = max(sold[trade], holding[trade] + price);
            }
        }
        return sold[k];
    }
};
```

```javascript
function maxProfit(k, prices) {
  const holding = new Array(k + 1).fill(-Infinity);
  const sold = new Array(k + 1).fill(0);
  for (const price of prices) {
    for (let trade = 1; trade <= k; trade++) {
      holding[trade] = Math.max(holding[trade], sold[trade - 1] - price);
      sold[trade] = Math.max(sold[trade], holding[trade] + price);
    }
  }
  return sold[k];
}
```

</CodeTabs>

## Time and space complexity

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>One pass, lowest price so far</td><td>O(n)</td><td>O(1)</td><td>You need the profit. This is the answer to give</td></tr>
    <tr><td>Two pointers</td><td>O(n)</td><td>O(1)</td><td>You also need the days</td></tr>
    <tr><td>Brute force</td><td>O(n²)</td><td>O(1)</td><td>You want a slow version to check your answers against</td></tr>
    <tr><td>Up to k trades (version IV)</td><td>O(n × k)</td><td>O(k)</td><td>The number of trades is limited to more than one</td></tr>
  </tbody>
</table>

The one-pass solution reads each price once and keeps two numbers, however long the list is. You can't do better than O(n), because any price you skipped could have been the best one. Nothing here is recursive, so there is no call stack to count.

## Common mistakes

- **Subtracting the smallest price from the largest.** It ignores the order of the days. `[9, 1, 3]` gives 8 when the answer is 2.
- **Sorting the prices.** Once they're sorted, you can't tell which day came first.
- **Starting the lowest price at 0.** No price is below it, so your answer is just the highest price in the list. Start with the first price, or with infinity.
- **Returning a loss.** When prices only fall, as in `[7, 6, 4, 3, 1]`, the best choice is not to trade. Start the best profit at 0 so it can never go negative.
- **Resetting the best profit at a new low.** The earlier trade still counts. In the drawing, the 85 has to survive the drop to 2.
- **Adding up several trades.** That solves version II.

## Questions people ask

### Is this greedy or dynamic programming?

You'll hear both, and both fit. It's greedy because each day you keep only the best buying price so far. It's also dynamic programming, because today's answer is built from yesterday's, with the usual table reduced to two variables. If an interviewer asks, explain why the lowest price is enough. That matters more than the label.

### Does it matter whether I update the lowest price first?

No. If you update it first, then on a day with a new low you compare the price with itself and get 0. The best profit is never below 0, so nothing changes.

### Is this the same as Kadane's algorithm?

It's the same problem in a different form. Turn the prices into daily changes, and `[9, 2, 4, 3, 8, 5]` becomes `[-7, 2, -1, 5, -3]`. The profit of a trade is the sum of the changes between its two days, so you want the run of changes with the largest sum. Here that is 2 - 1 + 5 = 6. Finding that run is Maximum Subarray, LeetCode 53, which Kadane's algorithm solves. The one difference is that you can choose not to trade, so the answer here never goes below 0.

### What happens with one price, or none?

With one price there is no later day to sell, so the answer is 0. LeetCode always gives you at least one price. If the list can be empty, as in the course, return 0 before you read `prices[0]`.

## What to practice next

- [House Robber](/course/steal-packages/walkthrough) is another problem where two running numbers replace a whole table.
- [Product of Array Except Self](/course/product-array/walkthrough) also carries one running value through a list.
- [Greedy algorithms](/patterns/greedy-algorithms) explains when keeping the best choice so far is safe, and when it isn't.
- [Dynamic programming patterns](/patterns/dynamic-programming) is the place to go if version IV was new to you.
