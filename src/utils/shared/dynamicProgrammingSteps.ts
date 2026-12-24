/** A place in the table: row, then column. */
export type Cell = [number, number];
type Value = number | null;

export interface DpStep {
  line: string;
  text: string;
  /** The table so far. `null` is a cell that hasn't been worked out yet. */
  table: Value[][];
  /** The cell being filled in, or the one the walk back stands on. */
  at?: Cell;
  /** The cells this one looks at, and the one among them that it uses. */
  reads: Cell[];
  chosen?: Cell;
  /** The cell's rule: its name, the rule, the rule with numbers, and the answer. */
  formula?: string[];
  /** The walk back through the table, and the cells on it that add to the solution. */
  walk: Cell[];
  picked: Cell[];
  /** The solution so far, such as the items or the letters. */
  solution: string[];
}

export interface DpRun {
  /** The rows of labels above the table: each has a name and a label for every column. */
  heads: { name: string; labels: string[] }[];
  /** A label for each row of the table. */
  rows: string[];
  solutionName: string;
  steps: DpStep[];
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** `3`, `3 or 4`, or `1, 3 or 4`. */
const either = (values: (number | string)[]) =>
  values.length < 2 ? `${values}` : `${values.slice(0, -1).join(', ')} or ${values.slice(-1)}`;
const show = (value: Value) => (value === Infinity ? '∞' : String(value));
const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, at) => String(from + at));

/** Keeps the table, and saves a copy of everything at each step. */
const recorder = (rows: number, columns: number) => {
  const table: Value[][] = Array.from({ length: rows }, () => Array(columns).fill(null));
  const steps: DpStep[] = [];
  const walk: Cell[] = [];
  const picked: Cell[] = [];
  const solution: string[] = [];
  const record = (line: string, text: string, marks: Partial<DpStep> = {}) =>
    steps.push({
      line,
      text,
      table: table.map((row) => [...row]),
      reads: [],
      walk: [...walk],
      picked: [...picked],
      solution: [...solution],
      ...marks,
    });
  return { table, steps, walk, picked, solution, record };
};

export function stairsRun(n: number): DpRun {
  const { table, steps, record } = recorder(1, n + 1);
  const ways = table[0] as number[];
  ways[0] = 1;
  ways[1] = 1;
  record(
    'start',
    'There is 1 way to be at the bottom, which is not to move, and 1 way to reach stair 1.',
  );
  for (let i = 2; i <= n; i++) {
    ways[i] = ways[i - 1] + ways[i - 2];
    record(
      'fill',
      `The last move onto stair ${i} came from stair ${i - 1} or stair ${i - 2}. Add their ways: ${
        ways[i - 1]
      } + ${ways[i - 2]} = ${ways[i]}.`,
      {
        at: [0, i],
        reads: [
          [0, i - 1],
          [0, i - 2],
        ],
        formula: [
          `ways[${i}]`,
          `ways[${i - 1}] + ways[${i - 2}]`,
          `${ways[i - 1]} + ${ways[i - 2]}`,
          `${ways[i]}`,
        ],
      },
    );
  }
  const list = (left: number): string[] =>
    left === 0
      ? ['']
      : [1, 2]
          .filter((move) => move <= left)
          .flatMap((move) => list(left - move).map((rest) => move + (rest && ` + ${rest}`)));
  record(
    'end',
    `There ${ways[n] === 1 ? 'is' : 'are'} ${count(ways[n], 'way')} to climb ${count(n, 'stair')}.`,
    { picked: [[0, n]], solution: ways[n] <= 13 ? list(n) : [] },
  );
  return {
    heads: [{ name: 'Stair', labels: range(0, n) }],
    rows: ['Ways'],
    solutionName: ways[n] <= 13 ? 'Every way' : '',
    steps,
  };
}

