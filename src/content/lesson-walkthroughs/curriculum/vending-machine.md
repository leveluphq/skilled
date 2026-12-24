You are given some coin values and a target amount. Return the fewest coins that add up to the amount, or -1 if no combination works. You can use each coin as many times as you like. For coins `[2, 3]` and amount 8, the answer is 3, because 3 + 3 + 2 = 8.

This is LeetCode 322, where the inputs are called `coins` and `amount`. The course tells it as a vending machine giving change and calls them `denominations` and `target`.

## LeetCode 322 solution

Bottom-up dynamic programming in LeetCode's format, ready to paste in.

<CodeTabs name="table">

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        # Every coin is worth at least 1, so no answer needs more than `amount` coins.
        impossible = amount + 1
        fewest = [0] + [impossible] * amount

        for total in range(1, amount + 1):
            for coin in coins:
                if coin <= total:
                    fewest[total] = min(fewest[total], fewest[total - coin] + 1)

        return -1 if fewest[amount] == impossible else fewest[amount]
```

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        // Every coin is worth at least 1, so no answer needs more than `amount` coins.
        int impossible = amount + 1;
        int[] fewest = new int[amount + 1];
        Arrays.fill(fewest, impossible);
        fewest[0] = 0;

        for (int total = 1; total <= amount; total++) {
            for (int coin : coins) {
                if (coin <= total) {
                    fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
                }
            }
        }

        return fewest[amount] == impossible ? -1 : fewest[amount];
    }
}
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Every coin is worth at least 1, so no answer needs more than `amount` coins.
        int impossible = amount + 1;
        vector<int> fewest(amount + 1, impossible);
        fewest[0] = 0;

        for (int total = 1; total <= amount; total++) {
            for (int coin : coins) {
                if (coin <= total) {
                    fewest[total] = min(fewest[total], fewest[total - coin] + 1);
                }
            }
        }

        return fewest[amount] == impossible ? -1 : fewest[amount];
    }
};
```

```javascript
function coinChange(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  fewest[0] = 0;

  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total) {
        fewest[total] = Math.min(fewest[total], fewest[total - coin] + 1);
      }
    }
  }

  return fewest[amount] === Infinity ? -1 : fewest[amount];
}
```

</CodeTabs>

## How to solve Coin Change

This is one of those questions where it's hard to know where to start if you haven't seen something like it before. So start with a small example: coins `[2, 3]` and amount 8. How would you do it by hand?

You'd try combinations in your head. Maybe "3 + 3 is 6, and 6 + 2 is 8, so that's 3 coins." Or you'd go backward from the target: "8 - 2 is 6, and 6 - 3 - 3 is 0." You might also find 2 + 2 + 2 + 2, but that takes 4 coins.

Either way, you solved a smaller amount on the way to 8. Those smaller questions are called subproblems, and they are how we'll solve the whole thing.

Look at the last coin you add to reach 8. It's a 2 or a 3. So just before the last coin, you were at 6 or at 5.

<Picture src="/images/vending-machine-one-coin-to-8.png" alt="Amounts 0 to 8 in a row. Adding a 2 coin goes from 6 to 8, and adding a 3 coin goes from 5 to 8. The open question is the fewest coins to get to 5 and to 6." width={1466} height={760} />

If you knew the fewest coins for 5 and the fewest for 6, you would take the smaller number and add 1 for the last coin. How do you find those two? The same way. You reach 6 from 4 or 3, and you reach 5 from 3 or 2.

<Picture src="/images/vending-machine-to-prior-coins.png" alt="The same row of amounts, one step further back. A 2 coin goes from 4 to 6 and a 3 coin goes from 3 to 6. A 2 coin goes from 3 to 5 and a 3 coin goes from 2 to 5." width={1466} height={760} />

That gives one rule for every amount: **try each coin as the last one, look back at the amount that was left before it, and add 1 to the best answer you find there.**

To see the rule at work, pretend 2 is the only coin.

<Picture src="/images/vending-machine-2-coins.png" alt="Using only 2 coins: amount 0 takes 0 coins, 2 takes 1, 4 takes 2, 6 takes 3 and 8 takes 4. The odd amounts are empty because 2 coins cannot make them." width={1726} height={748} />

To fill in 6, look back to 6 - 2 = 4. It took 2 coins to get to 4, so it takes 2 + 1 = 3 coins to get to 6. You always add exactly 1, because you are always adding one coin.

