export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface PlanProblem {
  /** The LeetCode number, or a name for one of our own exercises. */
  id: string;
  name: string;
  level: Difficulty;
  /** 1 is asked everywhere, 2 comes next, 3 is for when you have time. */
  tier: 1 | 2 | 3;
  why: string;
  /** Our lesson, where you can solve it in the editor. */
  lesson?: string;
  /** Another page of ours that solves it. */
  path?: string;
}

export interface PlanTopic {
  id: string;
  name: string;
  /** Lessons for someone new to the topic. */
  lessons: { title: string; path: string; minutes: number }[];
  /** The short version, for someone who has seen it before. */
  refresher?: { title: string; path: string };
  /** Where to find more problems like these. */
  more: string;
  problems: PlanProblem[];
}

const problem = (
  id: number | string,
  name: string,
  level: Difficulty,
  tier: 1 | 2 | 3,
  why: string,
  ours: { lesson?: string; path?: string } = {},
): PlanProblem => ({ id: String(id), name, level, tier, why, ...ours });

/** In the order to learn them. Each one leans on the ones before it. */
export const planTopics: PlanTopic[] = [
  {
    id: 'arrays',
    name: 'Arrays and hash maps',
    lessons: [
      { title: 'Arrays', path: '/course/arrays', minutes: 20 },
      { title: 'Hash Tables', path: '/course/hash-tables', minutes: 25 },
    ],
    refresher: { title: 'Array questions and how to spot them', path: '/topics/arrays' },
    more: '/topics/hashtables',
    problems: [
      problem(1, 'Two Sum', 'Easy', 1, 'Remember what you have seen, and two loops become one.', {
        lesson: 'target-two-sum',
      }),
      problem(
        121,
        'Best Time to Buy and Sell Stock',
        'Easy',
        1,
        'One pass that carries the best so far.',
        {
          lesson: 'best-time-to-buy-and-sell-stock',
        },
      ),
      problem(
        49,
        'Group Anagrams',
        'Medium',
        1,
        'Finding the right key for a map is the whole problem.',
        {
          lesson: 'group-permutations-of-palindromes',
        },
      ),
      problem(
        238,
        'Product of Array Except Self',
        'Medium',
        1,
        'The slow answer is easy. The fast one takes thought.',
        {
          lesson: 'product-array',
        },
      ),
      problem(
        217,
        'Contains Duplicate',
        'Easy',
        2,
        'The plainest use of a set. Do it in five minutes.',
      ),
      problem(242, 'Valid Anagram', 'Easy', 2, 'Your first letter count.'),
      problem(
        53,
        'Maximum Subarray',
        'Medium',
        2,
        'When to keep a running total and when to drop it.',
      ),
      problem(128, 'Longest Consecutive Sequence', 'Medium', 2, 'A set lets you skip the sort.'),
      problem(
        54,
        'Spiral Matrix',
        'Medium',
        2,
        'Four edges that close in. Good practice for careful indexes.',
        {
          lesson: 'walk-a-matrix',
        },
      ),
      problem(36, 'Valid Sudoku', 'Medium', 3, 'Three kinds of groups, one pass.', {
        lesson: 'valid-sudoku-board',
      }),
      problem(48, 'Rotate Image', 'Medium', 3, 'Two easy steps that add up to a rotation.'),
      problem(73, 'Set Matrix Zeroes', 'Medium', 3, 'Use the grid itself to take notes.'),
      problem(41, 'First Missing Positive', 'Hard', 3, 'The array can be its own hash map.'),
    ],
  },
  {
    id: 'pointers',
    name: 'Two pointers',
    lessons: [{ title: 'Two pointers technique', path: '/patterns/two-pointers', minutes: 25 }],
    refresher: { title: 'Two pointers technique', path: '/patterns/two-pointers' },
    more: '/patterns/two-pointers#two-pointers-problems-to-practice',
    problems: [
      problem(
        167,
        'Two Sum II - Input Array Is Sorted',
        'Medium',
        1,
        'Sorted data means you can close in from both ends.',
      ),
      problem(
        15,
        '3Sum',
        'Medium',
        1,
        'Sort, fix one number, then close in. Skipping repeats is the hard part.',
      ),
      problem(
        11,
        'Container With Most Water',
        'Medium',
        1,
        'You have to explain why moving the shorter side is safe.',
      ),
      problem(
        125,
        'Valid Palindrome',
        'Easy',
        2,
        'Both ends move inward and skip what does not count.',
      ),
      problem(283, 'Move Zeroes', 'Easy', 2, 'One index reads and the other writes.'),
      problem(75, 'Sort Colors', 'Medium', 3, 'Three regions in one array.'),
      problem(
        42,
        'Trapping Rain Water',
        'Hard',
        3,
        'The best-known hard question for two pointers.',
      ),
    ],
  },
  {
    id: 'windows',
    name: 'Sliding window',
    lessons: [{ title: 'Sliding window algorithm', path: '/patterns/sliding-window', minutes: 25 }],
    refresher: { title: 'Sliding window algorithm', path: '/patterns/sliding-window' },
    more: '/patterns/sliding-window#sliding-window-problems-to-practice',
    problems: [
      problem(
        3,
        'Longest Substring Without Repeating Characters',
        'Medium',
        1,
        'The window question to know by heart.',
        {
          path: '/guides/longest-substring-without-repeating-characters',
        },
      ),
      problem(
        209,
        'Minimum Size Subarray Sum',
        'Medium',
        2,
        'The same window, but now you want it short.',
      ),
      problem(
        424,
        'Longest Repeating Character Replacement',
        'Medium',
        2,
        'A window that allows a few mistakes.',
      ),
      problem(
        567,
        'Permutation in String',
        'Medium',
        2,
        'A window of one fixed size, with letter counts.',
      ),
      problem(
        76,
        'Minimum Window Substring',
        'Hard',
        3,
        'Everything about windows in one problem.',
      ),
      problem(
        239,
        'Sliding Window Maximum',
        'Hard',
        3,
        'A window plus a queue that stays in order.',
      ),
    ],
  },
  {
    id: 'prefix',
    name: 'Prefix sums',
    lessons: [{ title: 'Prefix sums', path: '/patterns/prefix-sums', minutes: 20 }],
    refresher: { title: 'Prefix sums', path: '/patterns/prefix-sums' },
    more: '/patterns/prefix-sums#prefix-sum-problems-to-practice',
    problems: [
      problem(
        560,
        'Subarray Sum Equals K',
        'Medium',
        2,
        'The one people reach for a window on, and get wrong.',
      ),
      problem(
        303,
        'Range Sum Query - Immutable',
        'Easy',
        3,
        'The idea by itself, with nothing in the way.',
      ),
      problem(724, 'Find Pivot Index', 'Easy', 3, 'Left sum against right sum, in one pass.'),
    ],
  },
  {
    id: 'stacks',
    name: 'Stacks',
    lessons: [{ title: 'Stacks', path: '/course/stacks', minutes: 20 }],
    refresher: { title: 'Stack and queue questions', path: '/topics/stacks-and-queues' },
    more: '/patterns/monotonic-stack#monotonic-stack-problems-to-practice',
    problems: [
      problem(
        20,
        'Valid Parentheses',
        'Easy',
        1,
        'The last thing opened is the first thing closed.',
        {
          lesson: 'valid-brackets',
        },
      ),
      problem(155, 'Min Stack', 'Medium', 1, 'Store something extra beside each value.', {
        lesson: 'max-min-stack',
      }),
      problem(
        739,
        'Daily Temperatures',
        'Medium',
        2,
        'A stack of days still waiting for an answer.',
      ),
      problem(
        150,
        'Evaluate Reverse Polish Notation',
        'Medium',
        2,
        'Short, and good for catching mixed-up operands.',
      ),
      problem(
        394,
        'Decode String',
        'Medium',
        3,
        'Brackets inside brackets, with something to build.',
      ),
      problem(
        84,
        'Largest Rectangle in Histogram',
        'Hard',
        3,
        'Daily Temperatures, looking both ways.',
      ),
    ],
  },
  {
    id: 'search',
    name: 'Binary search',
    lessons: [
      {
        title: 'Searching and Binary Search',
        path: '/course/searching-and-binary-search',
        minutes: 25,
      },
    ],
    refresher: { title: 'Binary search template', path: '/patterns/binary-search' },
    more: '/patterns/binary-search#binary-search-problems-to-practice',
    problems: [
      problem(
        278,
        'First Bad Version',
        'Easy',
        1,
        'Finding the first of something, in its plainest form.',
        {
          lesson: 'first-bad-version',
        },
      ),
      problem(
        33,
        'Search in Rotated Sorted Array',
        'Medium',
        1,
        'One half is always in order. Find out which.',
        {
          lesson: 'shifted-search',
        },
      ),
      problem(704, 'Binary Search', 'Easy', 2, 'Write it from memory, with no off-by-one.'),
      problem(
        153,
        'Find Minimum in Rotated Sorted Array',
        'Medium',
        2,
        'Shorter than the search, and easier to get wrong.',
      ),
      problem(
        875,
        'Koko Eating Bananas',
        'Medium',
        2,
        'Search for an answer when there is no array to search.',
      ),
      problem(
        240,
        'Search a 2D Matrix II',
        'Medium',
        3,
        'Start in a corner and every step rules out a line.',
        {
          lesson: 'sorted-matrix-search',
        },
      ),
      problem(
        34,
        'Find First and Last Position of Element in Sorted Array',
        'Medium',
        3,
        'The same search twice, with one sign changed.',
      ),
      problem(
        981,
        'Time Based Key-Value Store',
        'Medium',
        3,
        'A map of lists, each one searched by time.',
      ),
      problem(
        4,
        'Median of Two Sorted Arrays',
        'Hard',
        3,
        'The hardest binary search on this list.',
      ),
    ],
  },
  {
    id: 'lists',
    name: 'Linked lists',
    lessons: [{ title: 'Linked Lists', path: '/course/linked-lists', minutes: 25 }],
    refresher: { title: 'Linked list questions', path: '/topics/linked-lists' },
    more: '/topics/linked-lists',
    problems: [
      problem(
        206,
        'Reverse Linked List',
        'Easy',
        1,
        'Many other list questions contain this one.',
        {
          lesson: 'reverse-a-linked-list',
        },
      ),
      problem(
        21,
        'Merge Two Sorted Lists',
        'Easy',
        1,
        'A dummy node saves you from special cases.',
        {
          lesson: 'combine-blockchains',
        },
      ),
      problem(141, 'Linked List Cycle', 'Easy', 1, 'Slow and fast pointers, in a few lines.'),
      problem(
        19,
        'Remove Nth Node From End of List',
        'Medium',
        2,
        'Two pointers a fixed distance apart.',
        {
          lesson: 'mirror-delete',
        },
      ),
      problem(146, 'LRU Cache', 'Medium', 2, 'A map and a linked list working together.'),
      problem(
        143,
        'Reorder List',
        'Medium',
        2,
        'Find the middle, reverse, merge. Three problems in one.',
      ),
      problem(2, 'Add Two Numbers', 'Medium', 3, 'Carrying a digit, one node at a time.'),
      problem(
        138,
        'Copy List with Random Pointer',
        'Medium',
        3,
        'A map from each old node to its copy.',
      ),
      problem(25, 'Reverse Nodes in k-Group', 'Hard', 3, 'Reversing a list, with careful joins.'),
    ],
  },
  {
    id: 'trees',
    name: 'Trees',
    lessons: [
      { title: 'Recursion', path: '/course/recursion', minutes: 25 },
      { title: 'Trees', path: '/course/trees', minutes: 20 },
      { title: 'Binary Search Trees', path: '/course/binary-search-trees', minutes: 20 },
    ],
    refresher: { title: 'Tree questions and how to walk them', path: '/topics/trees' },
    more: '/topics/trees',
    problems: [
      problem(
        104,
        'Maximum Depth of Binary Tree',
        'Easy',
        1,
        'Ask both children, then add one. Most tree answers look like this.',
        {
          lesson: 'binary-tree-max-depth',
        },
      ),
      problem(
        98,
        'Validate Binary Search Tree',
        'Medium',
        1,
        'Pass the limits down. Checking only the children is the classic bug.',
        {
          lesson: 'binary-search-tree-validate',
        },
      ),
      problem(102, 'Binary Tree Level Order Traversal', 'Medium', 1, 'A queue, one row at a time.'),
      problem(
        236,
        'Lowest Common Ancestor of a Binary Tree',
        'Medium',
        1,
        'What a recursive call returns is the whole trick.',
        {
          lesson: 'closest-common-ancestor-in-binary-tree',
        },
      ),
      problem(226, 'Invert Binary Tree', 'Easy', 2, 'Trust the recursion and it is very short.'),
      problem(543, 'Diameter of Binary Tree', 'Easy', 2, 'Return one thing and record another.'),
      problem(
        230,
        'Kth Smallest Element in a BST',
        'Medium',
        2,
        'In order means sorted, for free.',
      ),
      problem(
        199,
        'Binary Tree Right Side View',
        'Medium',
        2,
        'Level order with one line changed.',
      ),
      problem(572, 'Subtree of Another Tree', 'Easy', 3, 'One recursion that calls another.'),
      problem(
        105,
        'Construct Binary Tree from Preorder and Inorder Traversal',
        'Medium',
        3,
        'Shows whether you know what each order means.',
      ),
      problem(
        124,
        'Binary Tree Maximum Path Sum',
        'Hard',
        3,
        'Diameter, with values that can be negative.',
      ),
      problem(
        297,
        'Serialize and Deserialize Binary Tree',
        'Hard',
        3,
        'Write a tree down and read it back.',
      ),
    ],
  },
  {
    id: 'heaps',
    name: 'Heaps',
    lessons: [
      {
        title: 'Heaps and priority queues',
        path: '/patterns/heaps-and-priority-queues',
        minutes: 25,
      },
    ],
    refresher: { title: 'Heaps and priority queues', path: '/patterns/heaps-and-priority-queues' },
    more: '/patterns/heaps-and-priority-queues#heap-problems-on-leetcode',
    problems: [
      problem(
        215,
        'Kth Largest Element in an Array',
        'Medium',
        1,
        'Keep only the best k. Every "top k" question starts here.',
      ),
      problem(347, 'Top K Frequent Elements', 'Medium', 2, 'Count first, then keep the best k.'),
      problem(
        973,
        'K Closest Points to Origin',
        'Medium',
        2,
        'The same heap with a different score.',
      ),
      problem(
        621,
        'Task Scheduler',
        'Medium',
        3,
        'Always do the most common task you are allowed to.',
      ),
      problem(23, 'Merge k Sorted Lists', 'Hard', 3, 'A heap of the front nodes.'),
      problem(295, 'Find Median from Data Stream', 'Hard', 3, 'Two heaps that meet in the middle.'),
    ],
  },
  {
    id: 'graphs',
    name: 'Graphs',
    lessons: [
      { title: 'Graphs', path: '/course/graphs', minutes: 20 },
      { title: 'Breadth-First Search', path: '/course/breadth-first-search', minutes: 20 },
      { title: 'Depth-First Search', path: '/course/depth-first-search', minutes: 20 },
    ],
    refresher: { title: 'BFS vs. DFS', path: '/guides/bfs-vs-dfs' },
    more: '/topics/graphs',
    problems: [
      problem(
        200,
        'Number of Islands',
        'Medium',
        1,
        'A grid is a graph. Many grid questions are this one in disguise.',
        {
          lesson: 'count-islands',
        },
      ),
      problem(207, 'Course Schedule', 'Medium', 1, 'Put things in order, and spot a loop.'),
      problem(994, 'Rotting Oranges', 'Medium', 1, 'BFS from many starting points at once.'),
      problem(
        'shortest-path',
        'Shortest Path in an Unweighted Graph',
        'Medium',
        2,
        'BFS, plus a note of where you came from.',
        {
          lesson: 'pilot-a-rocket',
        },
      ),
      problem(133, 'Clone Graph', 'Medium', 2, 'A map of what you have already copied.'),
      problem(
        417,
        'Pacific Atlantic Water Flow',
        'Medium',
        2,
        'Easier when you start from the sea.',
      ),
      problem(210, 'Course Schedule II', 'Medium', 3, 'Course Schedule, and now return the order.'),
      problem(743, 'Network Delay Time', 'Medium', 3, 'Dijkstra, when edges have different costs.'),
      problem(127, 'Word Ladder', 'Hard', 3, 'You have to notice that it is a graph.'),
    ],
  },
  {
    id: 'intervals',
    name: 'Intervals and greedy',
    lessons: [
      { title: 'Greedy algorithm examples', path: '/patterns/greedy-algorithms', minutes: 20 },
    ],
    refresher: { title: 'Greedy algorithm examples', path: '/patterns/greedy-algorithms' },
    more: '/patterns/greedy-algorithms#greedy-problems-to-practice',
    problems: [
      problem(56, 'Merge Intervals', 'Medium', 1, 'Sort first, and the overlaps are neighbors.', {
        lesson: 'interview-scheduler',
      }),
      problem(55, 'Jump Game', 'Medium', 2, 'Track how far you can get. No search needed.'),
      problem(57, 'Insert Interval', 'Medium', 2, 'Before, overlapping, after.'),
      problem(
        435,
        'Non-overlapping Intervals',
        'Medium',
        3,
        'Why you sort by the end and not the start.',
      ),
      problem(
        134,
        'Gas Station',
        'Medium',
        3,
        'A short answer that is hard to explain. Explain it.',
      ),
    ],
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    lessons: [{ title: 'Backtracking algorithm', path: '/patterns/backtracking', minutes: 25 }],
    refresher: { title: 'Backtracking algorithm', path: '/patterns/backtracking' },
    more: '/patterns/backtracking#backtracking-problems-on-leetcode',
    problems: [
      problem(46, 'Permutations', 'Medium', 1, 'Choose, go deeper, undo.', {
        lesson: 'generate-all-permutations',
      }),
      problem(78, 'Subsets', 'Medium', 1, 'Take it or leave it, for every item.'),
      problem(39, 'Combination Sum', 'Medium', 2, 'The same steps, with a target to stop at.'),
      problem(79, 'Word Search', 'Medium', 2, 'Backtracking on a grid.'),
      problem(
        17,
        'Letter Combinations of a Phone Number',
        'Medium',
        3,
        'A gentle one to do out loud.',
      ),
      problem(131, 'Palindrome Partitioning', 'Medium', 3, 'Cut, check, go deeper.'),
      problem(51, 'N-Queens', 'Hard', 3, 'Rule out bad choices early.'),
    ],
  },
  {
    id: 'dp',
    name: 'Dynamic programming',
    lessons: [
      { title: 'Dynamic Programming', path: '/course/dynamic-programming', minutes: 25 },
      { title: 'Memoization', path: '/course/memoization', minutes: 20 },
    ],
    refresher: { title: 'Dynamic programming patterns', path: '/patterns/dynamic-programming' },
    more: '/patterns/dynamic-programming#leetcode-problems-by-pattern',
    problems: [
      problem(70, 'Climbing Stairs', 'Easy', 1, 'The gentlest one there is. Get the idea here.', {
        lesson: 'three-moves',
      }),
      problem(
        198,
        'House Robber',
        'Medium',
        1,
        'Take it or skip it, which is behind many of these.',
        {
          lesson: 'steal-packages',
        },
      ),
      problem(
        322,
        'Coin Change',
        'Medium',
        1,
        'Why grabbing the largest coin fails, and what works.',
        {
          lesson: 'vending-machine',
        },
      ),
      problem(62, 'Unique Paths', 'Medium', 2, 'Your first table with two directions.'),
      problem(
        139,
        'Word Break',
        'Medium',
        2,
        'Can the first part be split? Then look at the rest.',
      ),
      problem(
        300,
        'Longest Increasing Subsequence',
        'Medium',
        2,
        'Look back at every shorter answer.',
      ),
      problem(
        1143,
        'Longest Common Subsequence',
        'Medium',
        2,
        'The model for every question about two strings.',
      ),
      problem(213, 'House Robber II', 'Medium', 3, 'House Robber in a circle. Run it twice.'),
      problem(
        416,
        'Partition Equal Subset Sum',
        'Medium',
        3,
        'Each number once: the knapsack problem.',
      ),
      problem(91, 'Decode Ways', 'Medium', 3, 'Climbing Stairs with rules, and zeros to trip on.'),
      problem(
        152,
        'Maximum Product Subarray',
        'Medium',
        3,
        'Keep the smallest too, because signs flip.',
      ),
      problem(72, 'Edit Distance', 'Medium', 3, 'Two strings and three choices at each step.'),
    ],
  },
  {
    id: 'tries',
    name: 'Tries and union-find',
    lessons: [
      { title: 'Trie data structure', path: '/patterns/tries', minutes: 20 },
      { title: 'Union-find', path: '/patterns/union-find', minutes: 20 },
    ],
    refresher: { title: 'Union-find', path: '/patterns/union-find' },
    more: '/patterns/tries#trie-problems-on-leetcode',
    problems: [
      problem(
        208,
        'Implement Trie (Prefix Tree)',
        'Medium',
        2,
        'Short to write once you have drawn one.',
      ),
      problem(684, 'Redundant Connection', 'Medium', 3, 'Union-find in its plainest form.'),
      problem(
        211,
        'Design Add and Search Words Data Structure',
        'Medium',
        3,
        'A trie with a wildcard.',
      ),
      problem(212, 'Word Search II', 'Hard', 3, 'A trie turns many searches into one.'),
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript questions',
    lessons: [
      { title: 'The event loop explained', path: '/guides/javascript-event-loop', minutes: 25 },
      { title: 'Closures explained', path: '/guides/javascript-closures', minutes: 25 },
    ],
    refresher: { title: '60 output questions', path: '/tools/javascript-output-questions' },
    more: '/topics/javascript',
    problems: [
      problem(
        'debounce',
        'Implement debounce',
        'Medium',
        1,
        'The classic "write this function" question for frontend jobs.',
        {
          lesson: 'debounce',
        },
      ),
      problem('throttle', 'Implement throttle', 'Medium', 1, 'Know how it differs from debounce.', {
        lesson: 'throttle',
      }),
      problem(
        'this',
        "Fix 'this'",
        'Easy',
        1,
        'Lost `this` in a callback, and three ways to repair it.',
        {
          lesson: 'fix-this',
        },
      ),
      problem(
        'promise-all',
        'Implement Promise.all',
        'Medium',
        1,
        'Order, counting and the empty list.',
        {
          path: '/guides/implement-promise-all',
        },
      ),
      problem(
        'array-methods',
        'Implement array methods',
        'Easy',
        2,
        'Write map and filter yourself.',
        {
          lesson: 'array-methods',
        },
      ),
      problem('event-emitter', 'Event emitter', 'Medium', 2, 'Subscribe, publish, unsubscribe.', {
        lesson: 'pub-sub-and-event-driven-programming',
      }),
      problem(
        'deep-clone',
        'Deep clone',
        'Medium',
        2,
        'Nested objects, arrays, and loops back to the start.',
        {
          path: '/guides/javascript-deep-clone',
        },
      ),
      problem('flatten', 'Flatten an array', 'Easy', 2, 'With recursion, then without.', {
        path: '/guides/javascript-flatten-arrays',
      }),
      problem(
        'promise',
        'Build a promise',
        'Hard',
        3,
        'Build one and `then` stops being a mystery.',
        {
          lesson: 'build-a-javascript-promise',
        },
      ),
      problem('currying', 'Currying', 'Medium', 3, 'Closures and argument counting.', {
        path: '/guides/javascript-currying',
      }),
      problem('memoize', 'Memoize a function', 'Medium', 3, 'What makes a good cache key?', {
        path: '/guides/javascript-memoization',
      }),
    ],
  },
];

export const planLevels = {
  new: {
    name: 'New to this',
    help: 'Data structures are new, or years ago',
    minutes: { Easy: 35, Medium: 50, Hard: 60 },
  },
  rusty: {
    name: 'Rusty',
    help: 'You learned them once and need them back',
    minutes: { Easy: 25, Medium: 40, Hard: 55 },
  },
  ready: {
    name: 'Ready to practice',
    help: 'You can solve easy problems without help',
    minutes: { Easy: 20, Medium: 30, Hard: 45 },
  },
};
export type PlanLevel = keyof typeof planLevels;

export const planLanguages = [
  'python',
  'java',
  'cpp',
  'javascript',
  'typescript',
  'csharp',
  'go',
  'kotlin',
  'swift',
  'rust',
];

export interface PlanOptions {
  /** The first day, as 2026-12-31. */
  start: string;
  /** Days from the first day to the interview, which is not a study day. */
  days: number;
  hoursPerWeek: number;
  /** 0 is Sunday. */
  weekdays: number[];
  level: PlanLevel;
  language: string;
  skip: string[];
  /** Tasks already done when the plan was moved, so they aren't planned again. */
  finished: string[];
}

export interface PlanTask {
  /** Stays the same when the plan changes, so a tick is never lost. */
  id: string;
  kind: 'read' | 'solve' | 'redo' | 'mock' | 'rest';
  title: string;
  note: string;
  minutes: number;
  path?: string;
  topic?: string;
  problem?: PlanProblem;
}
export interface PlanDay {
  date: string;
  week: number;
  title: string;
  minutes: number;
  tasks: PlanTask[];
}
export interface StudyPlan {
  options: PlanOptions;
  days: PlanDay[];
  weeks: number;
  problems: PlanProblem[];
  /** Topics you asked for that didn't fit. */
  missing: PlanTopic[];
}

export const planLimits = { days: 180, hours: 40 };

const DAY = 86400000;
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
export const isDate = (date: unknown): date is string =>
  typeof date === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
  addDays(date, 0) === date;

export const defaultPlanOptions: PlanOptions = {
  // A Monday. The page replaces it with today as soon as it knows what today is.
  start: '2026-01-05',
  days: 21,
  hoursPerWeek: 10,
  weekdays: [1, 2, 3, 4, 5, 6],
  level: 'rusty',
  language: 'python',
  skip: ['javascript'],
  finished: [],
};

const solveTask = (item: PlanProblem, topic: PlanTopic, level: PlanLevel): PlanTask => ({
  id: `solve:${item.id}`,
  kind: 'solve',
  title: item.name,
  note: item.why,
  minutes: planLevels[level].minutes[item.level],
  path: item.lesson ? `/course/${item.lesson}` : item.path,
  topic: topic.id,
  problem: item,
});

/** What to read before a topic's first problem. */
const readTasks = (topic: PlanTopic, level: PlanLevel): PlanTask[] => {
  const pages =
    level === 'new'
      ? topic.lessons
      : level === 'rusty' && topic.refresher
        ? [{ ...topic.refresher, minutes: 15 }]
        : [];
  return pages.map(({ title, path, minutes }) => ({
    id: `read:${path}`,
    kind: 'read',
    title,
    note: 'Read it, close it, and say the idea back in your own words.',
    minutes,
    path,
    topic: topic.id,
  }));
};

const firstDayTasks = (options: PlanOptions): PlanTask[] => [
  {
    id: `read:/interview-prep/${options.language}`,
    kind: 'read',
    title: 'Cheat sheet for your language',
    note: 'Lists, maps, sorting and strings. Keep it open this week.',
    minutes: 15,
    path: `/interview-prep/${options.language}`,
  },
  ...(options.level === 'ready'
    ? []
    : [
        {
          id: 'read:big-o',
          kind: 'read' as const,
          title: options.level === 'new' ? 'Big O notation' : 'How to calculate time complexity',
          note: 'From now on, say what every answer costs.',
          minutes: options.level === 'new' ? 30 : 15,
          path:
            options.level === 'new'
              ? '/course/big-o-time-and-space-complexity'
              : '/guides/how-to-calculate-time-complexity',
        },
      ]),
];

/** Which topics to keep when there isn't time for all of them. */
const mostUseful = [
  'javascript',
  'arrays',
  'pointers',
  'trees',
  'graphs',
  'windows',
  'search',
  'stacks',
  'dp',
  'lists',
  'heaps',
  'backtracking',
  'intervals',
  'prefix',
  'tries',
];

/** The most useful problem first, one from each topic before a second from any. */
const inOrderOfUse = (options: PlanOptions, topics: PlanTopic[]) => {
  const ranked = topics.flatMap((topic) => {
    const seen: Record<number, number> = {};
    return topic.problems.map((item) => {
      // Someone who is ready skips most warm-ups. Someone new skips the hard ones.
      const tier = options.level === 'ready' && item.level === 'Easy' ? item.tier + 1 : item.tier;
      seen[tier] = (seen[tier] || 0) + 1;
      return { item, rank: tier * 10000 + seen[tier] * 100 + mostUseful.indexOf(topic.id) };
    });
  });
  return ranked
    .filter(({ item }) => !(options.level === 'new' && item.level === 'Hard'))
    .filter(({ item }) => !options.finished.includes(`solve:${item.id}`))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
};

const REDO_MINUTES = 15;
const MOCK_MINUTES = 45;
/** With less than this many minutes in total, solving beats reading. */
const SHORT_PLAN = 240;

const redoTask = ({ problem: item, topic, path }: PlanTask, turn: number): PlanTask => ({
  id: `redo:${item!.id}:${turn}`,
  kind: 'redo',
  title: item!.name,
  note: 'Again, from an empty editor.',
  minutes: REDO_MINUTES,
  path,
  topic,
  problem: item,
});

const mockTask = (count: number): PlanTask => ({
  id: `mock:${count}`,
  kind: 'mock',
  title: 'Mock interview',
  note: "One problem you haven't seen, out loud, with a timer. Then score yourself.",
  minutes: MOCK_MINUTES,
  path: '/tools/mock-coding-interview',
});

const listNames = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/** Lays the chosen problems out over the days. Says whether they all fit. */
const layOut = (
  options: PlanOptions,
  topics: PlanTopic[],
  chosen: Set<PlanProblem>,
): { days: PlanDay[]; fits: boolean } => {
  const dates = Array.from({ length: options.days }, (_, at) => addDays(options.start, at)).filter(
    (date) => options.weekdays.includes(weekday(date)),
  );
  const weekOf = (date: string) => Math.floor(daysBetween(options.start, date) / 7) + 1;
  const daily = (options.hoursPerWeek * 60) / options.weekdays.length;
  const isShort = daily * dates.length < SHORT_PLAN;
  const waiting = [
    ...(isShort ? [] : firstDayTasks(options)),
    ...topics.flatMap((topic) => {
      const solve = topic.problems.filter((item) => chosen.has(item));
      return solve.length
        ? [
            ...(isShort ? [] : readTasks(topic, options.level)),
            ...solve.map((item) => solveTask(item, topic, options.level)),
          ]
        : [];
    }),
  ].filter((task) => !options.finished.includes(task.id));

  // With time to spare, new problems are spread over the first 80% of the days.
  const newMinutes = waiting.reduce((sum, task) => sum + task.minutes, 0);
  const newPerDay = Math.max(40, newMinutes / Math.max(1, dates.length * 0.8 - options.days / 7));

  // What has been solved and could be tried again, with the day it was last seen.
  const solved = topics
    .flatMap((topic) => topic.problems.map((item) => solveTask(item, topic, options.level)))
    .filter((task) => options.finished.includes(task.id))
    .map((task) => ({ task, day: -7, turns: 0 }));
  const redo = (day: number, wait: number, count: number) =>
    solved
      .filter((item) => day - item.day >= wait && item.turns < 2)
      // The ones redone least come first, then the ones seen longest ago.
      .sort((a, b) => a.turns - b.turns || a.day - b.day)
      .slice(0, Math.max(0, count))
      .map((item) => {
        item.day = day;
        item.turns += 1;
        return redoTask(item.task, item.turns);
      });

  let mocks = 0;
  const days = dates.map((date, at): PlanDay => {
    const isLast = at === dates.length - 1 && dates.length >= 3;
    const week = weekOf(date);
    const next = dates[at + 1];
    // The final day is for resting, so the last mock interview goes on the day before it.
    const endsWeek =
      !isLast &&
      dates.length >= 4 &&
      at >= 2 &&
      (at === dates.length - 2 || (weekOf(next) !== week && at < dates.length - 3));
    const tasks: PlanTask[] = [];
    const used = () => tasks.reduce((sum, task) => sum + task.minutes, 0);
    const room = () => daily - used();

    if (isLast) {
      tasks.push(...redo(at, 0, 2), {
        id: 'rest:last-day',
        kind: 'rest',
        title: 'Read your notes, then stop',
        note: 'Nothing new today. Check the time, the link and your setup, and get some sleep.',
        minutes: 15,
      });
    } else if (endsWeek) {
      const isTooSoon = options.level === 'new' && week === 1 && at !== dates.length - 2;
      mocks += isTooSoon ? 0 : 1;
      tasks.push(
        isTooSoon
          ? {
              id: 'read:/guides/explain-your-interview-solution',
              kind: 'read',
              title: 'How to explain your solution',
              note: "Then explain one of this week's problems out loud, start to finish.",
              minutes: 30,
              path: '/guides/explain-your-interview-solution',
            }
          : mockTask(mocks),
      );
      tasks.push(...redo(at, 1, Math.min(5, Math.max(1, Math.round(room() / REDO_MINUTES)))));
    } else {
      if (daily >= 60) tasks.push(...redo(at, 3, 1));
      const limit = Math.min(daily, used() + newPerDay);
      while (waiting.length && (!tasks.length || used() + waiting[0].minutes <= limit + 10)) {
        const task = waiting.shift()!;
        tasks.push(task);
        if (task.kind === 'solve') solved.push({ task, day: at, turns: 0 });
      }
      // More time than problems: practice what you have.
      if (!waiting.length && room() >= MOCK_MINUTES && at % 2) {
        mocks += 1;
        tasks.push(mockTask(mocks));
      }
      const spare = Math.floor(room() / REDO_MINUTES);
      tasks.push(...redo(at, waiting.length ? 3 : 1, Math.min(waiting.length ? 2 : 4, spare)));
      // Months of study can use up every problem twice.
      if (!tasks.length) {
        mocks += 1;
        tasks.push(mockTask(mocks));
      }
    }
    const names = topics
      .filter((topic) => tasks.some((task) => task.kind !== 'redo' && task.topic === topic.id))
      .map(({ name }) => name);
    return {
      date,
      week,
      title: isLast
        ? 'Last study day'
        : endsWeek
          ? 'Review day'
          : listNames(names) ||
            (tasks.some(({ kind }) => kind === 'read') ? 'Getting started' : 'Practice'),
      minutes: used(),
      tasks,
    };
  });
  return { days, fits: waiting.length === 0 };
};

/** Throws an error that says what to change. */
export function checkPlanOptions(value: unknown): PlanOptions {
  const options = { ...defaultPlanOptions, ...(value as PlanOptions) };
  const { start, days, hoursPerWeek, weekdays, level, language, skip, finished } = options;
  if (!isDate(start) || !Number.isInteger(days))
    throw new Error('Choose the date of your interview.');
  if (days < 1) throw new Error('Choose a date after today.');
  if (days > planLimits.days)
    throw new Error('Choose a date in the next six months. Further away, start with the course.');
  if (!(hoursPerWeek >= 1 && hoursPerWeek <= planLimits.hours))
    throw new Error(`Choose from 1 to ${planLimits.hours} hours a week.`);
  const isList = (list: unknown): list is unknown[] => Array.isArray(list);
  if (!isList(weekdays) || !isList(skip) || !isList(finished)) throw new Error('Unknown plan.');
  if (!(level in planLevels) || !planLanguages.includes(language)) throw new Error('Unknown plan.');
  const studyDays = [0, 1, 2, 3, 4, 5, 6].filter((day) => weekdays.includes(day));
  if (!studyDays.length) throw new Error('Choose at least one day to study.');
  const checked = {
    start,
    days,
    hoursPerWeek,
    weekdays: studyDays,
    level,
    language,
    skip: planTopics.map(({ id }) => id).filter((id) => skip.includes(id)),
    finished: finished.filter((id) => typeof id === 'string'),
  };
  if (checked.skip.length === planTopics.length) throw new Error('Keep at least one topic.');
  if (
    !Array.from({ length: Math.min(7, days) }, (_, at) => weekday(addDays(start, at))).some((day) =>
      studyDays.includes(day),
    )
  )
    throw new Error('None of your study days come before the interview. Add another day.');
  return checked;
}

/** Takes as many problems as fit in the time, most useful first. */
export function buildStudyPlan(input: PlanOptions): StudyPlan {
  const options = checkPlanOptions(input);
  const topics = planTopics.filter(({ id }) => !options.skip.includes(id));
  const candidates = inOrderOfUse(options, topics);
  let count = candidates.length;
  let layout = layOut(options, topics, new Set(candidates));
  while (!layout.fits && count > 0) {
    count -= 1;
    layout = layOut(options, topics, new Set(candidates.slice(0, count)));
  }
  const problems = candidates.slice(0, count);
  return {
    options,
    days: layout.days,
    weeks: layout.days[layout.days.length - 1].week,
    problems,
    missing: topics.filter(
      (topic) =>
        !topic.problems.some(
          (item) => problems.includes(item) || options.finished.includes(`solve:${item.id}`),
        ),
    ),
  };
}