export function coinsRun(coins: number[], amount: number): DpRun {
  const { table, steps, walk, picked, solution, record } = recorder(1, amount + 1);
  const fewest = table[0] as number[];
  fewest[0] = 0;
  record('start', 'An amount of 0 needs 0 coins.');
  for (let a = 1; a <= amount; a++) {
    const fits = coins.filter((coin) => coin <= a);
    const left = fits.map((coin) => a - coin);
    const best = left.reduce((x, y) => (fewest[y] < fewest[x] ? y : x), left[0]);
    fewest[a] = fits.length ? 1 + fewest[best] : Infinity;
    let text = `The last coin in ${a} could be ${either(fits)}, which leaves ${either(left)}. ${
      left.length > 1 ? `The best of those is ${best}, with` : 'That needs'
    } ${count(fewest[best], 'coin')}. One more coin makes ${fewest[a]}.`;
    if (!fits.length) text = `Every coin is bigger than ${a}, so ${a} can't be made.`;
    else if (fewest[a] === Infinity)
      text = `Any coin we take leaves an amount that can't be made, so ${a} can't be made either.`;
    record('fill', text, {
      at: [0, a],
      reads: left.map((rest) => [0, rest]),
      chosen: fewest[a] === Infinity ? undefined : [0, best],
      formula: fits.length
        ? [
            `fewest[${a}]`,
            `1 + min(${left.map((rest) => `fewest[${rest}]`).join(', ')})`,
            `1 + min(${left.map((rest) => show(fewest[rest])).join(', ')})`,
            show(fewest[a]),
          ]
        : [`fewest[${a}]`, 'no coin fits', '', '∞'],
    });
  }
  if (fewest[amount] === Infinity)
    record('none', `No mix of these coins adds up to ${amount}.`, { at: [0, amount] });
  else {
    let left = amount;
    walk.push([0, left]);
    while (left > 0) {
      const coin = coins.find((c) => c <= left && fewest[left - c] + 1 === fewest[left])!;
      picked.push([0, left]);
      solution.push(String(coin));
      record(
        'take',
        `${left} needs ${count(fewest[left], 'coin')} and ${left - coin} needs ${
          fewest[left - coin]
        }, so one of them is a ${coin}. Take it and go to ${left - coin}.`,
        { at: [0, left] },
      );
      left -= coin;
      walk.push([0, left]);
    }
    record(
      'end',
      amount
        ? `${solution.join(' + ')} = ${amount}, which takes ${count(solution.length, 'coin')}.`
        : 'An amount of 0 takes no coins.',
    );
  }
  return {
    heads: [{ name: 'Amount', labels: range(0, amount) }],
    rows: ['Coins'],
    solutionName: 'Coins taken',
    steps,
  };
}

export function robberRun(money: number[]): DpRun {
  const n = money.length;
  const { table, steps, walk, picked, solution, record } = recorder(1, n + 1);
  const best = table[0] as number[];
  best[0] = 0;
  best[1] = money[0];
  record('start', `With no houses there is nothing to take. With one, take its ${money[0]}.`);
  for (let i = 2; i <= n; i++) {
    const skip = best[i - 1];
    const rob = best[i - 2] + money[i - 1];
    best[i] = Math.max(skip, rob);
    record(
      'fill',
      `House ${i} has ${money[i - 1]}. Skip it and keep ${skip}, or rob it and add the best from before its neighbor: ${
        best[i - 2]
      } + ${money[i - 1]} = ${rob}. ${rob > skip ? 'Robbing it is better.' : 'Skip it.'}`,
      {
        at: [0, i],
        reads: [
          [0, i - 1],
          [0, i - 2],
        ],
        chosen: [0, rob > skip ? i - 2 : i - 1],
        formula: [
          `best[${i}]`,
          `max(best[${i - 1}], best[${i - 2}] + ${money[i - 1]})`,
          `max(${skip}, ${best[i - 2]} + ${money[i - 1]})`,
          `${best[i]}`,
        ],
      },
    );
  }
  let i = n;
  while (i > 0) {
    walk.push([0, i]);
    if (best[i] === best[i - 1]) {
      record('skip', `House ${i} didn't change the best, ${best[i]}, so we skipped it.`, {
        at: [0, i],
      });
      i -= 1;
    } else {
      picked.push([0, i]);
      solution.push(`House ${i} (${money[i - 1]})`);
      record(
        'take',
        `House ${i} raised the best from ${best[i - 1]} to ${best[i]}, so we robbed it.${
          i > 2 ? ` House ${i - 1} is its neighbor, so jump over it.` : ''
        }`,
        { at: [0, i] },
      );
      i -= 2;
    }
  }
  record('end', `The most you can take is ${best[n]}.`);
  return {
    heads: [
      { name: 'Houses', labels: range(0, n) },
      { name: 'Money', labels: ['', ...money.map(String)] },
    ],
    rows: ['Best'],
    solutionName: 'Houses robbed',
    steps,
  };
}

