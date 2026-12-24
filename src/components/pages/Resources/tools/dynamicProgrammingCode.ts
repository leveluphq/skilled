/** The code beside each table. `#@name` ties a line to the steps in dynamicProgrammingSteps.ts. */
export const dynamicProgrammingCode: Record<string, { python: string; javascript: string }> = {
  'climbing-stairs': {
    python: `
def climb_stairs(n):
    ways = [0] * (n + 1)
    ways[0] = ways[1] = 1 #@start
    for i in range(2, n + 1):
        ways[i] = ways[i - 1] + ways[i - 2] #@fill
    return ways[n] #@end`,
    javascript: `
function climbStairs(n) {
  const ways = Array(n + 1).fill(0);
  ways[0] = ways[1] = 1; //#@start
  for (let i = 2; i <= n; i++) {
    ways[i] = ways[i - 1] + ways[i - 2]; //#@fill
  }
  return ways[n]; //#@end
}`,
  },
  'house-robber': {
    python: `
def rob(money):
    best = [0] * (len(money) + 1)
    best[1] = money[0] #@start
    for i in range(2, len(money) + 1):
        rob_it = best[i - 2] + money[i - 1]
        best[i] = max(best[i - 1], rob_it) #@fill

    robbed = []
    i = len(money)
    while i > 0:
        if best[i] == best[i - 1]:
            i -= 1 #@skip
        else:
            robbed.append(i) #@take
            i -= 2
    return best[-1], robbed #@end`,
    javascript: `
function rob(money) {
  const best = Array(money.length + 1).fill(0);
  best[1] = money[0]; //#@start
  for (let i = 2; i <= money.length; i++) {
    const robIt = best[i - 2] + money[i - 1];
    best[i] = Math.max(best[i - 1], robIt); //#@fill
  }

  const robbed = [];
  let i = money.length;
  while (i > 0) {
    if (best[i] === best[i - 1]) {
      i -= 1; //#@skip
    } else {
      robbed.push(i); //#@take
      i -= 2;
    }
  }
  return [best[money.length], robbed]; //#@end
}`,
  },
  'coin-change': {
    python: `
def coin_change(coins, amount):
    fewest = [0] + [float("inf")] * amount #@start
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a:
                fewest[a] = min(fewest[a], 1 + fewest[a - coin]) #@fill

    if fewest[amount] == float("inf"):
        return None #@none
    taken = []
    while amount > 0:
        for coin in coins:
            if coin <= amount and fewest[amount - coin] + 1 == fewest[amount]:
                taken.append(coin) #@take
                amount -= coin
                break
    return taken #@end`,
    javascript: `
function coinChange(coins, amount) {
  const fewest = [0, ...Array(amount).fill(Infinity)]; //#@start
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) {
        fewest[a] = Math.min(fewest[a], 1 + fewest[a - coin]); //#@fill
      }
    }
  }

  if (fewest[amount] === Infinity) return null; //#@none
  const taken = [];
  while (amount > 0) {
    const last = coins.find(
      (coin) => coin <= amount && fewest[amount - coin] + 1 === fewest[amount]
    );
    taken.push(last); //#@take
    amount -= last;
  }
  return taken; //#@end
}`,
  },
  'unique-paths': {
    python: `
def unique_paths(rows, columns):
    paths = [[1] * columns for _ in range(rows)] #@start
    for r in range(1, rows):
        for c in range(1, columns):
            paths[r][c] = paths[r - 1][c] + paths[r][c - 1] #@fill
    return paths[-1][-1] #@end`,
    javascript: `
function uniquePaths(rows, columns) {
  const paths = Array.from({ length: rows }, () =>
    Array(columns).fill(1) //#@start
  );
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < columns; c++) {
      paths[r][c] = paths[r - 1][c] + paths[r][c - 1]; //#@fill
    }
  }
  return paths[rows - 1][columns - 1]; //#@end
}`,
  },
  knapsack: {
    python: `
def knapsack(weights, values, capacity):
    n = len(weights)
    best = [[0] * (capacity + 1) for _ in range(n + 1)] #@start
    for i in range(1, n + 1):
        weight, value = weights[i - 1], values[i - 1]
        for room in range(1, capacity + 1):
            best[i][room] = best[i - 1][room] #@leave
            if weight <= room:
                take = value + best[i - 1][room - weight]
                best[i][room] = max(best[i][room], take) #@fill

    items = []
    room = capacity
    for i in range(n, 0, -1):
        if best[i][room] == best[i - 1][room]:
            continue #@back-leave
        items.append(i) #@back-take
        room -= weights[i - 1]
    return best[n][capacity], items #@end`,
    javascript: `
function knapsack(weights, values, capacity) {
  const n = weights.length;
  const best = Array.from({ length: n + 1 }, () =>
    Array(capacity + 1).fill(0) //#@start
  );
  for (let i = 1; i <= n; i++) {
    const weight = weights[i - 1];
    const value = values[i - 1];
    for (let room = 1; room <= capacity; room++) {
      best[i][room] = best[i - 1][room]; //#@leave
      if (weight <= room) {
        const take = value + best[i - 1][room - weight];
        best[i][room] = Math.max(best[i][room], take); //#@fill
      }
    }
  }

  const items = [];
  let room = capacity;
  for (let i = n; i > 0; i--) {
    if (best[i][room] === best[i - 1][room]) continue; //#@back-leave
    items.push(i); //#@back-take
    room -= weights[i - 1];
  }
  return [best[n][capacity], items]; //#@end
}`,
  },
  lcs: {
    python: `
def lcs(a, b):
    m, n = len(a), len(b)
    length = [[0] * (n + 1) for _ in range(m + 1)] #@start
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                length[i][j] = length[i - 1][j - 1] + 1 #@match
            else:
                length[i][j] = max(length[i - 1][j], length[i][j - 1]) #@differ

    letters = []
    i, j = m, n
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            letters.append(a[i - 1]) #@take
            i -= 1
            j -= 1
        elif length[i - 1][j] >= length[i][j - 1]:
            i -= 1 #@up
        else:
            j -= 1 #@left
    return "".join(reversed(letters)) #@end`,
    javascript: `
function lcs(a, b) {
  const length = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0) //#@start
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        length[i][j] = length[i - 1][j - 1] + 1; //#@match
      } else {
        length[i][j] = Math.max(length[i - 1][j], length[i][j - 1]); //#@differ
      }
    }
  }

  const letters = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      letters.push(a[i - 1]); //#@take
      i -= 1;
      j -= 1;
    } else if (length[i - 1][j] >= length[i][j - 1]) {
      i -= 1; //#@up
    } else {
      j -= 1; //#@left
    }
  }
  return letters.reverse().join(""); //#@end
}`,
  },
  'edit-distance': {
    python: `
def edit_distance(a, b):
    m, n = len(a), len(b)
    edits = [[i + j for j in range(n + 1)] for i in range(m + 1)] #@start
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                edits[i][j] = edits[i - 1][j - 1] #@match
            else:
                edits[i][j] = 1 + min( #@differ
                    edits[i - 1][j - 1], edits[i - 1][j], edits[i][j - 1]
                )

    changes = []
    i, j = m, n
    while i > 0 or j > 0:
        if i > 0 and j > 0 and a[i - 1] == b[j - 1]:
            i, j = i - 1, j - 1 #@keep
        elif i > 0 and j > 0 and edits[i][j] == edits[i - 1][j - 1] + 1:
            changes.append(f"replace {a[i - 1]} with {b[j - 1]}") #@replace
            i, j = i - 1, j - 1
        elif i > 0 and edits[i][j] == edits[i - 1][j] + 1:
            changes.append(f"delete {a[i - 1]}") #@delete
            i -= 1
        else:
            changes.append(f"insert {b[j - 1]}") #@insert
            j -= 1
    return edits[-1][-1], changes[::-1] #@end`,
    javascript: `
function editDistance(a, b) {
  const edits = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => i + j) //#@start
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        edits[i][j] = edits[i - 1][j - 1]; //#@match
      } else {
        edits[i][j] = 1 + Math.min( //#@differ
          edits[i - 1][j - 1], edits[i - 1][j], edits[i][j - 1]
        );
      }
    }
  }

  const changes = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      i -= 1; //#@keep
      j -= 1;
    } else if (i > 0 && j > 0 && edits[i][j] === edits[i - 1][j - 1] + 1) {
      changes.push("replace " + a[i - 1] + " with " + b[j - 1]); //#@replace
      i -= 1;
      j -= 1;
    } else if (i > 0 && edits[i][j] === edits[i - 1][j] + 1) {
      changes.push("delete " + a[i - 1]); //#@delete
      i -= 1;
    } else {
      changes.push("insert " + b[j - 1]); //#@insert
      j -= 1;
    }
  }
  return [edits[a.length][b.length], changes.reverse()]; //#@end
}`,
  },
  lis: {
    python: `
def longest_increasing(nums):
    length = [1] * len(nums) #@start
    came_from = [-1] * len(nums)
    for i in range(1, len(nums)): #@alone
        for j in range(i):
            if nums[j] < nums[i] and length[j] + 1 > length[i]:
                length[i] = length[j] + 1 #@extend
                came_from[i] = j

    i = length.index(max(length)) #@longest
    kept = []
    while i != -1:
        kept.append(nums[i]) #@take
        i = came_from[i]
    return kept[::-1] #@end`,
    javascript: `
function longestIncreasing(nums) {
  const length = nums.map(() => 1); //#@start
  const cameFrom = nums.map(() => -1);
  for (let i = 1; i < nums.length; i++) { //#@alone
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && length[j] + 1 > length[i]) {
        length[i] = length[j] + 1; //#@extend
        cameFrom[i] = j;
      }
    }
  }

  let i = length.indexOf(Math.max(...length)); //#@longest
  const kept = [];
  while (i !== -1) {
    kept.push(nums[i]); //#@take
    i = cameFrom[i];
  }
  return kept.reverse(); //#@end
}`,
  },
};
