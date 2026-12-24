import { QuizQuestion } from './quiz';

export interface PatternQuestion extends QuizQuestion {
  /** Why each of the other choices is worse here. */
  whyNot: Record<string, string>;
}

const question = (item: Omit<PatternQuestion, 'choices'>): PatternQuestion => ({
  ...item,
  // In alphabetical order, so the position of the answer says nothing.
  choices: [item.answer, ...Object.keys(item.whyNot)].sort(),
});

const arrays = 'Arrays and strings';
const searching = 'Searching and sorting';
const lists = 'Lists, stacks and heaps';
const graphs = 'Trees and graphs';
const choices = 'Choices and best answers';

export const patternQuestions: PatternQuestion[] = [
  question({
    id: 'sorted-pair',
    topic: arrays,
    level: 'Easy',
    title: 'Two Sum II (LeetCode 167)',
    prompt:
      'An array of numbers is sorted. Find two of them that add up to a target, using only O(1) extra memory.',
    answer: 'Two pointers',
    explanation: [
      'The words that give it away are “sorted” and “two of them”. Start with one pointer at each end and look at the sum. If it is too small, move the left pointer right. If it is too big, move the right pointer left.',
      'Because the array is sorted, each move rules out one number for good, so the whole search takes O(n).',
    ],
    whyNot: {
      'Hash map or set':
        'It finds the pair in O(n) too, but it stores up to n numbers, and the problem allows only O(1) extra memory.',
      'Sliding window':
        'A window covers numbers that are next to each other. These two can be anywhere in the array.',
      Backtracking:
        'Trying every combination works, but there are about n²/2 pairs, and you don’t need to look at most of them.',
    },
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  }),
  question({
    id: 'unsorted-pair',
    topic: arrays,
    level: 'Easy',
    title: 'Two Sum (LeetCode 1)',
    prompt:
      'An array of numbers is in no particular order. Return the positions of two numbers that add up to a target, in O(n) time.',
    answer: 'Hash map or set',
    explanation: [
      'For each number you already know what its partner has to be: the target minus this number. So the question becomes “have I seen that number before, and where?” A hash map answers that in O(1) on average.',
      'Go through the array once. Look for the partner first, then store the current number with its position.',
    ],
    whyNot: {
      'Two pointers':
        'They need a sorted array. Sorting takes O(n log n), and it moves the numbers away from the positions you have to return.',
      'Sliding window':
        'The two numbers don’t have to be next to each other, so no window of neighbors describes them.',
      Heap: 'A heap finds the smallest or largest number quickly. Here you need one exact number.',
    },
    link: { href: '/course/target-two-sum/walkthrough', title: 'Two Sum solution' },
  }),
  question({
    id: 'three-numbers',
    topic: arrays,
    level: 'Medium',
    title: '3Sum (LeetCode 15)',
    prompt:
      'Find every set of three numbers in an array that adds up to 0. The answer can’t contain the same set twice.',
    answer: 'Two pointers',
    explanation: [
      'Fix one number and the rest is a problem you know: find two numbers that add up to a target. Sort the array first, then run two pointers over the part to the right of the fixed number.',
      'Sorting also puts equal numbers side by side, so you can skip repeats. n choices for the first number and O(n) for the pointers makes O(n²).',
    ],
    whyNot: {
      'Sliding window': 'The three numbers can be far apart, so they don’t form a window.',
      'Dynamic programming':
        'You have to list the sets themselves. There is no smaller answer to build on that beats O(n²).',
      'Binary search':
        'You could fix two numbers and search for the third, but that takes O(n² log n), which is slower.',
    },
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  }),
  question({
    id: 'unique-window',
    topic: arrays,
    level: 'Easy',
    title: 'Longest Substring Without Repeating Characters (LeetCode 3)',
    prompt: 'Find the length of the longest part of a string that has no repeated letter.',
    answer: 'Sliding window',
    explanation: [
      '“Longest” and “part of a string” together point to a sliding window. The letters have to be next to each other, and a rule says whether a part is allowed.',
      'Move the right end forward one letter at a time. When a letter repeats, move the left end forward until the repeat is gone. Each end only moves forward, so it takes O(n).',
    ],
    whyNot: {
      'Dynamic programming':
        'It can be done, but the best part ending at each letter needs only the left end of the window and the last position of each letter. That is a sliding window already.',
      'Prefix sums':
        'They compare totals. Knowing a total doesn’t tell you whether a letter repeats.',
      Backtracking:
        'There is nothing to choose or undo. The letters keep their order, and only the two ends move.',
    },
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  }),
  question({
    id: 'shortest-sum',
    topic: arrays,
    level: 'Medium',
    title: 'Minimum Size Subarray Sum (LeetCode 209)',
    prompt:
      'All the numbers in an array are positive. Find the length of the shortest run of neighbors whose sum is at least a target.',
    answer: 'Sliding window',
    explanation: [
      'It asks for the shortest run of neighbors, and the numbers are positive. That second part matters: making the window longer always raises the sum, and making it shorter always lowers it.',
      'So grow the window until the sum is big enough, then shrink it from the left while it stays big enough. That takes O(n).',
    ],
    whyNot: {
      'Prefix sums':
        'With positive numbers the prefix sums are sorted, so you could binary search them in O(n log n). The window does it in O(n) and needs no extra array.',
      Heap: 'A heap would pick the largest numbers wherever they are. Here they have to be neighbors.',
      Backtracking: 'It would try every combination of numbers, when only runs of neighbors count.',
    },
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  }),
  question({
    id: 'fixed-window',
    topic: arrays,
    level: 'Easy',
    title: 'Maximum Average Subarray I (LeetCode 643)',
    prompt: 'Find the largest average of any k numbers in a row.',
    answer: 'Sliding window',
    explanation: [
      '“k numbers in a row” is a window whose size never changes. The largest sum also has the largest average, because you always divide by k.',
      'Add up the first k numbers. Then move the window one place at a time: add the number that enters and subtract the one that leaves. Each move is two operations, so it takes O(n) instead of O(n × k).',
    ],
    whyNot: {
      'Two pointers':
        'A window does have two ends, but here they always move together, k apart. Two pointers that move separately would solve a different problem.',
      Heap: 'It would find the k largest numbers, and those are usually not in a row.',
      'Dynamic programming':
        'Each sum comes from the last one with one addition and one subtraction. There are no choices to compare.',
    },
    link: { href: '/patterns/sliding-window', title: 'Sliding window' },
  }),
  question({
    id: 'signed-subarray',
    topic: arrays,
    level: 'Hard',
    title: 'Subarray Sum Equals K (LeetCode 560)',
    prompt:
      'Count the runs of neighboring numbers that add up to exactly k. The numbers can be negative.',
    answer: 'Prefix sums',
    explanation: [
      '“Can be negative” is the clue. It rules out the sliding window that you may have thought of first.',
      'Keep a running total. A run that ends here adds up to k when some earlier total was exactly k less than the current one. Count the earlier totals in a hash map, and you find all of those runs in O(1) for each position.',
    ],
    whyNot: {
      'Sliding window':
        'When the sum is too big, a window drops numbers from the left. With negative numbers the sum could still come down later, so it may drop the start of a correct run.',
      'Two pointers':
        'They need a reason to move one end and not the other. With negative numbers in any order, there isn’t one.',
      'Monotonic stack':
        'It finds the next larger or smaller number. It doesn’t keep track of sums.',
    },
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  }),
  question({
    id: 'static-ranges',
    topic: arrays,
    level: 'Easy',
    title: 'Range Sum Query - Immutable (LeetCode 303)',
    prompt:
      'An array never changes. You will be asked for the sum between two positions thousands of times. Make each question fast.',
    answer: 'Prefix sums',
    explanation: [
      'Two things give it away: the array never changes, and there are many questions about sums of ranges. So do some work once and reuse it.',
      'Store the total of the first i numbers for every i. The sum from left to right is one stored total minus another, so every question takes O(1).',
    ],
    whyNot: {
      'Sliding window':
        'A window moves in one direction. The questions can jump anywhere, so you would add up most of the range again each time.',
      'Hash map or set':
        'There are about n²/2 ranges. Storing the sum of each one would take far too much memory.',
      Heap: 'It gives you the largest or smallest number, and has no idea about positions.',
    },
    link: { href: '/patterns/prefix-sums', title: 'Prefix sums' },
  }),
  question({
    id: 'water-container',
    topic: arrays,
    level: 'Medium',
    title: 'Container With Most Water (LeetCode 11)',
    prompt:
      'Each number is the height of a line on a chart. Choose two lines so that the box between them holds the most water. The water is as high as the shorter line.',
    answer: 'Two pointers',
    explanation: [
      'You choose two positions, and the result depends on how far apart they are. Start with the widest box, with one pointer at each end.',
      'Every move makes the box narrower, so it can only win by being higher. The shorter line sets the height, so move that one. The other line can never do better with this shorter one.',
    ],
    whyNot: {
      'Monotonic stack':
        'It is right for a similar question, Largest Rectangle in Histogram, where the bars in between get in the way. Here only the two lines matter.',
      'Sliding window':
        'There is no rule that tells a window when to grow or shrink. The two ends have to move toward each other.',
      Greedy:
        'Taking the two tallest lines sounds right, but they can be next to each other and hold very little.',
    },
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  }),
  question({
    id: 'remove-in-place',
    topic: arrays,
    level: 'Easy',
    title: 'Remove Duplicates from Sorted Array (LeetCode 26)',
    prompt:
      'Remove the repeated numbers from a sorted array. Change the array itself, and don’t use a second one.',
    answer: 'Two pointers',
    explanation: [
      '“Change the array itself” is the clue. One pointer reads every number. The other marks the place where the next number to keep will go.',
      'The array is sorted, so repeats are side by side. When the reading pointer finds a new number, write it and move the writing pointer. One pass, O(1) extra memory.',
    ],
    whyNot: {
      'Hash map or set':
        'It would work, even on an unsorted array, but it needs O(n) extra memory. Sorted repeats don’t need it.',
      'Binary search': 'You have to look at every number anyway, to find out whether to keep it.',
      'Monotonic stack':
        'You only ever compare with the last number you kept. The writing pointer already knows where that is.',
    },
    link: { href: '/patterns/two-pointers', title: 'Two pointers' },
  }),
  question({
    id: 'group-words',
    topic: arrays,
    level: 'Easy',
    title: 'Group Anagrams (LeetCode 49)',
    prompt: 'Put words in the same group when they use the same letters, such as “eat” and “tea”.',
    answer: 'Hash map or set',
    explanation: [
      '“Put in the same group” means you need something that all members of a group share. For anagrams, that is the word with its letters sorted: “eat” and “tea” both become “aet”.',
      'Use it as the key in a hash map, with a list of words as the value.',
    ],
    whyNot: {
      Trie: 'A trie groups words that start the same way. “eat” and “tea” start with different letters.',
      'Union-find':
        'It could join words in pairs, but you would first need to know which pairs match, and that is the whole problem.',
      'Two pointers':
        'They could compare two words, but comparing every pair of words takes O(n²) comparisons.',
    },
    link: {
      href: '/course/group-permutations-of-palindromes/walkthrough',
      title: 'Group Anagrams solution',
    },
  }),
  question({
    id: 'consecutive-run',
    topic: arrays,
    level: 'Medium',
    title: 'Longest Consecutive Sequence (LeetCode 128)',
    prompt:
      'An unsorted array holds whole numbers. Find how many are in the longest run of consecutive values, such as 4, 5, 6, 7. Do it in O(n).',
    answer: 'Hash map or set',
    explanation: [
      'Sorting would make it easy, but O(n) rules sorting out. What you need is a fast answer to “is this number plus 1 in the array?”, and a hash set gives you that.',
      'Start counting only from a number whose neighbor below is missing. Then each run is counted once, and the total stays O(n).',
    ],
    whyNot: {
      'Sliding window':
        'The values are consecutive, but their positions aren’t. 4 and 5 can be at opposite ends of the array.',
      Heap: 'Taking the numbers out in order costs O(n log n), the same as sorting.',
      'Prefix sums': 'The question is about which values exist. Sums don’t help.',
    },
    link: { href: '/topics/hashtables', title: 'Hash table problems' },
  }),
  question({
    id: 'first-true',
    topic: searching,
    level: 'Easy',
    title: 'First Bad Version (LeetCode 278)',
    prompt:
      'Versions 1 to n were released in order. From some version on, all of them are bad. Find the first bad one with as few checks as you can.',
    answer: 'Binary search',
    explanation: [
      'Write the answers down in order and you get good, good, good, bad, bad. Whenever there is one point where no turns into yes and never back, binary search finds it.',
      'Check the middle version. If it’s bad, the first bad one is there or to the left. If it’s good, look to the right. That is O(log n) checks.',
    ],
    whyNot: {
      'Two pointers': 'Moving in from the ends one version at a time can take n checks.',
      Heap: 'You would have to check every version before you could put it in the heap.',
      BFS: 'The versions are in a line. A search over neighbors would check them one by one.',
    },
    link: { href: '/course/first-bad-version/walkthrough', title: 'First Bad Version solution' },
  }),
  question({
    id: 'duplicates-boundary',
    topic: searching,
    level: 'Medium',
    title: 'Find First and Last Position of Element in Sorted Array (LeetCode 34)',
    prompt:
      'A sorted array can contain repeats. Find the first and the last position of a value in O(log n).',
    answer: 'Binary search',
    explanation: [
      '“Sorted” and “O(log n)” leave little doubt. The trap is stopping at the first match, because there can be more copies on both sides.',
      'Run it twice. Once to find the first number that is at least the target, and once to find the first number that is larger. The last copy is just before that one.',
    ],
    whyNot: {
      'Two pointers': 'Moving in from both ends finds the right answer, but it takes O(n).',
      'Sliding window': 'It would have to pass over the numbers one by one, which is O(n).',
      'Hash map or set':
        'You would read the whole array to fill it, which is O(n), and it ignores that the array is sorted.',
    },
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  }),
  question({
    id: 'rotated-array',
    topic: searching,
    level: 'Medium',
    title: 'Search in Rotated Sorted Array (LeetCode 33)',
    prompt:
      'A sorted array was cut in two and the parts were swapped, as in [4, 5, 6, 0, 1, 2]. Find a value in O(log n).',
    answer: 'Binary search',
    explanation: [
      'O(log n) means throwing away half on every step. The array isn’t fully sorted any more, but when you cut it in the middle, at least one half still is.',
      'Check whether the target lies between the ends of the sorted half. If it does, search there. If not, search the other half.',
    ],
    whyNot: {
      'Two pointers': 'They depend on the whole array being in order, and they take O(n).',
      Greedy: 'There is nothing to choose step by step. You are looking for one value.',
      'Monotonic stack': 'It reads every number, which is already O(n).',
    },
    link: {
      href: '/course/shifted-search/walkthrough',
      title: 'Search in Rotated Sorted Array solution',
    },
  }),
  question({
    id: 'slowest-speed',
    topic: searching,
    level: 'Hard',
    title: 'Koko Eating Bananas (LeetCode 875)',
    prompt:
      'You have piles of work, and each hour you can do up to s units from one pile. Find the slowest speed s that finishes everything within h hours.',
    answer: 'Binary search',
    explanation: [
      'Nothing here is sorted, but the answers are. If speed 6 is fast enough, so is 7. If 5 is too slow, so is 4. “Find the smallest value that works” is the clue.',
      'Guess a speed, add up the hours it needs in O(n), and throw away half of the speeds each time. People call this binary search on the answer.',
    ],
    whyNot: {
      Greedy:
        'There is no order of piles to pick. The hours for a speed are the same whichever pile you start with.',
      Heap: 'Taking the largest pile first doesn’t change how many hours you need.',
      'Dynamic programming':
        'One speed doesn’t build on another. Each can be checked by itself in one pass.',
    },
    link: { href: '/patterns/binary-search', title: 'Binary search template' },
  }),
  question({
    id: 'merge-intervals',
    topic: searching,
    level: 'Medium',
    title: 'Merge Intervals (LeetCode 56)',
    prompt:
      'You get a list of meetings with a start and an end, in any order. Merge the ones that overlap.',
    answer: 'Sort by start time',
    explanation: [
      'For most interval problems, sort first and ask questions later. Once the meetings are in order of their start, a meeting can overlap only with the block you are building right now.',
      'If it starts before the block ends, make the block longer. If not, start a new block. The sort takes O(n log n), and the pass after it O(n).',
    ],
    whyNot: {
      'Union-find':
        'It could join meetings that overlap, but comparing every pair to find them takes O(n²).',
      'Sliding window':
        'A window moves over neighbors in an array. Two meetings that overlap can be far apart until you sort.',
      Backtracking: 'There are no choices to try. Whether two meetings overlap is a fact.',
    },
    link: { href: '/course/interview-scheduler/walkthrough', title: 'Merge Intervals solution' },
  }),
  question({
    id: 'stream-top-k',
    topic: lists,
    level: 'Easy',
    title: 'Kth Largest Element in a Stream (LeetCode 703)',
    prompt:
      'Numbers keep arriving. After each one, report the kth largest so far. There may be millions of numbers, but k is small.',
    answer: 'Heap',
    explanation: [
      '“kth largest” and “keep arriving” point to a heap. Keep only the k largest numbers in a min heap, so that the smallest of them is on top. That one is the kth largest.',
      'When a new number arrives, add it and remove the smallest. Each number costs O(log k), and you never store more than k + 1 of them.',
    ],
    whyNot: {
      'Binary search':
        'You could keep a sorted array and find the place for each number, but inserting there moves the others, which is O(k) each time. For a small k that is fine, and for a large one the heap wins.',
      'Monotonic stack':
        'It drops numbers based on when they arrived. A large old number has to stay here.',
      'Prefix sums': 'Totals don’t tell you anything about ranking.',
    },
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  }),
  question({
    id: 'most-frequent',
    topic: lists,
    level: 'Medium',
    title: 'Top K Frequent Elements (LeetCode 347)',
    prompt:
      'Find the k values that appear most often in an array, faster than sorting all the counts.',
    answer: 'Heap',
    explanation: [
      '“The k most” is a heap clue. First count each value with a hash map. Then put the counts through a min heap that never holds more than k items.',
      'With n values, counting takes O(n) and the heap takes O(n log k). Sorting the counts into buckets is another good answer and takes O(n).',
    ],
    whyNot: {
      'Two pointers': 'The k values can be anywhere, and nothing is sorted.',
      'Sliding window':
        'The counts are over the whole array. A window would count only part of it.',
      'Dynamic programming':
        'There are no smaller versions of the problem to combine. You count once and pick.',
    },
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  }),
  question({
    id: 'merge-lists',
    topic: lists,
    level: 'Medium',
    title: 'Merge k Sorted Lists (LeetCode 23)',
    prompt: 'You have k linked lists, and each one is sorted. Join them into one sorted list.',
    answer: 'Heap',
    explanation: [
      'The next value of the result is always at the front of one of the lists. With k lists, you need the smallest of k values again and again, and a heap is built for that.',
      'Keep the front node of each list in a min heap. Take out the smallest, then put in the node after it. With n nodes in total, that is O(n log k).',
    ],
    whyNot: {
      'Two pointers':
        'They are perfect for two lists. With k lists you would compare k fronts for every node, which is O(n × k). Merging the lists in pairs is as good as the heap, though.',
      'Topological sort':
        'It orders things that depend on each other. Here the values set the order.',
      'Sliding window': 'There is no window. You need the smallest front, whichever list it is in.',
    },
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  }),
  question({
    id: 'running-median',
    topic: lists,
    level: 'Hard',
    title: 'Find Median from Data Stream (LeetCode 295)',
    prompt: 'Numbers keep arriving, and after each one you have to know the median right away.',
    answer: 'Heap',
    explanation: [
      'The median sits between the smaller half and the larger half. You need the largest of the small ones and the smallest of the large ones, and never the full order.',
      'So use two heaps: a max heap for the smaller half and a min heap for the larger half, kept at almost the same size. Adding a number takes O(log n), and reading the median takes O(1).',
    ],
    whyNot: {
      'Binary search':
        'It finds the place in a sorted array quickly, but putting the number there moves up to n others.',
      'Hash map or set': 'It has no order, so it can’t tell you which number is in the middle.',
      'Prefix sums': 'They would give you the average. The median is about position.',
    },
    link: { href: '/patterns/heaps-and-priority-queues', title: 'Heaps and priority queues' },
  }),
  question({
    id: 'list-cycle',
    topic: lists,
    level: 'Easy',
    title: 'Linked List Cycle (LeetCode 141)',
    prompt: 'Find out whether a linked list loops back on itself. Use O(1) extra memory.',
    answer: 'Fast and slow pointers',
    explanation: [
      'A linked list, a possible loop and O(1) memory add up to fast and slow pointers. One moves one node at a time and the other moves two.',
      'If there is no loop, the fast one reaches the end. If there is, both end up inside it. The gap between them then changes by one on each move, so they have to meet.',
    ],
    whyNot: {
      'Hash map or set': 'Remembering every node you have seen works, but it takes O(n) memory.',
      'Monotonic stack':
        'It compares values. A loop is about which node comes next, and the values don’t matter.',
      'Binary search':
        'You can’t jump to the middle of a linked list, and there is nothing sorted.',
    },
    link: { href: '/tools/linked-list-visualizer', title: 'Linked list visualizer' },
  }),
  question({
    id: 'matching-brackets',
    topic: lists,
    level: 'Easy',
    title: 'Valid Parentheses (LeetCode 20)',
    prompt:
      'Check that every bracket in a string like {[()]} is closed by the right one, in the right order.',
    answer: 'Stack',
    explanation: [
      'The bracket you opened last has to be closed first. Last in, first out is what a stack does.',
      'Push every opening bracket. For a closing bracket, pop the last one and check that they match. The stack must be empty at the end.',
    ],
    whyNot: {
      'Two pointers':
        'Comparing the two ends works for {[()]}, but not for ()[], where the first and last don’t match and the string is still valid.',
      'Hash map or set':
        'Counting each kind of bracket misses the order. ([)] has equal counts and is wrong.',
      'Sliding window':
        'You need to know what is still open, and that can be far back in the string.',
    },
    link: { href: '/course/valid-brackets/walkthrough', title: 'Valid Parentheses solution' },
  }),
  question({
    id: 'next-warmer',
    topic: lists,
    level: 'Medium',
    title: 'Daily Temperatures (LeetCode 739)',
    prompt: 'For each day, find how many days you have to wait until a warmer one. Do it in O(n).',
    answer: 'Monotonic stack',
    explanation: [
      '“The next one that is larger” is the clue, for every item in a list. Keep a stack of the days that are still waiting for a warmer day.',
      'When a warm day comes, pop every colder day from the stack, because its wait is over. Each day goes in once and comes out at most once, so it takes O(n).',
    ],
    whyNot: {
      Heap: 'It could give you the coldest day that is still waiting, and it works, but in O(n log n). The stack already keeps the days in order.',
      'Sliding window':
        'The wait can be one day or a hundred, and every day has its own. One window can’t follow them all.',
      'Prefix sums': 'You compare single temperatures. A total doesn’t show where a larger one is.',
    },
    link: { href: '/patterns/monotonic-stack', title: 'Monotonic stack' },
  }),
  question({
    id: 'largest-rectangle',
    topic: lists,
    level: 'Hard',
    title: 'Largest Rectangle in Histogram (LeetCode 84)',
    prompt:
      'Bars of different heights stand side by side. Find the area of the largest rectangle that fits inside them.',
    answer: 'Monotonic stack',
    explanation: [
      'Take one bar as the height of the rectangle. It can reach left and right until a shorter bar stops it. So for every bar you need the nearest shorter bar on each side.',
      '“Nearest shorter” and “nearest larger” questions belong to a monotonic stack, which answers them for every bar in O(n) altogether.',
    ],
    whyNot: {
      'Two pointers':
        'They solve Container With Most Water, where the bars in the middle don’t matter. Here a short bar in the middle cuts the rectangle.',
      'Sliding window':
        'A longer window can hold a larger or a smaller rectangle, so there is no rule for when to shrink it.',
      Greedy: 'The tallest bar can belong to a tiny rectangle. Low, wide ones can win.',
    },
    link: { href: '/patterns/monotonic-stack', title: 'Monotonic stack' },
  }),
  question({
    id: 'unweighted-path',
    topic: graphs,
    level: 'Easy',
    title: 'Shortest Path in Binary Matrix (LeetCode 1091)',
    prompt:
      'In a maze on a grid, every step costs the same. Find the fewest steps from the entrance to the exit.',
    answer: 'BFS',
    explanation: [
      '“Fewest steps” and “every step costs the same” mean breadth-first search. It visits everything 1 step away, then everything 2 steps away, and so on.',
      'So the first time it reaches the exit, it has used the fewest steps, and you can stop.',
    ],
    whyNot: {
      DFS: 'It follows one path to its end before it tries another. It finds a way out, but often a long one.',
      Dijkstra:
        'It gives the right answer, but its heap is there for steps of different lengths. With equal steps, BFS does the same without a heap.',
      Greedy:
        'Always stepping toward the exit gets stuck behind the first wall that sends you the other way.',
    },
    link: { href: '/guides/bfs-vs-dfs', title: 'BFS vs. DFS' },
  }),
  question({
    id: 'count-regions',
    topic: graphs,
    level: 'Easy',
    title: 'Number of Islands (LeetCode 200)',
    prompt:
      'A map is a grid of land and water. Count the islands, where land touching up, down, left or right belongs together.',
    answer: 'DFS',
    explanation: [
      '“Belongs together” makes this a question about connected groups. When you find land you haven’t seen, count one island and visit all of it.',
      'DFS is the shortest way to write that: four recursive calls, one in each direction. BFS works just as well, because the order doesn’t matter here. You only have to reach every cell once.',
    ],
    whyNot: {
      'Dynamic programming':
        'An island can bend in any direction, so the cell above and the cell to the left don’t tell you enough.',
      'Topological sort':
        'It puts tasks in order when some must come before others. Land has no before and after.',
      'Prefix sums': 'They tell you how much land there is, and nothing about which cells touch.',
    },
    link: { href: '/course/count-islands/walkthrough', title: 'Number of Islands solution' },
  }),
  question({
    id: 'spreading',
    topic: graphs,
    level: 'Medium',
    title: 'Rotting Oranges (LeetCode 994)',
    prompt:
      'Each minute, every rotten orange on a grid spoils the fresh ones next to it. How many minutes until all of them are rotten?',
    answer: 'BFS',
    explanation: [
      'Something spreads one step per minute, from several places at once. That is what BFS does, level by level.',
      'Put all the rotten oranges in the queue before you start. Each round of the queue is one minute. At the end, check whether any fresh orange was never reached.',
    ],
    whyNot: {
      DFS: 'It would follow one orange as far as it can go and record times that are too late. You would have to visit cells again and again to fix them.',
      'Union-find':
        'It tells you which oranges are connected, but not how many minutes apart they are.',
      Greedy: 'There is nothing to choose. Everything spreads at the same time.',
    },
    link: { href: '/course/breadth-first-search', title: 'How breadth-first search works' },
  }),
  question({
    id: 'course-order',
    topic: graphs,
    level: 'Medium',
    title: 'Course Schedule (LeetCode 207)',
    prompt:
      'Some courses have to be taken before others. Is there an order that lets you finish them all?',
    answer: 'Topological sort',
    explanation: [
      '“Has to come before” is the clue. Courses are nodes, and each rule is an arrow from one to another. An order exists unless the arrows form a circle.',
      'Take any course that has nothing left to wait for, remove its arrows, and repeat. If you run out of such courses too early, there is a circle and the answer is no.',
    ],
    whyNot: {
      Greedy:
        'Sorting the courses by how many others they need isn’t enough. What matters is which ones they need.',
      'Union-find':
        'It finds circles only when connections go both ways. Here A before B is different from B before A.',
      Dijkstra: 'It finds the shortest path. No course is closer or farther away here.',
    },
    link: { href: '/topics/graphs', title: 'Graph problems' },
  }),
  question({
    id: 'weighted-path',
    topic: graphs,
    level: 'Medium',
    title: 'Network Delay Time (LeetCode 743)',
    prompt:
      'A signal starts at one computer. Each cable takes its own number of milliseconds, never negative. When has every computer received it?',
    answer: 'Dijkstra',
    explanation: [
      'It is a shortest path question where the connections have different costs. That difference is the clue for Dijkstra’s algorithm.',
      'It always continues from the closest computer it hasn’t finished yet, and a min heap finds that one. The answer is the largest of the shortest times.',
    ],
    whyNot: {
      BFS: 'It counts cables. Three fast cables can beat one slow one, and BFS would miss that.',
      'Union-find':
        'It tells you whether the computers are connected, but not how long the signal takes.',
      'Topological sort': 'It needs a graph without circles, and cables can form circles.',
    },
    link: { href: '/tools/pathfinding-visualizer', title: 'Pathfinding visualizer' },
  }),
  question({
    id: 'extra-cable',
    topic: graphs,
    level: 'Medium',
    title: 'Redundant Connection (LeetCode 684)',
    prompt:
      'Cables are added to a network one at a time. Find the first one that connects two computers that could already reach each other.',
    answer: 'Union-find',
    explanation: [
      'Connections arrive one by one, and after each you ask whether two things are already in the same group. That is what union-find is for.',
      'For each cable, look up the group of both ends. Different groups: join them. Same group: this is the cable you are looking for. Each step takes almost O(1).',
    ],
    whyNot: {
      DFS: 'It gives the right answer if you search again before every cable, but that takes O(n²) in total.',
      'Topological sort': 'It works on arrows that go one way. Cables go both ways.',
      Dijkstra: 'You need a yes or no. How far apart the computers are doesn’t matter.',
    },
    link: { href: '/patterns/union-find', title: 'Union-find' },
  }),
  question({
    id: 'tree-levels',
    topic: graphs,
    level: 'Easy',
    title: 'Binary Tree Level Order Traversal (LeetCode 102)',
    prompt: 'Return the values of a binary tree one level at a time, from top to bottom.',
    answer: 'BFS',
    explanation: [
      '“One level at a time” is almost the definition of breadth-first search.',
      'Put the root in a queue. In each round, note how many nodes are in the queue, take out that many, and add their children. Each round is one level.',
    ],
    whyNot: {
      'Binary search': 'The tree isn’t sorted, and you need every value.',
      Heap: 'It would give you the values by size. You need them by level.',
      Backtracking: 'You visit every node once and never undo anything.',
    },
    link: { href: '/tools/binary-tree-visualizer', title: 'Tree traversal visualizer' },
  }),
  question({
    id: 'valid-search-tree',
    topic: graphs,
    level: 'Medium',
    title: 'Validate Binary Search Tree (LeetCode 98)',
    prompt:
      'Check that a binary tree is a real search tree: everything to the left of a node is smaller, and everything to the right is larger.',
    answer: 'DFS',
    explanation: [
      'The rule is about everything below a node, not only its two children. So each node has to know the limits set by all the nodes above it, and recursion can hand those down.',
      'Pass a lower and an upper limit. Going left, the current value becomes the upper limit. Going right, it becomes the lower one.',
    ],
    whyNot: {
      'Binary search':
        'It searches for one value and trusts that the tree is in order. That is the thing you have to check.',
      Heap: 'A heap has a different rule: each parent is smaller than its children, on both sides.',
      Greedy:
        'Checking each node against its own children feels like enough, but a wrong value can hide two levels down.',
    },
    link: {
      href: '/course/binary-search-tree-validate/walkthrough',
      title: 'Validate Binary Search Tree solution',
    },
  }),
  question({
    id: 'autocomplete',
    topic: graphs,
    level: 'Easy',
    title: 'Search Suggestions System (LeetCode 1268)',
    prompt:
      'You have a big list of words. After every letter someone types, show words that start with what they have typed so far.',
    answer: 'Trie',
    explanation: [
      '“Start with” is the clue. A trie stores words as paths of letters, so all words with the same beginning share the same path.',
      'For each letter typed, move down one node. Everything below that node is a match, and you never look at the words that don’t fit.',
    ],
    whyNot: {
      'Hash map or set':
        'It finds whole words. To find beginnings, you would have to store every beginning of every word.',
      Heap: 'It knows the smallest or largest word, and nothing about how words start.',
      'Union-find':
        'Words can share a long or a short beginning. Groups that you can only join don’t show that.',
    },
    link: { href: '/patterns/tries', title: 'Tries' },
  }),
  question({
    id: 'all-subsets',
    topic: choices,
    level: 'Easy',
    title: 'Subsets (LeetCode 78)',
    prompt: 'Return every subset of a list of different numbers, including the empty one.',
    answer: 'Backtracking',
    explanation: [
      '“Return every” means you have to build all of them, so look for a way to go through the choices without missing or repeating any.',
      'For each number, take it or leave it. Explore one choice, undo it, and explore the other. There are 2ⁿ subsets, so no method can do it in less than that.',
    ],
    whyNot: {
      'Dynamic programming':
        'It is good at counting or finding the best one without listing them all. Here you need the list.',
      Greedy:
        'It makes one choice at each step and never comes back, so it ends with a single subset.',
      'Sliding window':
        'It covers only neighbors. The subset of the first and last number would be missing.',
    },
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  }),
  question({
    id: 'bracket-strings',
    topic: choices,
    level: 'Medium',
    title: 'Generate Parentheses (LeetCode 22)',
    prompt:
      'Write out every valid string with n pairs of brackets, such as (()) and ()() for n = 2.',
    answer: 'Backtracking',
    explanation: [
      '“Every valid string” means building all of them, and the word “valid” lets you give up early on bad ones.',
      'Add one bracket at a time. An opening bracket is allowed while you have some left. A closing one is allowed while more are open than closed. Undo the last bracket and try the other.',
    ],
    whyNot: {
      Stack: 'It checks whether one string is valid. It doesn’t produce the strings.',
      Greedy: 'It would build one string and stop.',
      BFS: 'It could grow all the strings side by side, but then it keeps thousands of them in memory at once.',
    },
    link: { href: '/patterns/backtracking', title: 'Backtracking' },
  }),
  question({
    id: 'nonadjacent',
    topic: choices,
    level: 'Easy',
    title: 'House Robber (LeetCode 198)',
    prompt:
      'Each house on a street holds some money. Take as much as you can, but never from two houses next to each other.',
    answer: 'Dynamic programming',
    explanation: [
      'You want the most, and each choice limits the next one. When you reach a house, the best total so far is either the best without this house, or this house plus the best up to two houses back.',
      'Both of those are smaller versions of the same question, and you already have their answers.',
    ],
    whyNot: {
      Greedy:
        'Taking the richest house first can cost you its two neighbors. With 4, 5, 4 it takes 5 and misses 8.',
      'Sliding window':
        'The houses you take are never next to each other, so they don’t form a window.',
      Backtracking:
        'Trying every set of houses gives the right answer, but the number of sets explodes, and you only need the best total.',
    },
    link: { href: '/course/steal-packages/walkthrough', title: 'House Robber solution' },
  }),
  question({
    id: 'fewest-coins',
    topic: choices,
    level: 'Medium',
    title: 'Coin Change (LeetCode 322)',
    prompt:
      'You get a list of coin values and an amount. Find the fewest coins that add up to the amount. You can use each coin many times.',
    answer: 'Dynamic programming',
    explanation: [
      '“Fewest” with a free choice at every step suggests dynamic programming. The last coin you add leaves a smaller amount, and you need the fewest coins for that amount too.',
      'Work out the answer for 1, then 2, up to the full amount. For each one, try every coin as the last coin.',
    ],
    whyNot: {
      Greedy:
        'Taking the biggest coin first works for some sets of coins and fails for others. With coins 1, 3 and 4 and an amount of 6, it gives 4 + 1 + 1 instead of 3 + 3.',
      'Two pointers': 'They pick two numbers. Here you may need any number of coins.',
      'Binary search':
        'More coins doesn’t mean a larger amount, so there is no point where no turns into yes.',
    },
    link: { href: '/course/vending-machine/walkthrough', title: 'Coin Change solution' },
  }),
  question({
    id: 'edit-distance',
    topic: choices,
    level: 'Hard',
    title: 'Edit Distance (LeetCode 72)',
    prompt:
      'Turn one word into another by adding, removing or changing letters. Find the fewest changes.',
    answer: 'Dynamic programming',
    explanation: [
      'Two strings and a “fewest” or “longest” question is a well-known kind of dynamic programming. Compare the last letters. If they match, both words get shorter for free.',
      'If they don’t, there are three smaller problems, one for each kind of change. Keep the answers in a table with one row for each letter of one word and one column for each letter of the other.',
    ],
    whyNot: {
      'Two pointers':
        'They can compare letters, but at a mismatch they can’t know which of the three changes will turn out best.',
      Greedy:
        'Fixing each mismatch as you meet it can use too many changes. One added letter at the start may line up all the rest.',
      Trie: 'It finds words that start the same. These two words may have different beginnings.',
    },
    link: { href: '/patterns/dynamic-programming', title: 'Dynamic programming patterns' },
  }),
  question({
    id: 'equal-halves',
    topic: choices,
    level: 'Hard',
    title: 'Partition Equal Subset Sum (LeetCode 416)',
    prompt:
      'Can you split a list of positive whole numbers into two groups with the same sum? The numbers are small.',
    answer: 'Dynamic programming',
    explanation: [
      'Each group has to add up to half of the total, so the question is whether some of the numbers reach that sum. Each number can be used once, which makes it a knapsack problem.',
      'Go through the numbers and keep track of every sum you can reach. “The numbers are small” is a clue as well, because the table has one place for each possible sum.',
    ],
    whyNot: {
      Greedy:
        'Putting each number in the smaller group can fail. With 3, 3, 2, 2, 2 it ends with 7 and 5, although 3 + 3 = 2 + 2 + 2.',
      Backtracking: 'It tries up to 2ⁿ groups, many of them with a sum it has seen before.',
      'Two pointers': 'They can find two numbers with a given sum. A group can have any size.',
    },
    link: { href: '/patterns/dynamic-programming', title: 'Dynamic programming patterns' },
  }),
  question({
    id: 'most-meetings',
    topic: choices,
    level: 'Medium',
    title: 'Non-overlapping Intervals (LeetCode 435)',
    prompt:
      'You have one room and a list of meetings with a start and an end. Remove as few as possible so that none of them overlap.',
    answer: 'Greedy',
    explanation: [
      'Removing the fewest is the same as keeping the most. Sort the meetings by when they end, and always keep the next one that fits.',
      'It works because the meeting that ends first leaves the most time for the others. Swapping it into any best answer never makes that answer worse.',
    ],
    whyNot: {
      Backtracking:
        'It would try every set of meetings. One pass after sorting finds an answer that is just as good.',
      Heap: 'It tells you how many rooms you would need for all of them. Here there is one room.',
      'Union-find':
        'It would join meetings that overlap, directly or through others. In such a group, some meetings may still fit together.',
    },
    link: { href: '/patterns/greedy-algorithms', title: 'Greedy algorithms' },
  }),
  question({
    id: 'jump-game',
    topic: choices,
    level: 'Medium',
    title: 'Jump Game (LeetCode 55)',
    prompt:
      'Each number in an array says how far you may jump from there at most. Can you get from the first position to the last?',
    answer: 'Greedy',
    explanation: [
      'You don’t have to know which jumps to make. It’s enough to know the farthest position you can reach, because you can also stop anywhere before it.',
      'Go from left to right and update the farthest position. If you ever stand beyond it, the answer is no. One pass, O(n).',
    ],
    whyNot: {
      'Dynamic programming':
        'Marking for each position whether you can reach it is correct, but it can take O(n²). One number holds all you need.',
      BFS: 'It works, but it looks at every jump from every position, which can be n² jumps.',
      'Two pointers':
        'Coming from both ends doesn’t help, because you can’t tell from the end which earlier jumps reach it.',
    },
    link: { href: '/patterns/greedy-algorithms', title: 'Greedy algorithms' },
  }),
];