export function pathsRun(rows: number, columns: number): DpRun {
  const { table, steps, record } = recorder(rows, columns);
  const paths = table as number[][];
  for (let r = 0; r < rows; r++) paths[r][0] = 1;
  for (let c = 0; c < columns; c++) paths[0][c] = 1;
  record(
    'start',
    'There is only 1 way to reach any square on the top edge (keep going right) or the left edge (keep going down).',
  );
  for (let r = 1; r < rows; r++)
    for (let c = 1; c < columns; c++) {
      const above = paths[r - 1][c];
      const left = paths[r][c - 1];
      paths[r][c] = above + left;
      record(
        'fill',
        `You step into this square from above or from the left. Add their paths: ${above} + ${left} = ${paths[r][c]}.`,
        {
          at: [r, c],
          reads: [
            [r - 1, c],
            [r, c - 1],
          ],
          formula: [
            `paths[${r}][${c}]`,
            `paths[${r - 1}][${c}] + paths[${r}][${c - 1}]`,
            `${above} + ${left}`,
            `${paths[r][c]}`,
          ],
        },
      );
    }
  const total = paths[rows - 1][columns - 1];
  const list = (down: number, right: number): string[] =>
    down + right === 0
      ? ['']
      : [
          ...(right ? list(down, right - 1).map((rest) => `→${rest}`) : []),
          ...(down ? list(down - 1, right).map((rest) => `↓${rest}`) : []),
        ];
  record(
    'end',
    `There ${total === 1 ? 'is' : 'are'} ${count(total, 'path')} from the top left to the bottom right.`,
    {
      picked: [[rows - 1, columns - 1]],
      solution: total <= 15 && rows + columns > 2 ? list(rows - 1, columns - 1) : [],
    },
  );
  return {
    heads: [{ name: '', labels: range(0, columns - 1) }],
    rows: range(0, rows - 1),
    solutionName: total <= 15 ? 'Every path' : '',
    steps,
  };
}

export function knapsackRun(weights: number[], values: number[], capacity: number): DpRun {
  const n = weights.length;
  const { table, steps, walk, picked, solution, record } = recorder(n + 1, capacity + 1);
  const best = table as number[][];
  best[0].fill(0);
  for (const row of best) row[0] = 0;
  record('start', 'With no items, or with no room in the bag, the best value is 0.');
  for (let i = 1; i <= n; i++) {
    const weight = weights[i - 1];
    const value = values[i - 1];
    for (let room = 1; room <= capacity; room++) {
      const leave = best[i - 1][room];
      if (weight > room) {
        best[i][room] = leave;
        record(
          'leave',
          `Item ${i} weighs ${weight} and there is only room for ${room}. It doesn't fit, so copy the ${leave} above.`,
          {
            at: [i, room],
            reads: [[i - 1, room]],
            chosen: [i - 1, room],
            formula: [`best[${i}][${room}]`, `best[${i - 1}][${room}]`, '', `${leave}`],
          },
        );
        continue;
      }
      const rest = room - weight;
      const take = value + best[i - 1][rest];
      best[i][room] = Math.max(leave, take);
      record(
        'fill',
        `Leave item ${i} and keep ${leave}, or take it: its value ${value}, plus ${
          best[i - 1][rest]
        } for the ${rest} of room left, is ${take}. ${take > leave ? 'Take it.' : 'Leave it.'}`,
        {
          at: [i, room],
          reads: [
            [i - 1, room],
            [i - 1, rest],
          ],
          chosen: [i - 1, take > leave ? rest : room],
          formula: [
            `best[${i}][${room}]`,
            `max(best[${i - 1}][${room}], ${value} + best[${i - 1}][${rest}])`,
            `max(${leave}, ${value} + ${best[i - 1][rest]})`,
            `${best[i][room]}`,
          ],
        },
      );
    }
  }
  let room = capacity;
  for (let i = n; i > 0; i--) {
    walk.push([i, room]);
    if (best[i][room] === best[i - 1][room]) {
      record('back-leave', `The cell above has the same value, so item ${i} isn't in the bag.`, {
        at: [i, room],
        reads: [[i - 1, room]],
      });
      continue;
    }
    picked.push([i, room]);
    solution.push(`Item ${i} (weight ${weights[i - 1]}, value ${values[i - 1]})`);
    record(
      'back-take',
      `The cell above has ${best[i - 1][room]}, not ${best[i][room]}, so item ${i} is in the bag. That leaves room for ${
        room - weights[i - 1]
      }.`,
      { at: [i, room], reads: [[i - 1, room]] },
    );
    room -= weights[i - 1];
  }
  record('end', `The best value that fits is ${best[n][capacity]}.`);
  return {
    heads: [{ name: 'Room', labels: range(0, capacity) }],
    rows: ['none', ...weights.map((weight, at) => `w ${weight}\nv ${values[at]}`)],
    solutionName: 'Items in the bag',
    steps,
  };
}