<Picture src="/images/vending-machine-subtract-coin.png" alt="Looking back from 6: taking away a 2 coin leaves 4, which is two 2 coins. Two coins plus one more coin makes 3 coins to reach 6." width={2012} height={640} />

Now use both coins. Make a table with one entry for each amount from 0 to 8. Amount 0 takes 0 coins. Every other entry starts at infinity, which means "we haven't found a way to make this yet". Then work from left to right. Each amount only looks back at smaller amounts, so the answers it needs are already there.

<Steps title="Filling the table for coins 2 and 3, amount 8" frames={[
  { text: 'The number under each box is the amount, and the box holds the fewest coins for it. Amount 0 takes 0 coins. Nothing else has been reached yet.', rows: [{ label: 'Fewest', cells: [0,'∞','∞','∞','∞','∞','∞','∞','∞'], indexes: true, done: [0] }] },
  { text: 'Amount 1: both coins are too big, so it stays at infinity. There is no way to make 1.', rows: [{ label: 'Fewest', cells: [0,'∞','∞','∞','∞','∞','∞','∞','∞'], indexes: true, done: [0], on: [1] }] },
  { text: 'Amount 2: coin 2 looks back to amount 0, which takes 0 coins. Add 1 and the answer is 1.', rows: [{ label: 'Fewest', cells: [0,'∞',1,'∞','∞','∞','∞','∞','∞'], indexes: true, done: [0], on: [2] }], values: { 'coin 2': '0 + 1 = 1' } },
  { text: 'Amount 3: coin 2 looks back to 1, which cannot be made. Coin 3 looks back to 0, so the answer is 1.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,'∞','∞','∞','∞','∞'], indexes: true, done: [0,1], on: [3] }], values: { 'coin 2': '∞ + 1 = ∞', 'coin 3': '0 + 1 = 1' } },
  { text: 'Amount 4: coin 2 looks back to 2, which takes 1 coin. Coin 3 looks back to 1, which cannot be made. The answer is 2.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,2,'∞','∞','∞','∞'], indexes: true, done: [1,2], on: [4] }], values: { 'coin 2': '1 + 1 = 2', 'coin 3': '∞ + 1 = ∞' } },
  { text: 'Amount 5: coin 2 looks back to 3 and coin 3 looks back to 2. Both take 1 coin, so the answer is 2.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,2,2,'∞','∞','∞'], indexes: true, done: [2,3], on: [5] }], values: { 'coin 2': '1 + 1 = 2', 'coin 3': '1 + 1 = 2' } },
  { text: 'Amount 6: coin 2 looks back to 4 and gives 3 coins. Coin 3 looks back to 3 and gives 2 coins. Keep the smaller one, 2.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,2,2,2,'∞','∞'], indexes: true, done: [3,4], on: [6] }], values: { 'coin 2': '2 + 1 = 3', 'coin 3': '1 + 1 = 2' } },
  { text: 'Amount 7: coin 2 looks back to 5 and coin 3 looks back to 4. Both take 2 coins, so the answer is 3.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,2,2,2,3,'∞'], indexes: true, done: [4,5], on: [7] }], values: { 'coin 2': '2 + 1 = 3', 'coin 3': '2 + 1 = 3' } },
  { text: 'Amount 8: coin 2 looks back to 6 and coin 3 looks back to 5. Both take 2 coins, so the answer is 3. This is the target, so return 3.', rows: [{ label: 'Fewest', cells: [0,'∞',1,1,2,2,2,3,3], indexes: true, done: [5,6], on: [8] }], values: { 'coin 2': '2 + 1 = 3', 'coin 3': '2 + 1 = 3' } }
]} />

Solving every amount up to the target sounds like more work than you need. But each one is solved once and then only looked up, and that is much less work than trying every combination. This is dynamic programming: solve the small questions first, save the answers, and build the big answer from them.

More coins don't change the method. Add a 5, and each amount has one more place to look back to. The answer for 8 drops to 2, because 5 + 3 = 8.

<Picture src="/images/vending-machine-2-3-5-solution.png" alt="The table for coins 2, 3 and 5. The fewest coins for amounts 0 to 8 are 0, infinity, 1, 1, 2, 1, 2, 2 and 2, with the option from each coin worked out beside every amount." width={2594} height={1288} />

### What if the amount can't be made?

Then its entry is still infinity at the end, and you return -1.

Take coins `[3, 6, 11]` and amount 13. Looking back lands on 10, 7, and 2. None of those can be made either, so 13 has nothing to build on. Adding 1 to infinity is still infinity, so the "can't be made" mark carries forward by itself.

## Recursive solution

The same rule works from the other end. Start at the target, take away each coin in turn, and solve what is left. You are done when you reach 0. This is called top-down, and it's often the easiest version to come up with.

<CodeTabs name="recursion">

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        def fewest(left):
            if left == 0:
                return 0
            best = float("inf")
            for coin in coins:
                if coin <= left:
                    best = min(best, fewest(left - coin) + 1)
            return best

        answer = fewest(amount)
        return -1 if answer == float("inf") else answer
```

```java
class Solution {
    // Far more coins than any answer, with room to add 1.
    private static final int IMPOSSIBLE = Integer.MAX_VALUE / 2;

    public int coinChange(int[] coins, int amount) {
        int answer = fewest(coins, amount);
        return answer == IMPOSSIBLE ? -1 : answer;
    }

    private int fewest(int[] coins, int left) {
        if (left == 0) {
            return 0;
        }
        int best = IMPOSSIBLE;
        for (int coin : coins) {
            if (coin <= left) {
                best = Math.min(best, fewest(coins, left - coin) + 1);
            }
        }
        return best;
    }
}
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        int answer = fewest(coins, amount);
        return answer == IMPOSSIBLE ? -1 : answer;
    }

private:
    // Far more coins than any answer, with room to add 1.
    static constexpr int IMPOSSIBLE = INT_MAX / 2;

    int fewest(vector<int>& coins, int left) {
        if (left == 0) {
            return 0;
        }
        int best = IMPOSSIBLE;
        for (int coin : coins) {
            if (coin <= left) {
                best = min(best, fewest(coins, left - coin) + 1);
            }
        }
        return best;
    }
};
```

```javascript
function coinChange(coins, amount) {
  function fewest(left) {
    if (left === 0) return 0;
    let best = Infinity;
    for (const coin of coins) {
      if (coin <= left) best = Math.min(best, fewest(left - coin) + 1);
    }
    return best;
  }

  const answer = fewest(amount);
  return answer === Infinity ? -1 : answer;
}
```

</CodeTabs>

It's correct, but it's far too slow for LeetCode. Here are all the calls for coins `[2, 3, 7]` and amount 11.

<Picture src="/images/vending-machine-top-down.png" credit="VisuAlgo" alt="The tree of calls for amount 11 with coins 2, 3 and 7. 11 leads to 9, 8 and 4, and each of those branches again. Amounts such as 4, 3 and 2 appear many times, and the repeats are blue." width={2008} height={1324} caption="Blue amounts were already solved somewhere to their left. Green ones are the ends: 0 is a success, and 1 is stuck, marked 99." />

That is 44 calls for only 11 different amounts. Amount 2 alone is worked out 7 times. The waste grows quickly: coins `[1, 2, 5]` and amount 30 take more than 13 million calls.

## Memoization (top-down) solution

Save each answer the first time you work it out, and check for a saved answer before doing any work. The saved answers are called a memo. Every blue circle in the picture becomes a single lookup, and nothing below it runs again.

Only a few lines change from the recursive version. For `[1, 2, 5]` and 30, the 13 million calls drop to 86.

<CodeTabs name="memoization">

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        memo = {0: 0}

        def fewest(left):
            if left in memo:
                return memo[left]
            best = float("inf")
            for coin in coins:
                if coin <= left:
                    best = min(best, fewest(left - coin) + 1)
            memo[left] = best
            return best

        answer = fewest(amount)
        return -1 if answer == float("inf") else answer
```

```java
class Solution {
    // Far more coins than any answer, with room to add 1.
    private static final int IMPOSSIBLE = Integer.MAX_VALUE / 2;

    public int coinChange(int[] coins, int amount) {
        // Only amount 0 takes 0 coins, so 0 can mean "not solved yet" everywhere else.
        int answer = fewest(coins, amount, new int[amount + 1]);
        return answer == IMPOSSIBLE ? -1 : answer;
    }

    private int fewest(int[] coins, int left, int[] memo) {
        if (left == 0) {
            return 0;
        }
        if (memo[left] != 0) {
            return memo[left];
        }
        int best = IMPOSSIBLE;
        for (int coin : coins) {
            if (coin <= left) {
                best = Math.min(best, fewest(coins, left - coin, memo) + 1);
            }
        }
        memo[left] = best;
        return best;
    }
}
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Only amount 0 takes 0 coins, so 0 can mean "not solved yet" everywhere else.
        vector<int> memo(amount + 1, 0);
        int answer = fewest(coins, amount, memo);
        return answer == IMPOSSIBLE ? -1 : answer;
    }

private:
    // Far more coins than any answer, with room to add 1.
    static constexpr int IMPOSSIBLE = INT_MAX / 2;

    int fewest(vector<int>& coins, int left, vector<int>& memo) {
        if (left == 0) {
            return 0;
        }
        if (memo[left] != 0) {
            return memo[left];
        }
        int best = IMPOSSIBLE;
        for (int coin : coins) {
            if (coin <= left) {
                best = min(best, fewest(coins, left - coin, memo) + 1);
            }
        }
        memo[left] = best;
        return best;
    }
};
```

```javascript
function coinChange(coins, amount) {
  const memo = new Map([[0, 0]]);

  function fewest(left) {
    if (memo.has(left)) return memo.get(left);
    let best = Infinity;
    for (const coin of coins) {
      if (coin <= left) best = Math.min(best, fewest(left - coin) + 1);
    }
    memo.set(left, best);
    return best;
  }

  const answer = fewest(amount);
  return answer === Infinity ? -1 : answer;
}
```

</CodeTabs>

Memoization and the table do the same work in opposite directions. The table goes from 0 up to the target with a loop. The memo starts at the target and goes down with recursion, and that can go deep. With a coin of 1 and amount 10,000, the calls nest 10,000 deep, and Python stops at about 1,000 unless you raise its limit. The table has no such problem, which is why it's the one at the top of this page.

## BFS solution

You can also see this as a shortest path. Each amount is a place, each coin is a move to a smaller amount, and you want to get from the target to 0 in the fewest moves. [Breadth-first search](/course/breadth-first-search) finds that: it looks at every amount you can reach with one coin, then with two coins, and stops the first time it reaches 0.

The worst case is the same as the table, but it can stop early when the answer is only a few coins.

<CodeTabs name="bfs">

```python
class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        if amount == 0:
            return 0
        seen = {amount}
        queue = deque([amount])
        used = 0
        while queue:
            used += 1
            for _ in range(len(queue)):
                left = queue.popleft()
                for coin in coins:
                    rest = left - coin
                    if rest == 0:
                        return used
                    if rest > 0 and rest not in seen:
                        seen.add(rest)
                        queue.append(rest)
        return -1
```

```java
class Solution {
    public int coinChange(int[] coins, int amount) {
        if (amount == 0) {
            return 0;
        }
        boolean[] seen = new boolean[amount + 1];
        seen[amount] = true;
        Queue<Integer> queue = new ArrayDeque<>();
        queue.add(amount);
        int used = 0;
        while (!queue.isEmpty()) {
            used++;
            for (int size = queue.size(); size > 0; size--) {
                int left = queue.remove();
                for (int coin : coins) {
                    int rest = left - coin;
                    if (rest == 0) {
                        return used;
                    }
                    if (rest > 0 && !seen[rest]) {
                        seen[rest] = true;
                        queue.add(rest);
                    }
                }
            }
        }
        return -1;
    }
}
```

```cpp
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        if (amount == 0) {
            return 0;
        }
        vector<bool> seen(amount + 1, false);
        seen[amount] = true;
        queue<int> pending;
        pending.push(amount);
        int used = 0;
        while (!pending.empty()) {
            used++;
            for (int size = pending.size(); size > 0; size--) {
                int left = pending.front();
                pending.pop();
                for (int coin : coins) {
                    int rest = left - coin;
                    if (rest == 0) {
                        return used;
                    }
                    if (rest > 0 && !seen[rest]) {
                        seen[rest] = true;
                        pending.push(rest);
                    }
                }
            }
        }
        return -1;
    }
};
```

```javascript
function coinChange(coins, amount) {
  if (amount === 0) return 0;
  const seen = new Set([amount]);
  let current = [amount];
  let used = 0;
  while (current.length > 0) {
    used++;
    const next = [];
    for (const left of current) {
      for (const coin of coins) {
        const rest = left - coin;
        if (rest === 0) return used;
        if (rest > 0 && !seen.has(rest)) {
          seen.add(rest);
          next.push(rest);
        }
      }
    }
    current = next;
  }
  return -1;
}
```

</CodeTabs>

## Why greedy doesn't work

It's tempting to take the biggest coin that fits, over and over. That is how most of us count out change, and for US coins (1, 5, 10, 25) it does give the fewest. For other coins it can be wrong.

- Coins `[1, 3, 4]`, amount 6: taking the biggest first gives 4 + 1 + 1, which is 3 coins. The best is 3 + 3, which is 2.
- Coins `[1, 10, 25]`, amount 30: biggest first gives 25 + 1 + 1 + 1 + 1 + 1, which is 6 coins. The best is three 10s.
- Coins `[4, 5]`, amount 8: biggest first takes the 5, gets stuck on 3, and reports that 8 can't be made. It can, with 4 + 4.

The question lets the coins be any values, so you have to compare every option. To test a greedy answer, try `[1, 3, 4]` and 6.

## How to return the coins, not only the count

This is a common follow-up. Next to the table, remember which coin gave each amount its best answer. At the end, start at the target, write down its coin, subtract it, and repeat until you reach 0.

This version returns an empty list when the amount is 0 or can't be made.

<CodeTabs name="coins-used">

```python
class Solution:
    def coinsUsed(self, coins: List[int], amount: int) -> List[int]:
        impossible = amount + 1
        fewest = [0] + [impossible] * amount
        last_coin = [0] * (amount + 1)

        for total in range(1, amount + 1):
            for coin in coins:
                if coin <= total and fewest[total - coin] + 1 < fewest[total]:
                    fewest[total] = fewest[total - coin] + 1
                    last_coin[total] = coin

        used = []
        if fewest[amount] != impossible:
            while amount > 0:
                used.append(last_coin[amount])
                amount -= last_coin[amount]
        return used
```

```java
class Solution {
    public List<Integer> coinsUsed(int[] coins, int amount) {
        int impossible = amount + 1;
        int[] fewest = new int[amount + 1];
        int[] lastCoin = new int[amount + 1];
        Arrays.fill(fewest, impossible);
        fewest[0] = 0;

        for (int total = 1; total <= amount; total++) {
            for (int coin : coins) {
                if (coin <= total && fewest[total - coin] + 1 < fewest[total]) {
                    fewest[total] = fewest[total - coin] + 1;
                    lastCoin[total] = coin;
                }
            }
        }

        List<Integer> used = new ArrayList<>();
        if (fewest[amount] != impossible) {
            for (int left = amount; left > 0; left -= lastCoin[left]) {
                used.add(lastCoin[left]);
            }
        }
        return used;
    }
}
```

```cpp
class Solution {
public:
    vector<int> coinsUsed(vector<int>& coins, int amount) {
        int impossible = amount + 1;
        vector<int> fewest(amount + 1, impossible);
        vector<int> lastCoin(amount + 1, 0);
        fewest[0] = 0;

        for (int total = 1; total <= amount; total++) {
            for (int coin : coins) {
                if (coin <= total && fewest[total - coin] + 1 < fewest[total]) {
                    fewest[total] = fewest[total - coin] + 1;
                    lastCoin[total] = coin;
                }
            }
        }

        vector<int> used;
        if (fewest[amount] != impossible) {
            for (int left = amount; left > 0; left -= lastCoin[left]) {
                used.push_back(lastCoin[left]);
            }
        }
        return used;
    }
};
```

```javascript
function coinsUsed(coins, amount) {
  const fewest = new Array(amount + 1).fill(Infinity);
  const lastCoin = new Array(amount + 1).fill(0);
  fewest[0] = 0;

  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total && fewest[total - coin] + 1 < fewest[total]) {
        fewest[total] = fewest[total - coin] + 1;
        lastCoin[total] = coin;
      }
    }
  }

  const used = [];
  if (fewest[amount] !== Infinity) {
    for (let left = amount; left > 0; left -= lastCoin[left]) {
      used.push(lastCoin[left]);
    }
  }
  return used;
}
```

</CodeTabs>

## Coin Change II: count the combinations

LeetCode 518 gives you the same coins and asks how many different combinations make the amount. For coins `[1, 2, 5]` and amount 5 there are 4: 5, 2 + 2 + 1, 2 + 1 + 1 + 1, and five 1s.

The table now holds a number of ways, so you add instead of taking the smallest. The order of the loops matters here. With the coins on the outside, all the 1s are placed before any 2s, so 1 + 2 is counted and 2 + 1 isn't counted again.

<CodeTabs name="coin-change-2">

```python
class Solution:
    def change(self, amount: int, coins: List[int]) -> int:
        ways = [1] + [0] * amount
        for coin in coins:
            for total in range(coin, amount + 1):
                ways[total] += ways[total - coin]
        return ways[amount]
```

```java
class Solution {
    public int change(int amount, int[] coins) {
        int[] ways = new int[amount + 1];
        ways[0] = 1;
        for (int coin : coins) {
            for (int total = coin; total <= amount; total++) {
                ways[total] += ways[total - coin];
            }
        }
        return ways[amount];
    }
}
```

```cpp
class Solution {
public:
    int change(int amount, vector<int>& coins) {
        // Amounts the answer never uses can pass the int limit. Unsigned wraps safely.
        vector<unsigned> ways(amount + 1, 0);
        ways[0] = 1;
        for (int coin : coins) {
            for (int total = coin; total <= amount; total++) {
                ways[total] += ways[total - coin];
            }
        }
        return ways[amount];
    }
};
```

```javascript
function change(amount, coins) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (const coin of coins) {
    for (let total = coin; total <= amount; total++) {
      ways[total] += ways[total - coin];
    }
  }
  return ways[amount];
}
```

</CodeTabs>

## Time and space complexity

Here `amount` is the target and `d` is the number of different coins.

<table>
  <thead><tr><th>Approach</th><th>Time</th><th>Extra space</th><th>Use it when</th></tr></thead>
  <tbody>
    <tr><td>Plain recursion</td><td>Exponential, up to O(d^amount)</td><td>O(amount) call stack</td><td>You are explaining where the rule comes from</td></tr>
    <tr><td>Memoization</td><td>O(amount × d)</td><td>O(amount) memo and call stack</td><td>The recursion came to you first and the amount isn't huge</td></tr>
    <tr><td>Bottom-up table</td><td>O(amount × d)</td><td>O(amount)</td><td>Almost always</td></tr>
    <tr><td>BFS</td><td>O(amount × d)</td><td>O(amount)</td><td>You expect the answer to be only a few coins</td></tr>
  </tbody>
</table>

The table has one entry for each amount, and each entry tries every coin once, so the work is amount × d.

Plain recursion splits into up to `d` calls at every step. If there's a coin of 1, it can go `amount` steps deep before it reaches 0.

[House Robber](/course/steal-packages/walkthrough) and [Climbing Stairs](/course/three-moves/walkthrough) can drop their table and use two variables, because they only look back one or two places. Coin Change can't. It looks back as far as the largest coin, so it has to keep at least that many entries.

## Common mistakes

- **Adding 1 to the largest integer.** If you mark impossible amounts with `Integer.MAX_VALUE` or `INT_MAX`, adding 1 overflows. In Java it becomes a large negative number, which then looks like the best answer. Use `amount + 1` as the mark, or check for it before you add.
- **Returning the mark.** If the target was never reached, return -1, not infinity or `amount + 1`.
- **Starting the table at 0.** You are looking for the smallest value, so an entry that starts at 0 never changes. Only amount 0 starts at 0.
- **Looking back past the start.** Check `coin <= total` first. In Python, a negative index doesn't fail. It reads from the end of the list.
- **Saving "can't be made" as "not solved yet".** If your memo uses the same value for both, every impossible amount is worked out again each time it comes up.
- **Returning -1 for amount 0.** Zero coins make 0, so the answer is 0.

## Questions people ask

### Is Coin Change a knapsack problem?

Yes. It's the unbounded knapsack, where you can use each item as many times as you like. The amount is the size of the bag, and you want the fewest items that fill it exactly.

### Does the order of the two loops matter?

Not for the fewest coins. You can loop over the coins on the outside or the inside and get the same answer. It does matter when you count combinations, as in Coin Change II.

### Why does amount + 1 work as infinity?

The smallest possible coin is 1, so even the worst answer uses `amount` coins. A real answer can never be `amount + 1`, and the number is small enough that adding 1 to it won't overflow.

### What if you can use each coin only once?

Put the coins on the outer loop, and go through the amounts from the target down to the coin. Going down means the entry you look back at hasn't used this coin yet. This is the 0/1 knapsack.

## What to practice next

- [House Robber](/course/steal-packages/walkthrough) builds a table with a simpler choice at each step, then shrinks it to two variables.
- [Climbing Stairs](/course/three-moves/walkthrough) is the gentlest version of this idea: it counts ways instead of finding the fewest.
- [Dynamic programming](/course/dynamic-programming) explains subproblems, memoization, and tables from the start.
- [Shortest path in an unweighted graph](/course/pilot-a-rocket/walkthrough) goes deeper on the BFS used here.
- [The dynamic programming visualizer](/tools/dynamic-programming-visualizer#coin-change) fills in the coin table one cell at a time.
