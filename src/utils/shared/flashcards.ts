import { templateCards } from './flashcardTemplates';

export interface Flashcard {
  /** Browsers save the next review of a card under its id, so an id never changes. */
  id: string;
  deck: string;
  front: string;
  back: string[];
  code?: Record<string, string>;
  link?: { href: string; title: string };
}

const patterns: Omit<Flashcard, 'deck'>[] = [
  {
    id: 'sorted-pair',
    front: 'The array is sorted, and you need two numbers that add up to a target.',
    back: [
      'Two pointers, one at each end. Sum too small: move the left one. Too big: move the right one.',
      'O(n) time and O(1) space.',
    ],
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  },
  {
    id: 'pattern-two-sum',
    front: 'The array is not sorted, and you need two numbers that add up to a target.',
    back: [
      'Hash map. For each number, look up the target minus that number, then store the number with its position.',
      'O(n) time on average and O(n) space.',
    ],
    link: { href: '/course/target-two-sum/walkthrough', title: 'Two Sum solution' },
  },
  {
    id: 'pattern-three-sum',
    front: 'Find every set of three numbers that adds up to 0, without repeats.',
    back: [
      'Sort. Fix one number, then run two pointers over the part to its right. Skip equal neighbors to avoid repeats.',
      'O(n²) time.',
    ],
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  },
  {
    id: 'pattern-in-place',
    front: 'Remove or move items inside an array, without a second array.',
    back: [
      'Two pointers going the same way. One reads every item, and the other marks where the next item to keep goes.',
      'O(n) time and O(1) space.',
    ],
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  },
  {
    id: 'unique-window',
    front:
      'The longest part of a string or array that follows a rule, such as “no repeated letter”.',
    back: [
      'Sliding window. Move the right end one step at a time. While the rule is broken, move the left end.',
      'O(n) time, because each end only moves forward.',
    ],
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  },
  {
    id: 'pattern-shortest-window',
    front:
      'The shortest run of neighbors whose sum is at least a target. All numbers are positive.',
    back: [
      'Sliding window. Grow it until the sum is big enough. Then shrink it from the left while it still is, and keep the shortest length you see.',
      'It needs positive numbers, so that shrinking always lowers the sum.',
    ],
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  },
  {
    id: 'signed-subarray',
    front: 'Count the runs of neighbors that add up to exactly k. Numbers can be negative.',
    back: [
      'Prefix sums with a hash map. At each position, count the earlier totals that equal the current total minus k.',
      'Start the map with one total of 0. O(n) time on average.',
    ],
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  },
  {
    id: 'static-ranges',
    front: 'Many questions about the sum between two positions, and the array never changes.',
    back: [
      'Prefix sums. Store the total of the first i numbers for every i. A range is one total minus another.',
      'O(n) once, then O(1) for each question.',
    ],
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  },
  {
    id: 'first-true',
    front: 'The answers to a yes or no question go no, no, no, yes, yes. Find the first yes.',
    back: [
      'Binary search. If the middle is yes, the first yes is there or to the left. If it’s no, look to the right.',
      'O(log n) checks. The array doesn’t have to be sorted, as long as the answers never go back to no.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'duplicates-boundary',
    front: 'Find the first copy of a value in a sorted array with repeats.',
    back: [
      'Binary search for the first number that is at least the value. When the middle is equal, keep it as a possible answer and go on to the left.',
      'Returning at the first match can give you any of the copies.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'pattern-search-the-answer',
    front: 'Find the smallest speed, size or number of days that is still enough.',
    back: [
      'Binary search on the answer. If a value is enough, every larger one is too. Guess a value, check it in one pass, and throw away half of the values.',
      'O(n log m) time, where m is the number of possible answers.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'pattern-intervals',
    front: 'A list of intervals in any order, and you need to merge the ones that overlap.',
    back: [
      'Sort by start. Each interval can then overlap only with the last one you kept.',
      'O(n log n) time for the sort.',
    ],
    link: { href: '/course/interview-scheduler/walkthrough', title: 'Merge Intervals solution' },
  },
  {
    id: 'stream-top-k',
    front: 'Numbers keep arriving, and you need the k largest so far.',
    back: [
      'A min heap with at most k numbers. The smallest of them is on top. When a new number makes it k + 1, remove the top.',
      'O(log k) for each number and O(k) space. It is a min heap even though you want the largest, because the smallest is the one to throw out.',
    ],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'pattern-median',
    front: 'Numbers keep arriving, and you need the median after each one.',
    back: [
      'Two heaps: a max heap for the smaller half and a min heap for the larger half. Keep their sizes within one of each other.',
      'O(log n) to add and O(1) to read the median.',
    ],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'next-warmer',
    front: 'For every item in a list, find the next one that is larger.',
    back: [
      'Monotonic stack. Keep the positions that are still waiting. A larger item answers all the smaller ones on top, so pop them.',
      'O(n) time, because each position is pushed once and popped at most once.',
    ],
    link: { href: '/patterns/monotonic-stack', title: 'Monotonic stack' },
  },
  {
    id: 'pattern-brackets',
    front: 'Things are opened and closed, and the last one opened has to be closed first.',
    back: [
      'Stack. Push what opens. When something closes, pop and check that the two match. The stack has to be empty at the end.',
    ],
    link: { href: '/course/valid-brackets/walkthrough', title: 'Valid Parentheses solution' },
  },
  {
    id: 'pattern-cycle',
    front: 'Does a linked list loop back on itself? Use O(1) memory.',
    back: [
      'Fast and slow pointers. One moves two nodes at a time and the other moves one. They meet only if there is a loop.',
    ],
    link: { href: '/tools/linked-list-visualizer', title: 'Linked list visualizer' },
  },
  {
    id: 'unweighted-path',
    front: 'The fewest steps from one place to another, when every step costs the same.',
    back: [
      'BFS with a queue. It reaches everything 1 step away, then 2 steps, and so on, so the first time it reaches the goal is the shortest way.',
      'O(V + E) time.',
    ],
    link: { href: '/guides/bfs-vs-dfs', title: 'BFS vs. DFS' },
  },
  {
    id: 'pattern-dijkstra',
    front: 'The shortest path when the edges have different lengths, and none are negative.',
    back: [
      'Dijkstra. Always continue from the closest node that isn’t finished, and find it with a min heap.',
      'O((V + E) log V) time. With negative lengths, use Bellman-Ford.',
    ],
    link: { href: '/tools/pathfinding-visualizer', title: 'Pathfinding visualizer' },
  },
  {
    id: 'pattern-regions',
    front: 'Count the connected groups in a grid or a graph that doesn’t change.',
    back: [
      'DFS or BFS from every node you haven’t seen. Each new start is one more group.',
      'O(V + E) time, or O(rows × columns) on a grid.',
    ],
    link: { href: '/course/count-islands/walkthrough', title: 'Number of Islands solution' },
  },
  {
    id: 'pattern-union-find',
    front:
      'Connections arrive one at a time, and you keep asking whether two things are connected.',
    back: [
      'Union-find. Each group has one representative. Two things are connected when they have the same one.',
      'Almost O(1) for each step, with path compression and union by size or rank.',
    ],
    link: { href: '/patterns/union-find', title: 'Union-find' },
  },
  {
    id: 'pattern-order',
    front: 'Some tasks have to come before others. Find an order, or show that there is none.',
    back: [
      'Topological sort. Take a task that waits for nothing, remove it, and repeat. If tasks are left but all of them wait, there is a cycle.',
      'O(V + E) time.',
    ],
    link: { href: '/topics/graphs', title: 'Graph problems' },
  },
  {
    id: 'pattern-prefix-words',
    front: 'Find all the words that start with some letters, again and again.',
    back: [
      'Trie. Words with the same beginning share a path, so L letters lead you to all of them in L steps.',
    ],
    link: { href: '/patterns/tries', title: 'Tries' },
  },
  {
    id: 'all-subsets',
    front: 'Return every subset, every order or every valid arrangement.',
    back: [
      'Backtracking. Make a choice, explore, undo it, and make the next one. Give up on a path as soon as it breaks a rule.',
      'The number of answers sets the time: 2ⁿ subsets, n! orders.',
    ],
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'nonadjacent',
    front: 'The most, the fewest or the number of ways, and each choice limits the next ones.',
    back: [
      'Dynamic programming. Say what one smaller answer means, write the current answer in terms of smaller ones, and store each of them once.',
      'The time is the number of different answers times the work for one.',
    ],
    link: { href: '/patterns/dynamic-programming', title: 'Dynamic programming patterns' },
  },
  {
    id: 'pattern-greedy',
    front: 'Fit as many meetings as possible into one room.',
    back: [
      'Greedy. Sort by end time and take every meeting that starts after the last one ended. The one that ends first leaves the most room for the others.',
      'Greedy needs a reason like that. Without one, look for a counterexample and think about dynamic programming.',
    ],
    link: { href: '/patterns/greedy-algorithms', title: 'Greedy algorithms' },
  },
];

const costs: Omit<Flashcard, 'deck'>[] = [
  {
    id: 'cost-array-read',
    front: 'Read item i of an array. Time?',
    back: [
      'O(1). The items are the same size and side by side, so the address is one multiplication away.',
    ],
    link: { href: '/course/arrays', title: 'How arrays work' },
  },
  {
    id: 'cost-array-front',
    front: 'Add or remove an item at the front of an array. Time?',
    back: ['O(n). Every other item moves over by one.'],
    link: { href: '/course/arrays', title: 'How arrays work' },
  },
  {
    id: 'cost-array-append',
    front: 'Add an item at the end of a dynamic array, such as a Python list. Time?',
    back: [
      'O(1) amortized. When the array is full, everything is copied to a bigger one, which takes O(n), but that happens so rarely that it averages out.',
    ],
    link: { href: '/course/arrays', title: 'How arrays work' },
  },
  {
    id: 'cost-array-search',
    front: 'Find a value in an array: unsorted, and sorted. Time?',
    back: ['Unsorted: O(n). Sorted: O(log n) with binary search.'],
    link: { href: '/course/searching-and-binary-search', title: 'How binary search works' },
  },
  {
    id: 'cost-hash-map',
    front: 'Look up, add or remove a key in a hash map. Average and worst time?',
    back: [
      'O(1) on average and O(n) in the worst case, when many keys land in the same bucket.',
      'In an interview, say “O(1) on average”.',
    ],
    link: { href: '/course/hash-tables', title: 'How hash tables work' },
  },
  {
    id: 'cost-hash-string',
    front: 'Look up a string of L letters in a hash map. Time?',
    back: ['O(L) on average. The hash is made from every letter, so the length of the key counts.'],
    link: { href: '/course/hash-tables', title: 'How hash tables work' },
  },
  {
    id: 'cost-linked-list',
    front: 'Linked list: get to item k, and add an item at the head. Time?',
    back: ['Get to item k: O(k), because you follow the links one by one. Add at the head: O(1).'],
    link: { href: '/course/linked-lists', title: 'How linked lists work' },
  },
  {
    id: 'cost-doubly-linked',
    front: 'Remove a node you already hold: from a singly and from a doubly linked list. Time?',
    back: [
      'Doubly linked: O(1), because the node knows the one before it. Singly linked: O(n), to find the one before it.',
      'That is why an LRU cache uses a doubly linked list.',
    ],
    link: { href: '/course/linked-lists', title: 'How linked lists work' },
  },
  {
    id: 'cost-stack-queue',
    front: 'Push and pop on a stack, enqueue and dequeue on a queue. Time?',
    back: [
      'All O(1), amortized when an array grows underneath.',
      'A plain array is a good stack and a bad queue, because removing from the front takes O(n). Use a deque.',
    ],
    link: { href: '/topics/stacks-and-queues', title: 'Stack and queue problems' },
  },
  {
    id: 'cost-search-tree',
    front: 'Search, add and remove in a binary search tree. Balanced, and worst case?',
    back: [
      'Balanced: O(log n). Worst case: O(n), when the tree is a chain, for example after adding sorted values to a plain tree.',
    ],
    link: { href: '/course/binary-search-trees', title: 'How binary search trees work' },
  },
  {
    id: 'cost-heap',
    front: 'Binary min heap: see the smallest, add one, remove the smallest. Time?',
    back: ['See the smallest: O(1). Add: O(log n). Remove the smallest: O(log n).'],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'cost-heapify',
    front: 'Turn an array of n items into a heap in one go. Time?',
    back: [
      'O(n). Most items sit near the bottom and move down only a level or two. Adding them one by one can take O(n log n).',
    ],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'cost-heap-search',
    front: 'Find any given value in a heap. Time?',
    back: [
      'O(n). A heap only promises that a parent comes before its children. It doesn’t say which side a value is on.',
    ],
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  },
  {
    id: 'cost-sort',
    front: 'Sort n items with your language’s built-in sort. Time?',
    back: [
      'O(n log n). No sort that only compares items can do better in the worst case. Counting sort can be faster when the values are small whole numbers.',
    ],
    link: { href: '/course/sorting', title: 'How sorting algorithms work' },
  },
  {
    id: 'cost-merge-quick',
    front: 'Merge sort and quicksort: worst time, and extra memory?',
    back: [
      'Merge sort: O(n log n) always, with O(n) extra memory.',
      'Quicksort: O(n²) in the worst case and O(n log n) on average, with O(log n) memory on average for the call stack.',
    ],
    link: { href: '/tools/sorting-visualizer', title: 'Sorting visualizer' },
  },
  {
    id: 'cost-graph-search',
    front: 'BFS or DFS over a whole graph stored as lists of neighbors. Time and space?',
    back: ['O(V + E) time: every node once and every edge once or twice. O(V) space.'],
    link: { href: '/guides/bfs-vs-dfs', title: 'BFS vs. DFS' },
  },
  {
    id: 'cost-graph-storage',
    front: 'Lists of neighbors or a matrix: how much memory for V nodes and E edges?',
    back: [
      'Lists: O(V + E). Matrix: O(V²), whatever the number of edges.',
      'The matrix answers “is there an edge from a to b?” in O(1).',
    ],
    link: { href: '/course/graphs', title: 'Ways to store a graph' },
  },
  {
    id: 'cost-trie',
    front: 'Add or find a word of L letters in a trie. Time?',
    back: ['O(L), however many words are stored.'],
    link: { href: '/patterns/tries', title: 'Tries' },
  },
  {
    id: 'cost-string-concat',
    front: 'Build a string of n letters with + in a loop. Time?',
    back: [
      'O(n²) if every + copies the string so far: 1 + 2 + ... + n letters. Collect the parts and join them once, or use StringBuilder in Java, for O(n).',
    ],
    link: { href: '/course/strings', title: 'How strings work' },
  },
  {
    id: 'cost-subsets-orders',
    front: 'How many subsets do n items have? How many orders? How many pairs?',
    back: ['2ⁿ subsets, n! orders and n(n - 1) / 2 pairs. For n = 10: 1,024, 3,628,800 and 45.'],
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'cost-from-limits',
    front: 'The problem says n can be up to 100,000. Which time complexity do you aim for?',
    back: [
      'O(n log n) or better. O(n²) would be 10 billion steps, and a common rule of thumb is about 100 million simple steps a second.',
      'With n up to about 20, even O(2ⁿ) fits: 2²⁰ is about a million.',
    ],
    link: {
      href: '/guides/how-to-calculate-time-complexity',
      title: 'How to calculate time complexity',
    },
  },
];

const traps: Omit<Flashcard, 'deck'>[] = [
  {
    id: 'trap-first-tests',
    front: 'You have finished a solution that takes an array. Which inputs do you try first?',
    back: [
      'An empty array, one item, two items, all items the same, and items that are already sorted or in reverse order. Add negative numbers and 0 if they are allowed.',
    ],
    link: { href: '/guides/coding-interview-edge-cases', title: 'Edge cases checklist' },
  },
  {
    id: 'not-a-window',
    front: 'Why can a sliding window fail on “runs that add up to k” when numbers can be negative?',
    back: [
      'It drops numbers from the left when the sum is too big. With [4, -1] and k = 3 it drops the 4, although 4 + (-1) is 3.',
      'With negative numbers, a sum that is too big can come down again. Use prefix sums.',
    ],
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  },
  {
    id: 'trap-midpoint',
    front: 'What can go wrong with mid = (lo + hi) / 2 in Java and C++?',
    back: [
      'lo + hi can be too large for an int when the numbers are huge. Write lo + (hi - lo) / 2.',
      'Python’s integers grow as needed, so it can’t happen there.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'trap-search-loop',
    front: 'Your binary search never ends. What is the usual reason?',
    back: [
      'With two items left, mid rounds down to lo. If the code then sets lo = mid, nothing changes and the loop runs forever.',
      'Set lo = mid + 1, or round mid up when you need lo = mid.',
    ],
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  },
  {
    id: 'trap-zero-index',
    front:
      'Two Sum stores positions in a map. Why is “if (map.get(x))” a bug in JavaScript and Python?',
    back: [
      'The position can be 0, and 0 counts as false. A pair that includes the first item is missed. Use has(x) in JavaScript and “x in map” in Python.',
    ],
    link: { href: '/course/target-two-sum/walkthrough', title: 'Two Sum solution' },
  },
  {
    id: 'trap-same-item',
    front: 'Two Sum with [3, 5] and a target of 6. Why might your code return [0, 0]?',
    back: [
      'It put 3 in the map before it looked for 6 - 3, so it found the same 3. Look up first, then store.',
    ],
    link: { href: '/course/target-two-sum/walkthrough', title: 'Two Sum solution' },
  },
  {
    id: 'trap-js-sort',
    front: 'What does [10, 9, 1].sort() return in JavaScript?',
    back: [
      '[1, 10, 9]. Without a compare function, sort compares the items as text, and "10" comes before "9". For numbers, write sort((a, b) => a - b).',
    ],
    link: { href: '/interview-prep/javascript', title: 'JavaScript cheat sheet' },
  },
  {
    id: 'trap-java-integer',
    front: 'In Java, two Integer objects both hold 1000. Why can a == b be false?',
    back: [
      '== asks whether they are the same object. Java reuses objects for -128 to 127, so small numbers seem to work and larger ones don’t. Use equals.',
    ],
    link: { href: '/interview-prep/java', title: 'Java cheat sheet' },
  },
  {
    id: 'trap-python-grid',
    front: 'What is wrong with grid = [[0] * 3] * 2 in Python?',
    back: [
      'Both rows are the same list, so changing one changes the other. Write [[0] * 3 for _ in range(2)].',
    ],
    link: { href: '/interview-prep/python', title: 'Python cheat sheet' },
  },
  {
    id: 'trap-python-default',
    front: 'What is wrong with def search(node, seen=[]) in Python?',
    back: [
      'The list is created once, and every call shares it. The second search starts with the results of the first. Use seen=None and create the list inside.',
    ],
    link: { href: '/interview-prep/python', title: 'Python cheat sheet' },
  },
  {
    id: 'trap-cpp-size',
    front: 'Why is for (int i = 0; i < v.size() - 1; i++) dangerous in C++ when v is empty?',
    back: [
      'size() is an unsigned number. 0 - 1 wraps around to a huge one, so the loop runs and reads outside the vector. Write i + 1 < v.size().',
    ],
    link: { href: '/interview-prep/cpp', title: 'C++ cheat sheet' },
  },
  {
    id: 'trap-negative-division',
    front: 'What are -7 divided by 2 as whole numbers, and -7 % 3, in Python? And in Java and C++?',
    back: [
      'Python rounds down: -7 // 2 is -4, and -7 % 3 is 2. Java and C++ round toward 0: -7 / 2 is -3, and -7 % 3 is -1.',
      'For an index that must not be negative, write ((x % n) + n) % n.',
    ],
    link: {
      href: '/reference/programming-language-operations',
      title: 'The same operations in ten languages',
    },
  },
  {
    id: 'trap-path-copy',
    front: 'Your backtracking returns a list of empty lists. Why?',
    back: [
      'You saved the path itself, and every later undo changed it. At the end it’s empty, and all the results point to it. Save a copy.',
    ],
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  },
  {
    id: 'trap-bfs-mark',
    front: 'In BFS, when do you mark a node as seen?',
    back: [
      'When you add it to the queue. If you wait until you take it out, several neighbors can add it first, and the queue fills up with copies.',
    ],
    link: { href: '/course/breadth-first-search', title: 'How breadth-first search works' },
  },
  {
    id: 'trap-parts',
    front: 'Your graph search visits only some of the nodes. What did you forget?',
    back: [
      'A graph can have separate parts, and one start reaches only its own part. Loop over all nodes and start a new search from each one you haven’t seen.',
    ],
    link: { href: '/course/graphs', title: 'How graphs work' },
  },
  {
    id: 'trap-list-head',
    front: 'What makes it easier to remove or merge nodes at the head of a linked list?',
    back: [
      'A dummy node in front of the head. Then every real node has one before it, and you don’t need a special case. Return dummy.next.',
    ],
    link: {
      href: '/course/combine-blockchains/walkthrough',
      title: 'Merge Two Sorted Lists solution',
    },
  },
  {
    id: 'trap-bst-limits',
    front: 'Why isn’t it enough to check each node of a search tree against its two children?',
    back: [
      'A value deeper down can still be on the wrong side of a node higher up. In a tree with root 10, left child 5, and 12 to the right of the 5, every child looks right, but 12 is on the left of 10.',
      'Pass down a lower and an upper limit.',
    ],
    link: {
      href: '/course/binary-search-tree-validate/walkthrough',
      title: 'Validate Binary Search Tree solution',
    },
  },
  {
    id: 'trap-recursion-depth',
    front:
      'Your recursion is correct but crashes on a big input. What happened, and what do you do?',
    back: [
      'Too many calls are waiting at once. Python stops at 1,000 by default, and Java, C++ and JavaScript run out of stack memory.',
      'Use a loop with your own stack, or make the recursion less deep.',
    ],
    link: { href: '/course/recursion', title: 'How recursion works' },
  },
];

const inDeck = (deck: string, cards: Omit<Flashcard, 'deck'>[]) =>
  cards.map((card) => ({ ...card, deck }));

export const flashcards: Flashcard[] = [
  ...inDeck('Patterns', patterns),
  ...inDeck('Big O', costs),
  ...templateCards,
  ...inDeck('Edge cases and traps', traps),
];

export const decks = [...new Set(flashcards.map(({ deck }) => deck))];

const html = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * A text file that Anki imports: one card on each line, with a tab between the
 * fields. The lines with # tell Anki how to read it and which deck a card is for.
 */
export const ankiFile = (cards: Flashcard[], language: string) => {
  const rows = cards.map(({ deck, front, back, code }) => {
    const parts = back.map(html);
    if (code)
      parts.unshift(
        `<pre style="text-align: left">${html(code[language].trim()).replace(/\n/g, '<br>')}</pre>`,
      );
    return [html(front), parts.join('<br><br>'), `Skilled.dev::${deck}`].join('\t');
  });
  return [
    '#separator:tab',
    '#html:true',
    '#notetype:Basic',
    '#deck column:3',
    '#columns:Front\tBack\tDeck',
    ...rows,
    '',
  ].join('\n');
};