export function lcsRun(a: string, b: string): DpRun {
  const { table, steps, walk, picked, solution, record } = recorder(a.length + 1, b.length + 1);
  const length = table as number[][];
  length[0].fill(0);
  for (const row of length) row[0] = 0;
  record('start', 'An empty string has no letters in common with anything, so its cells are 0.');
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const above = length[i - 1][j];
      const left = length[i][j - 1];
      const corner = length[i - 1][j - 1];
      if (a[i - 1] === b[j - 1]) {
        length[i][j] = corner + 1;
        record(
          'match',
          `Both end in ${a[i - 1]}. Use it: 1 more than the ${corner} we had before both letters.`,
          {
            at: [i, j],
            reads: [[i - 1, j - 1]],
            chosen: [i - 1, j - 1],
            formula: [
              `length[${i}][${j}]`,
              `length[${i - 1}][${j - 1}] + 1`,
              `${corner} + 1`,
              `${corner + 1}`,
            ],
          },
        );
        continue;
      }
      length[i][j] = Math.max(above, left);
      record(
        'differ',
        `${a[i - 1]} and ${b[j - 1]} are different, so one of them goes. Without the ${
          a[i - 1]
        } we have ${above}, and without the ${b[j - 1]} we have ${left}. Keep the larger.`,
        {
          at: [i, j],
          reads: [
            [i - 1, j],
            [i, j - 1],
          ],
          chosen: above >= left ? [i - 1, j] : [i, j - 1],
          formula: [
            `length[${i}][${j}]`,
            `max(length[${i - 1}][${j}], length[${i}][${j - 1}])`,
            `max(${above}, ${left})`,
            `${length[i][j]}`,
          ],
        },
      );
    }
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    walk.push([i, j]);
    const at: Cell = [i, j];
    if (a[i - 1] === b[j - 1]) {
      picked.push(at);
      solution.unshift(a[i - 1]);
      record('take', `Both letters are ${a[i - 1]}, so it's in the answer. Go up and left.`, {
        at,
      });
      i -= 1;
      j -= 1;
    } else if (length[i - 1][j] >= length[i][j - 1]) {
      record(
        'up',
        `${a[i - 1]} and ${b[j - 1]} differ, and the ${length[i][j]} came from above. Go up.`,
        { at },
      );
      i -= 1;
    } else {
      record(
        'left',
        `${a[i - 1]} and ${b[j - 1]} differ, and the ${length[i][j]} came from the left. Go left.`,
        { at },
      );
      j -= 1;
    }
  }
  record(
    'end',
    solution.length
      ? `The longest common subsequence is ${solution.join('')}, with ${count(solution.length, 'letter')}.`
      : 'The two strings have no letters in common.',
  );
  return {
    heads: [{ name: '', labels: ['""', ...b.split('')] }],
    rows: ['""', ...a.split('')],
    solutionName: 'Letters in the answer',
    steps,
  };
}

export function editsRun(a: string, b: string): DpRun {
  const { table, steps, walk, picked, solution, record } = recorder(a.length + 1, b.length + 1);
  const edits = table as number[][];
  for (let i = 0; i <= a.length; i++) edits[i][0] = i;
  for (let j = 0; j <= b.length; j++) edits[0][j] = j;
  record(
    'start',
    'Down the left side, delete every letter to reach an empty string. Along the top, start empty and insert every letter.',
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const corner = edits[i - 1][j - 1];
      const above = edits[i - 1][j];
      const left = edits[i][j - 1];
      if (a[i - 1] === b[j - 1]) {
        edits[i][j] = corner;
        record(
          'match',
          `Both end in ${a[i - 1]}, so nothing changes. Copy the ${corner} from the corner.`,
          {
            at: [i, j],
            reads: [[i - 1, j - 1]],
            chosen: [i - 1, j - 1],
            formula: [`edits[${i}][${j}]`, `edits[${i - 1}][${j - 1}]`, '', `${corner}`],
          },
        );
        continue;
      }
      const best = Math.min(corner, above, left);
      edits[i][j] = 1 + best;
      const [edit, chosen]: [string, Cell] =
        corner === best
          ? [`replace ${a[i - 1]} with ${b[j - 1]}`, [i - 1, j - 1]]
          : above === best
            ? [`delete ${a[i - 1]}`, [i - 1, j]]
            : [`insert ${b[j - 1]}`, [i, j - 1]];
      record(
        'differ',
        `${a[i - 1]} and ${b[j - 1]} differ. Replacing costs 1 more than ${corner}, deleting 1 more than ${above} and inserting 1 more than ${left}. The cheapest is to ${edit}.`,
        {
          at: [i, j],
          reads: [
            [i - 1, j - 1],
            [i - 1, j],
            [i, j - 1],
          ],
          chosen,
          formula: [
            `edits[${i}][${j}]`,
            `1 + min(edits[${i - 1}][${j - 1}], edits[${i - 1}][${j}], edits[${i}][${j - 1}])`,
            `1 + min(${corner}, ${above}, ${left})`,
            `${edits[i][j]}`,
          ],
        },
      );
    }
  let i = a.length;
  let j = b.length;
  const make = (line: string, edit: string, up: number, back: number) => {
    picked.push([i, j]);
    solution.unshift(edit);
    record(line, `This cell is 1 more than the one it came from. The edit is: ${edit}.`, {
      at: [i, j],
    });
    i -= up;
    j -= back;
  };
  while (i > 0 || j > 0) {
    walk.push([i, j]);
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      record('keep', `Both letters are ${a[i - 1]}, so keep it. Go up and left.`, { at: [i, j] });
      i -= 1;
      j -= 1;
    } else if (i > 0 && j > 0 && edits[i][j] === edits[i - 1][j - 1] + 1)
      make('replace', `replace ${a[i - 1]} with ${b[j - 1]}`, 1, 1);
    else if (i > 0 && edits[i][j] === edits[i - 1][j] + 1)
      make('delete', `delete ${a[i - 1]}`, 1, 0);
    else make('insert', `insert ${b[j - 1]}`, 0, 1);
  }
  record(
    'end',
    `It takes ${count(edits[a.length][b.length], 'edit')} to turn ${a || 'an empty string'} into ${
      b || 'an empty string'
    }.`,
  );
  return {
    heads: [{ name: '', labels: ['""', ...b.split('')] }],
    rows: ['""', ...a.split('')],
    solutionName: 'Edits, from left to right',
    steps,
  };
}

export function increasingRun(nums: number[]): DpRun {
  const { table, steps, walk, picked, solution, record } = recorder(1, nums.length);
  const length = table[0] as number[];
  const cameFrom = nums.map(() => -1);
  length[0] = 1;
  record(
    'start',
    `Each cell is the longest run that ends at its number. ${nums[0]} is alone, so 1.`,
  );
  for (let i = 1; i < nums.length; i++) {
    const smaller = nums.flatMap((num, j) => (j < i && num < nums[i] ? [j] : []));
    length[i] = 1;
    for (const j of smaller)
      if (length[j] + 1 > length[i]) {
        length[i] = length[j] + 1;
        cameFrom[i] = j;
      }
    const from = cameFrom[i];
    record(
      smaller.length ? 'extend' : 'alone',
      smaller.length
        ? `${nums[i]} can follow any smaller number before it: ${either(
            Array.from(new Set(smaller.map((j) => nums[j]))),
          )}. The longest of those runs ends at ${nums[from]} and has ${length[from]}. Adding ${
            nums[i]
          } makes ${length[i]}.`
        : `Nothing before ${nums[i]} is smaller, so it starts a new run of 1.`,
      {
        at: [0, i],
        reads: smaller.map((j) => [0, j]),
        chosen: from < 0 ? undefined : [0, from],
        formula: smaller.length
          ? [
              `length[${i}]`,
              `1 + max(${smaller.map((j) => `length[${j}]`).join(', ')})`,
              `1 + max(${smaller.map((j) => length[j]).join(', ')})`,
              `${length[i]}`,
            ]
          : [`length[${i}]`, '1', '', '1'],
      },
    );
  }
  let i = length.indexOf(Math.max(...length));
  record('longest', `The largest cell is ${length[i]}, so the longest run ends at ${nums[i]}.`, {
    at: [0, i],
  });
  while (i !== -1) {
    walk.push([0, i]);
    picked.push([0, i]);
    solution.unshift(String(nums[i]));
    record(
      'take',
      cameFrom[i] < 0
        ? `Take ${nums[i]}. Its run started here, so we're done.`
        : `Take ${nums[i]}. Its run came from the ${nums[cameFrom[i]]}, so go there next.`,
      { at: [0, i] },
    );
    i = cameFrom[i];
  }
  record(
    'end',
    `The longest increasing subsequence is ${solution.join(', ')}, with ${count(solution.length, 'number')}.`,
  );
  return {
    heads: [
      { name: 'Index', labels: range(0, nums.length - 1) },
      { name: 'Number', labels: nums.map(String) },
    ],
    rows: ['Length'],
    solutionName: 'Numbers in the run',
    steps,
  };
}

const list = (text: string, what: string, most: number, least: number, highest: number) => {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const isGood = (part: string) =>
    /^-?\d+$/.test(part) && Number(part) >= least && Number(part) <= highest;
  if (!parts.length || parts.length > most || !parts.every(isGood))
    throw new Error(
      `Enter 1 to ${most} ${what}, whole numbers from ${least} to ${highest}, separated by commas.`,
    );
  return parts.map(Number);
};
const whole = (text: string, what: string, least: number, most: number) => {
  if (!/^\s*\d+\s*$/.test(text) || Number(text) < least || Number(text) > most)
    throw new Error(`Enter ${what} as a whole number from ${least} to ${most}.`);
  return Number(text);
};
const MAX_LETTERS = 14;
const word = (text: string) => {
  const letters = text.trim();
  if (letters.length > MAX_LETTERS || /[^\x21-\x7e]/.test(letters))
    throw new Error(`Use up to ${MAX_LETTERS} letters or digits in each word, with no spaces.`);
  return letters;
};

const pick = (least: number, most: number) =>
  least + Math.floor(Math.random() * (most - least + 1));
const several = (size: number, least: number, most: number) =>
  Array.from({ length: size }, () => pick(least, most)).join(', ');
const letters = (size: number, from: string) =>
  Array.from({ length: size }, () => from[pick(0, from.length - 1)]).join('');

export interface DpProblem {
  name: string;
  /** The name on its button. */
  short: string;
  question: string;
  /** What one cell of the table means. */
  cell: string;
  fields: string[];
  /** Values for the fields. The first one opens. */
  examples: string[][];
  random: () => string[];
  /** Throws an error with a message for the reader when the input is wrong. */
  run: (values: string[]) => DpRun;
}

export const dpProblems: Record<string, DpProblem> = {
  'climbing-stairs': {
    name: 'Climbing stairs',
    short: 'Climbing stairs',
    question: 'How many ways are there to climb the stairs, 1 or 2 at a time?',
    cell: 'ways[i] is how many ways there are to reach stair i.',
    fields: ['Number of stairs'],
    examples: [['6'], ['3'], ['12']],
    random: () => [String(pick(2, 15))],
    run: ([n]) => stairsRun(whole(n, 'the number of stairs', 1, 15)),
  },
  'house-robber': {
    name: 'House robber',
    short: 'House robber',
    question: 'What is the most you can take without robbing two houses next to each other?',
    cell: 'best[i] is the most you can take from the first i houses.',
    fields: ['Money in each house'],
    examples: [['2, 7, 9, 3, 1, 8'], ['2, 3, 5, 1'], ['5, 1, 1, 5, 9, 2, 6']],
    random: () => [several(pick(5, 9), 1, 20)],
    run: ([money]) => robberRun(list(money, 'amounts', 14, 0, 99)),
  },
  'coin-change': {
    name: 'Coin change (fewest coins)',
    short: 'Coin change',
    question: 'What is the smallest number of coins that adds up to the amount?',
    cell: 'fewest[a] is the fewest coins that add up to a.',
    fields: ['Coins', 'Amount'],
    examples: [
      ['1, 3, 4', '6'],
      ['1, 2, 5', '11'],
      ['3, 5', '7'],
    ],
    random: () => {
      const coins = Array.from(new Set([pick(1, 3), pick(3, 6), pick(5, 9)]));
      return [coins.sort((a, b) => a - b).join(', '), String(pick(8, 18))];
    },
    run: ([coins, amount]) =>
      coinsRun(
        Array.from(new Set(list(coins, 'coins', 6, 1, 30))),
        whole(amount, 'the amount', 0, 30),
      ),
  },
  'unique-paths': {
    name: 'Unique paths',
    short: 'Unique paths',
    question:
      'How many ways lead from the top left square to the bottom right, moving only right or down?',
    cell: 'paths[r][c] is how many ways there are to reach the square in row r, column c.',
    fields: ['Rows', 'Columns'],
    examples: [
      ['3', '5'],
      ['3', '3'],
      ['7', '7'],
    ],
    random: () => [String(pick(2, 8)), String(pick(2, 8))],
    run: ([rows, columns]) =>
      pathsRun(whole(rows, 'the rows', 1, 8), whole(columns, 'the columns', 1, 8)),
  },
  knapsack: {
    name: '0/1 knapsack',
    short: 'Knapsack',
    question: 'Which items are worth the most and still fit in the bag? You have one of each.',
    cell: 'best[i][room] is the best value from the first i items with that much room.',
    fields: ['Weights', 'Values', 'Capacity'],
    examples: [
      ['1, 3, 4, 5', '1, 4, 5, 7', '7'],
      ['2, 3, 4', '3, 4, 6', '6'],
      ['5, 4, 6, 3', '10, 40, 30, 50', '10'],
    ],
    random: () => {
      const size = pick(3, 5);
      return [several(size, 1, 6), several(size, 1, 12), String(pick(6, 12))];
    },
    run: ([weights, values, capacity]) => {
      const heavy = list(weights, 'weights', 8, 1, 20);
      const worth = list(values, 'values', 8, 0, 99);
      if (heavy.length !== worth.length)
        throw new Error(
          `Give every item a weight and a value. There are ${heavy.length} weights and ${worth.length} values.`,
        );
      return knapsackRun(heavy, worth, whole(capacity, 'the capacity', 1, 20));
    },
  },
  lcs: {
    name: 'Longest common subsequence (LCS)',
    short: 'LCS',
    question:
      'What is the longest run of letters that appears in both words in the same order, gaps allowed?',
    cell: 'length[i][j] is the longest match between the first i letters of one word and the first j of the other.',
    fields: ['First word', 'Second word'],
    examples: [
      ['ABCBDAB', 'BDCABA'],
      ['abcde', 'ace'],
      ['human', 'chimpanzee'],
    ],
    random: () => [letters(pick(5, 8), 'ABCD'), letters(pick(4, 7), 'ABCD')],
    run: ([a, b]) => lcsRun(word(a), word(b)),
  },
  'edit-distance': {
    name: 'Edit distance',
    short: 'Edit distance',
    question:
      'What is the fewest letters you must insert, delete or replace to turn one word into the other?',
    cell: 'edits[i][j] is the fewest edits that turn the first i letters of one word into the first j of the other.',
    fields: ['From', 'To'],
    examples: [
      ['horse', 'ros'],
      ['kitten', 'sitting'],
      ['intention', 'execution'],
    ],
    random: () => [letters(pick(4, 7), 'aelst'), letters(pick(4, 7), 'aelst')],
    run: ([a, b]) => editsRun(word(a), word(b)),
  },
  lis: {
    name: 'Longest increasing subsequence (LIS)',
    short: 'LIS',
    question: 'What is the longest run of numbers that keeps going up, gaps allowed?',
    cell: 'length[i] is the longest increasing run that ends at number i.',
    fields: ['Numbers'],
    examples: [['10, 9, 2, 5, 3, 7, 101, 18'], ['3, 1, 4, 1, 5, 9, 2, 6'], ['5, 4, 3, 2, 1']],
    random: () => [several(pick(6, 10), 1, 30)],
    run: ([nums]) => increasingRun(list(nums, 'numbers', 14, -99, 999)),
  },
};
