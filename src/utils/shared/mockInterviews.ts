export interface MockQuestion {
  /** The lesson's address, where the problem can be solved in our editor. */
  id: string;
  name: string;
  leetcode?: number;
  level: 'Easy' | 'Medium';
  topic: string;
  /** What the interviewer says. It leaves things out on purpose. */
  prompt: string;
  /** What a good candidate asks, and the reply. */
  questions: { ask: string; answer: string }[];
  /** The plan to say first, and the one to write. */
  slow: { how: string; cost: string };
  fast: { how: string; cost: string };
  /** A nudge, a direction, and the idea. */
  hints: [string, string, string];
  inputs: string[];
  /** Trees are written level by level, with null for a missing child. */
  cases: { input: unknown[]; output: unknown; why: string }[];
  followUps: { ask: string; answer: string }[];
}

export const mockQuestions: MockQuestion[] = [
  {
    id: 'target-two-sum',
    name: 'Two Sum',
    leetcode: 1,
    level: 'Easy',
    topic: 'Arrays and hash maps',
    prompt: 'I have a list of numbers and a target. Find the pairs that add up to the target.',
    questions: [
      { ask: 'Do you want the numbers or their positions?', answer: 'The positions.' },
      { ask: 'One pair, or all of them?', answer: 'All of them, in any order.' },
      { ask: 'Can a number repeat?', answer: 'No, every number is different.' },
      { ask: 'What if no pair works?', answer: 'Return an empty list.' },
    ],
    slow: { how: 'Check every pair with two loops.', cost: 'O(n²) time, O(1) extra space' },
    fast: {
      how: 'Go through the list once. Keep a map from each number to its position, and look up the target minus the current number.',
      cost: 'O(n) time on average, O(n) space',
    },
    hints: [
      'For one number, what exactly are you looking for in the rest of the list?',
      'Could you remember the numbers you have already passed?',
      'Keep a map from number to position. At each number, look up the target minus that number.',
    ],
    inputs: ['nums', 'target'],
    cases: [
      { input: [[4, 1, 5, 2], 9], output: [[0, 2]], why: 'The ordinary case.' },
      {
        input: [[3, 4, 1, 8, 2], 5],
        output: [
          [1, 2],
          [0, 4],
        ],
        why: 'Two pairs.',
      },
      { input: [[5, 1], 10], output: [], why: "A number can't pair with itself." },
      { input: [[-2, 0, 2], 0], output: [[0, 2]], why: 'Negative numbers, and a target of 0.' },
      { input: [[], 3], output: [], why: 'Nothing to pair.' },
    ],
    followUps: [
      {
        ask: "The list is sorted, and you can't use extra memory. What changes?",
        answer:
          'Use two pointers, one at each end. If the sum is too small, move the left one. If it is too big, move the right one. O(n) time and O(1) extra space.',
      },
      {
        ask: 'What if numbers can repeat?',
        answer:
          'Store a list of positions for each number instead of one position. Then one lookup can give several pairs.',
      },
    ],
  },
  {
    id: 'valid-brackets',
    name: 'Valid Parentheses',
    leetcode: 20,
    level: 'Easy',
    topic: 'Stacks',
    prompt: 'I give you some text with brackets in it. Tell me whether the brackets are valid.',
    questions: [
      { ask: 'Which kinds of brackets?', answer: 'Round, square and curly.' },
      {
        ask: 'What does valid mean?',
        answer: 'Every bracket is closed by the same kind, in the right order.',
      },
      { ask: 'Can there be other characters?', answer: 'Yes, letters for example. Ignore them.' },
      { ask: 'Is empty text valid?', answer: 'Yes.' },
    ],
    slow: {
      how: 'Remove (), [] and {} from the text again and again until nothing changes. If no brackets are left, it was valid.',
      cost: 'O(n²) time, O(n) space',
    },
    fast: {
      how: 'Push every opening bracket on a stack. At a closing bracket, the top of the stack has to be its partner. At the end the stack has to be empty.',
      cost: 'O(n) time, O(n) space',
    },
    hints: [
      'When you meet a closing bracket, which opening bracket does it belong to?',
      'You need the most recent opening bracket. Which structure gives you the last thing you put in?',
      'Push opening brackets on a stack. At each closing bracket, pop and check that the two match.',
    ],
    inputs: ['text'],
    cases: [
      { input: ['([]{})'], output: true, why: 'The ordinary case.' },
      { input: ['([)]'], output: false, why: 'The right brackets in the wrong order.' },
      { input: [')('], output: false, why: 'Closing when the stack is empty.' },
      { input: ['(('], output: false, why: 'Something is still open at the end.' },
      { input: ['hello (world)'], output: true, why: 'Other characters.' },
      { input: [''], output: true, why: 'Empty text.' },
    ],
    followUps: [
      {
        ask: 'There is only one kind of bracket now. Can you use less memory?',
        answer:
          "Yes. Count up at an opening bracket and down at a closing one. If the count goes below 0, or isn't 0 at the end, the text is invalid. That needs O(1) space.",
      },
      {
        ask: 'Return the position of the first bad bracket.',
        answer:
          "Store positions on the stack next to the brackets. Return the position of a closing bracket that doesn't match. If the text ends first, return the lowest position left on the stack.",
      },
    ],
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    name: 'Best Time to Buy and Sell Stock',
    leetcode: 121,
    level: 'Easy',
    topic: 'Arrays and hash maps',
    prompt:
      "Here are a stock's prices, one for each day. What's the most money you could have made?",
    questions: [
      { ask: 'How many times can I trade?', answer: 'Buy once and sell once.' },
      { ask: 'Do I have to sell on a later day?', answer: 'Yes.' },
      { ask: 'What if the price only falls?', answer: "Then you don't trade. Return 0." },
      { ask: 'Can the list be empty?', answer: 'Yes. Return 0.' },
    ],
    slow: {
      how: 'Try every buying day with every later selling day.',
      cost: 'O(n²) time, O(1) space',
    },
    fast: {
      how: 'Walk through the prices once and remember the lowest one so far. Each day, see what selling today would earn.',
      cost: 'O(n) time, O(1) space',
    },
    hints: [
      'Say you sell on day 5. Which day should you have bought?',
      'What do you need to remember about the days before today?',
      'Keep the lowest price so far, and the best profit from selling today.',
    ],
    inputs: ['prices'],
    cases: [
      { input: [[9, 2, 4, 3, 8, 5]], output: 6, why: 'The ordinary case.' },
      { input: [[9, 2, 4, 1]], output: 2, why: 'The lowest price comes too late to use.' },
      { input: [[7, 5, 3]], output: 0, why: 'The price only falls.' },
      { input: [[4]], output: 0, why: 'One day, so nothing to sell.' },
      { input: [[]], output: 0, why: 'No days.' },
    ],
    followUps: [
      {
        ask: 'Now you can trade as often as you like, with one share at a time.',
        answer:
          'Add up every rise from one day to the next. A long climb is the same as many small ones, so this gives the most.',
      },
      {
        ask: 'Tell me which days to buy and sell, too.',
        answer:
          'Store the day of the lowest price. When you find a better profit, save that day and today.',
      },
    ],
  },
  {
    id: 'catch-the-hacker',
    name: 'Most Frequent Element',
    level: 'Easy',
    topic: 'Arrays and hash maps',
    prompt: 'Here is a list of email addresses from a sign-up form. Which one appears most often?',
    questions: [
      { ask: 'Can two addresses tie?', answer: 'No, one always appears more than the others.' },
      {
        ask: 'Are upper and lower case the same?',
        answer: "Good question. Assume they're already in lower case.",
      },
      { ask: 'How long is the list?', answer: 'Long. Comparing every pair would be too slow.' },
    ],
    slow: {
      how: 'For each address, count it by going through the whole list.',
      cost: 'O(n²) time, O(1) space',
    },
    fast: {
      how: 'Count every address in a hash map, then return the one with the highest count.',
      cost: 'O(n) time on average, O(n) space',
    },
    hints: [
      'What work are you repeating for an address you have already counted?',
      'Could you count all of them in one pass?',
      'Use a map from address to count. Keep the best one as you go.',
    ],
    inputs: ['emails'],
    cases: [
      {
        input: [['a@x.com', 'b@x.com', 'a@x.com']],
        output: 'a@x.com',
        why: 'The ordinary case.',
      },
      {
        input: [['a@x.com', 'b@x.com', 'b@x.com', 'c@x.com', 'b@x.com']],
        output: 'b@x.com',
        why: "The answer isn't the first address.",
      },
      { input: [['a@x.com']], output: 'a@x.com', why: 'One address.' },
    ],
    followUps: [
      {
        ask: 'Return the ten most common addresses.',
        answer:
          'Count first. Then keep a min-heap with ten entries and drop the smallest when an eleventh comes in. That is O(n log 10), which is O(n).',
      },
      {
        ask: 'One address fills more than half of the list. Can you find it without the map?',
        answer:
          'Yes, with the Boyer-Moore vote. Keep one candidate and a counter. The same address adds 1, another takes 1 away, and at 0 the next address becomes the candidate. O(1) space.',
      },
    ],
  },
  {
    id: 'reverse-a-linked-list',
    name: 'Reverse Linked List',
    leetcode: 206,
    level: 'Easy',
    topic: 'Linked lists',
    prompt: 'Reverse a linked list for me.',
    questions: [
      { ask: 'Is it singly linked?', answer: 'Yes, each node only knows the next one.' },
      {
        ask: 'Can I build a new list?',
        answer: 'No, change the links in the list you have.',
      },
      { ask: 'What do I return?', answer: 'The new head, which used to be the last node.' },
      { ask: 'Can it be empty?', answer: 'Handle it if you can. Return null.' },
    ],
    slow: {
      how: 'Copy the values into an array, then write them back in the opposite order.',
      cost: 'O(n) time, O(n) space',
    },
    fast: {
      how: 'Walk the list with a previous and a current pointer. Save the next node, point current back at previous, then move both forward.',
      cost: 'O(n) time, O(1) space',
    },
    hints: [
      'Look at one node. Where should its link point afterwards?',
      'If you change that link, what do you lose? Save it first.',
      'Keep previous and current. Save current.next, point current at previous, then move both along.',
    ],
    inputs: ['list'],
    cases: [
      { input: [[1, 2, 3, 4]], output: [4, 3, 2, 1], why: 'The ordinary case.' },
      { input: [[1, 2]], output: [2, 1], why: 'The old head has to end up pointing at null.' },
      { input: [[7]], output: [7], why: 'One node.' },
      { input: [[]], output: [], why: 'An empty list.' },
    ],
    followUps: [
      {
        ask: 'Can you do it with recursion? What does that cost?',
        answer:
          "Reverse the rest of the list first, then make the next node point back at this one and clear this one's link. It takes O(n) space on the call stack.",
      },
      {
        ask: 'Reverse only positions 2 to 4.',
        answer:
          'Walk to the node before position 2 and keep it. Reverse the three nodes, then connect both ends. A dummy node before the head covers the case where position 1 is included.',
      },
    ],
  },
  {
    id: 'combine-blockchains',
    name: 'Merge Two Sorted Lists',
    leetcode: 21,
    level: 'Easy',
    topic: 'Linked lists',
    prompt: 'You have two sorted linked lists. Turn them into one.',
    questions: [
      { ask: 'Should the result be sorted too?', answer: 'Yes.' },
      { ask: 'Can I reuse the nodes?', answer: 'Please do. No copies.' },
      { ask: 'Can both lists hold the same value?', answer: 'Yes. Keep both.' },
      { ask: 'Can the lists have different lengths?', answer: 'Yes.' },
    ],
    slow: {
      how: 'Put all the values in an array, sort it, and build a new list.',
      cost: 'O((n + m) log(n + m)) time, O(n + m) space',
    },
    fast: {
      how: 'Compare the front nodes, attach the smaller one to the result, and move forward in that list. When one list ends, attach the rest of the other.',
      cost: 'O(n + m) time, O(1) space',
    },
    hints: [
      'Which node has to come first in the result? You only need to look at two.',
      'What is left to do when one of the lists runs out?',
      'Start with a dummy node and a tail pointer. Attach the smaller front node each time, then attach what is left.',
    ],
    inputs: ['list1', 'list2'],
    cases: [
      {
        input: [
          [1, 2, 4],
          [1, 3, 4],
        ],
        output: [1, 1, 2, 3, 4, 4],
        why: 'The ordinary case.',
      },
      {
        input: [
          [1, 2],
          [5, 6, 7],
        ],
        output: [1, 2, 5, 6, 7],
        why: 'One list ends early.',
      },
      { input: [[5], [1]], output: [1, 5], why: 'The second list goes first.' },
      { input: [[3], [3]], output: [3, 3], why: 'Equal values.' },
    ],
    followUps: [
      {
        ask: 'Now there are k sorted lists.',
        answer:
          'Keep the front node of every list in a min-heap. Take the smallest and add the next node from its list. With n nodes in total that is O(n log k).',
      },
      {
        ask: 'Why use a dummy node?',
        answer:
          'Without it, the first node you attach needs its own case, because there is no tail yet. With it, every node is attached the same way.',
      },
    ],
  },
  {
    id: 'first-bad-version',
    name: 'First Bad Version',
    leetcode: 278,
    level: 'Easy',
    topic: 'Binary search',
    prompt:
      'We have n versions of a product, and at some point one of them broke. Find the first broken version. You can call isBadVersion on any version.',
    questions: [
      { ask: 'Are all versions after the bad one bad too?', answer: 'Yes.' },
      { ask: 'Is there always a bad version?', answer: 'Yes, at least one.' },
      { ask: 'Do versions start at 0 or 1?', answer: 'At 1.' },
      {
        ask: 'Is isBadVersion slow?',
        answer: 'Assume it is. Call it as few times as you can.',
      },
    ],
    slow: {
      how: 'Check version 1, then 2, and so on until one is bad.',
      cost: 'O(n) calls, O(1) space',
    },
    fast: {
      how: 'Binary search. If the middle version is good, look after it. If it is bad, it could be the first one, so keep it and look before it.',
      cost: 'O(log n) calls, O(1) space',
    },
    hints: [
      'You check version 50 and it is good. What do you know about versions 1 to 49?',
      'Every check can rule out half of what is left.',
      'Binary search. When the middle is bad, set the high end to the middle, not to the one before it.',
    ],
    inputs: ['n', 'the first bad version'],
    cases: [
      { input: [5, 4], output: 4, why: 'The ordinary case.' },
      { input: [10, 1], output: 1, why: 'The first version is bad.' },
      { input: [10, 10], output: 10, why: 'Only the last one is bad.' },
      { input: [1, 1], output: 1, why: 'One version.' },
    ],
    followUps: [
      {
        ask: 'How many calls do you need for a million versions?',
        answer: 'About 20, because halving a million 20 times gets you to 1.',
      },
      {
        ask: 'What can go wrong with (low + high) / 2 when n is huge?',
        answer:
          'In languages with 32-bit integers the sum can overflow. Use low + (high - low) / 2 there.',
      },
    ],
  },
  {
    id: 'binary-tree-max-depth',
    name: 'Maximum Depth of Binary Tree',
    leetcode: 104,
    level: 'Easy',
    topic: 'Trees',
    prompt: 'How deep is this binary tree?',
    questions: [
      {
        ask: 'Do I count nodes or the edges between them?',
        answer: 'Edges, so a single node has depth 0.',
      },
      { ask: 'What about an empty tree?', answer: 'Return -1.' },
      { ask: 'Is the tree balanced?', answer: "Don't count on it." },
    ],
    slow: {
      how: 'Walk from the root to every leaf separately and keep the longest walk.',
      cost: 'O(n × h) time for a tree of height h',
    },
    fast: {
      how: 'The depth of a tree is 1 plus the depth of its deeper side. An empty tree is -1.',
      cost: 'O(n) time, O(h) space for a tree of height h',
    },
    hints: [
      'If you knew the depth of both sides, could you give the answer for the root?',
      'What should the answer be for an empty tree, so that a single node gives 0?',
      'Return -1 for an empty tree, and otherwise 1 plus the larger of the two sides.',
    ],
    inputs: ['tree'],
    cases: [
      {
        input: [[9, 5, 22, 1, 7, null, 30, null, null, null, null, 25]],
        output: 3,
        why: 'The ordinary case.',
      },
      { input: [[1, null, 2, null, 3]], output: 2, why: 'Everything on one side.' },
      { input: [[42]], output: 0, why: 'One node.' },
      { input: [[]], output: -1, why: 'An empty tree.' },
    ],
    followUps: [
      {
        ask: 'The tree could have a million nodes in one long line. What happens?',
        answer:
          'The recursion can run out of stack. Use a loop with your own stack or queue of nodes and depths.',
      },
      {
        ask: 'Find the depth of the closest leaf instead.',
        answer:
          'Go through the tree level by level and stop at the first node with no children. That can finish without seeing the whole tree.',
      },
    ],
  },
  {
    id: 'three-moves',
    name: 'Climbing Stairs',
    leetcode: 70,
    level: 'Easy',
    topic: 'Dynamic programming',
    prompt:
      'In a board game you can move 1, 2 or 3 spots at a time. How many ways are there to get to the end?',
    questions: [
      { ask: 'Do I need to land exactly on the last spot?', answer: 'Yes.' },
      { ask: 'Is 1 then 2 different from 2 then 1?', answer: 'Yes, the order counts.' },
      { ask: 'What about a board of length 0?', answer: 'Say there is 1 way: do nothing.' },
    ],
    slow: {
      how: 'Try every move from every spot with recursion.',
      cost: 'Exponential time, O(n) space for the calls',
    },
    fast: {
      how: 'The ways to reach a spot are the ways to reach the three spots before it, added up. Keep only the last three numbers.',
      cost: 'O(n) time, O(1) space',
    },
    hints: [
      'Think about the last move. Where could you have been just before it?',
      'Are you working out the same spot more than once?',
      'ways(n) = ways(n - 1) + ways(n - 2) + ways(n - 3). Build it up from 0.',
    ],
    inputs: ['n'],
    cases: [
      { input: [4], output: 7, why: 'The ordinary case.' },
      { input: [3], output: 4, why: 'The first time a move of 3 fits.' },
      { input: [1], output: 1, why: 'Only one move is possible.' },
      { input: [0], output: 1, why: 'The rule you agreed on.' },
    ],
    followUps: [
      {
        ask: 'What if the allowed moves are a list I give you?',
        answer:
          'For each spot, add up the ways for every move that fits. That is O(n × moves) time, and an array of n + 1 counts.',
      },
      {
        ask: 'Some spots are blocked. What changes?',
        answer: 'A blocked spot has 0 ways. The rest of the code stays the same.',
      },
    ],
  },
  {
    id: 'product-array',
    name: 'Product of Array Except Self',
    leetcode: 238,
    level: 'Medium',
    topic: 'Arrays and hash maps',
    prompt: 'For every number in a list, give me the product of all the other numbers.',
    questions: [
      { ask: 'Can I divide?', answer: 'No.' },
      { ask: 'Can the list contain zeros?', answer: 'Yes, more than one.' },
      { ask: 'Can the products get too large?', answer: 'No, they fit.' },
      {
        ask: 'Does the list I return count as extra space?',
        answer: 'No. Try to use nothing else that grows.',
      },
    ],
    slow: {
      how: 'For each position, multiply all the others.',
      cost: 'O(n²) time, O(1) extra space',
    },
    fast: {
      how: 'Each answer is the product of everything to the left times everything to the right. Fill in the left products going forward, then multiply in the right ones going back.',
      cost: 'O(n) time, O(1) extra space',
    },
    hints: [
      'What work do two neighboring positions have in common?',
      'Split the others in two groups: the ones before this position and the ones after it.',
      'One pass from the left stores the product so far. One pass from the right multiplies in the rest.',
    ],
    inputs: ['nums'],
    cases: [
      { input: [[2, 3, 4, 5]], output: [60, 40, 30, 24], why: 'The ordinary case.' },
      { input: [[2, 0, 4]], output: [0, 8, 0], why: 'One zero.' },
      { input: [[0, 3, 0]], output: [0, 0, 0], why: 'Two zeros.' },
      { input: [[-1, 2, -3]], output: [-6, 3, -2], why: 'Negative numbers.' },
    ],
    followUps: [
      {
        ask: 'If you could divide, what would go wrong?',
        answer:
          "Zeros. With one zero, only its own position has an answer that isn't 0. With two, every answer is 0. You would have to count them.",
      },
      {
        ask: 'Can you explain why the second pass needs only one variable?',
        answer:
          'Going back, you only need the product of what you have already passed. The left products are already in the answer.',
      },
    ],
  },
  {
    id: 'group-permutations-of-palindromes',
    name: 'Group Anagrams',
    leetcode: 49,
    level: 'Medium',
    topic: 'Arrays and hash maps',
    prompt:
      'Here is a list of words. Group the ones that use the same letters, but only if the letters could spell a palindrome.',
    questions: [
      {
        ask: 'Same letters, and each the same number of times?',
        answer: 'Yes. The words in a group are anagrams of each other.',
      },
      {
        ask: 'When can letters spell a palindrome?',
        answer: 'You tell me. When could you rearrange a word so it reads the same both ways?',
      },
      { ask: "What about words that can't?", answer: 'Leave them out.' },
      { ask: 'Does the order of the groups matter?', answer: 'No.' },
    ],
    slow: {
      how: 'Compare every word with every other word to see whether they are anagrams.',
      cost: 'O(n² × k) time for n words of up to k letters',
    },
    fast: {
      how: 'Skip words where more than one letter appears an odd number of times. For the rest, sort the letters and use that as the key in a map.',
      cost: 'O(n × k log k) time, O(n × k) space',
    },
    hints: [
      'What do all the words in a group have in common?',
      'Can you turn each word into something that is the same for the whole group?',
      'Sort the letters of each word and use that as a map key. For the palindrome part, count the letters that appear an odd number of times.',
    ],
    inputs: ['words'],
    cases: [
      {
        input: [['naa', 'aan', 'todo', 'doto', 'code']],
        output: [['naa', 'aan']],
        why: 'The ordinary case.',
      },
      { input: [['bob', 'racecar']], output: [['bob'], ['racecar']], why: 'Groups of one.' },
      { input: [['abc', 'cab']], output: [], why: "Anagrams that can't be a palindrome." },
      {
        input: [['aab', 'abb']],
        output: [['aab'], ['abb']],
        why: 'The same letters, but not as often.',
      },
      { input: [[]], output: [], why: 'No words.' },
    ],
    followUps: [
      {
        ask: 'The words are very long. Can you avoid sorting them?',
        answer:
          'Count the letters and use the counts as the key, such as "2a1b". That is O(k) for each word instead of O(k log k).',
      },
      {
        ask: 'Why is at most one odd letter allowed?',
        answer:
          'In a palindrome every letter needs a partner on the other side, except the one in the middle.',
      },
    ],
  },
  {
    id: 'interview-scheduler',
    name: 'Merge Intervals',
    leetcode: 56,
    level: 'Medium',
    topic: 'Arrays and hash maps',
    prompt: 'I have a list of meetings. When are people busy?',
    questions: [
      {
        ask: 'What does a meeting look like?',
        answer: 'A start and an end, such as 9 to 10.5, which is 10:30.',
      },
      {
        ask: 'So you want overlapping meetings joined into one block?',
        answer: 'Exactly.',
      },
      { ask: 'Are they sorted?', answer: 'No.' },
      {
        ask: 'If one ends when the next starts, are they one block?',
        answer: 'Yes, 1 to 3 and 3 to 5 become 1 to 5.',
      },
    ],
    slow: {
      how: 'Compare every pair, join the ones that overlap, and repeat until nothing changes.',
      cost: 'O(n²) time or worse',
    },
    fast: {
      how: 'Sort by start time. Go through the meetings and either extend the last block or start a new one.',
      cost: 'O(n log n) time, O(n) space for the result',
    },
    hints: [
      'What makes this hard when the meetings come in any order?',
      'If they were sorted by start time, which block could the next meeting overlap?',
      'Sort by start. If a meeting starts before the last block ends, set the end to the later of the two ends.',
    ],
    inputs: ['meetings'],
    cases: [
      {
        input: [
          [
            [1, 3],
            [2, 6],
            [8, 10],
          ],
        ],
        output: [
          [1, 6],
          [8, 10],
        ],
        why: 'The ordinary case.',
      },
      {
        input: [
          [
            [1, 10],
            [2, 3],
          ],
        ],
        output: [[1, 10]],
        why: 'One meeting inside another.',
      },
      {
        input: [
          [
            [1, 3],
            [3, 5],
          ],
        ],
        output: [[1, 5]],
        why: 'They only touch.',
      },
      {
        input: [
          [
            [8, 9],
            [1, 2],
          ],
        ],
        output: [
          [1, 2],
          [8, 9],
        ],
        why: 'Not sorted, no overlap.',
      },
      { input: [[]], output: [], why: 'No meetings.' },
    ],
    followUps: [
      {
        ask: 'The list is already merged and sorted. Add one new meeting.',
        answer:
          'Copy the blocks that end before it starts, merge the ones that overlap it, then copy the rest. O(n), with no sorting.',
      },
      {
        ask: 'How many rooms do you need for all the meetings?',
        answer:
          'Sort the starts and the ends separately and walk through both. A start adds a room and an end frees one. The highest count is the answer.',
      },
    ],
  },
  {
    id: 'walk-a-matrix',
    name: 'Spiral Matrix',
    leetcode: 54,
    level: 'Medium',
    topic: 'Arrays and hash maps',
    prompt: 'Give me the numbers in this grid in spiral order.',
    questions: [
      {
        ask: 'Where do I start, and which way do I go?',
        answer: 'Top left, then clockwise, in toward the middle.',
      },
      { ask: 'Is the grid square?', answer: 'Not always.' },
      { ask: 'Can it be empty?', answer: 'Yes. Return an empty list.' },
    ],
    slow: {
      how: 'Walk step by step, mark the cells you have seen in a second grid, and turn when you hit an edge or a marked cell.',
      cost: 'O(m × n) time, O(m × n) space',
    },
    fast: {
      how: 'Keep four boundaries: top, bottom, left and right. Walk one side, move that boundary in, and check that something is left before the bottom and the left side.',
      cost: 'O(m × n) time, O(1) extra space',
    },
    hints: [
      'After you have walked along the top row, what is left of the problem?',
      "How would you describe the part you haven't visited with four numbers?",
      'Keep top, bottom, left and right. After each side, move its boundary in by one.',
    ],
    inputs: ['grid'],
    cases: [
      {
        input: [
          [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ],
        ],
        output: [1, 2, 3, 6, 9, 8, 7, 4, 5],
        why: 'The ordinary case.',
      },
      {
        input: [
          [
            [1, 2, 3],
            [4, 5, 6],
          ],
        ],
        output: [1, 2, 3, 6, 5, 4],
        why: 'More columns than rows.',
      },
      { input: [[[1, 2, 3]]], output: [1, 2, 3], why: 'One row. Easy to read twice.' },
      { input: [[[1], [2], [3]]], output: [1, 2, 3], why: 'One column.' },
      { input: [[]], output: [], why: 'An empty grid.' },
    ],
    followUps: [
      {
        ask: 'Now fill an n by n grid with 1, 2, 3 and so on in the same order.',
        answer: 'The same four boundaries. Write a counter instead of reading a cell.',
      },
      {
        ask: 'Which part of your code is most likely to have a bug?',
        answer:
          'The checks before the bottom row and the left column. Without them, a grid with one row or one column is read twice.',
      },
    ],
  },
  {
    id: 'max-min-stack',
    name: 'Min Stack',
    leetcode: 155,
    level: 'Medium',
    topic: 'Stacks',
    prompt: 'Build a stack that can also tell me its smallest and largest value.',
    questions: [
      { ask: 'How fast should those be?', answer: 'O(1), like push and pop.' },
      {
        ask: 'Should asking for the smallest value remove it?',
        answer: 'No, it only tells you.',
      },
      {
        ask: 'What if the stack is empty?',
        answer: 'Nobody will call pop, peek, min or max then.',
      },
      { ask: 'Can values repeat?', answer: 'Yes.' },
    ],
    slow: {
      how: 'Go through the whole stack each time someone asks for the smallest or largest value.',
      cost: 'O(n) time for each question, no extra space',
    },
    fast: {
      how: 'Keep two more stacks, one for the smallest values and one for the largest. Push when a value ties or beats the top, and pop when that value leaves.',
      cost: 'O(1) time for everything, O(n) space',
    },
    hints: [
      'You pop the smallest value. How do you know what the smallest one is now?',
      'Every value could remember something about the stack at the moment it was pushed.',
      'Keep a second stack of minimums. Push when the new value is less than or equal to its top, and pop when the value you remove equals its top.',
    ],
    inputs: ['calls'],
    cases: [
      {
        input: [['push 5', 'push 2', 'push 7', 'min', 'max']],
        output: [2, 7],
        why: 'The ordinary case.',
      },
      {
        input: [['push 5', 'push 2', 'pop', 'min', 'max']],
        output: [5, 5],
        why: 'The smallest value leaves.',
      },
      {
        input: [['push 2', 'push 2', 'pop', 'min']],
        output: [2],
        why: 'The smallest value was in there twice.',
      },
      { input: [['push -1', 'min', 'max']], output: [-1, -1], why: 'One value is both.' },
    ],
    followUps: [
      {
        ask: 'Why "less than or equal" and not just "less than"?',
        answer:
          'Push 2 twice and pop once. With "less than", the only 2 on the second stack is gone, although a 2 is still in the main one.',
      },
      {
        ask: 'Do the same for a queue.',
        answer:
          'Build the queue from two of these stacks. The smallest value is the smaller of the two minimums. Each operation is O(1) on average over many calls.',
      },
    ],
  },
  {
    id: 'shifted-search',
    name: 'Search in Rotated Sorted Array',
    leetcode: 33,
    level: 'Medium',
    topic: 'Binary search',
    prompt: 'Someone took a sorted list and moved the first part to the end. Find a number in it.',
    questions: [
      { ask: 'Do I return the position?', answer: "Yes, or -1 if the number isn't there." },
      { ask: 'Can numbers repeat?', answer: 'No.' },
      { ask: 'Could it be shifted by 0?', answer: 'Yes, then it is just sorted.' },
      { ask: 'How fast should it be?', answer: 'Faster than looking at every number.' },
    ],
    slow: { how: 'Look at every number.', cost: 'O(n) time, O(1) space' },
    fast: {
      how: 'Binary search. One half around the middle is always in order. Check whether the target is inside that half, and go there or to the other one.',
      cost: 'O(log n) time, O(1) space',
    },
    hints: [
      'Cut [4, 5, 6, 0, 1, 2] in the middle. What do you notice about the two halves?',
      'One half is always in order. How can you tell which?',
      'If the first number is at most the middle one, the left half is in order. Then check whether the target lies between them.',
    ],
    inputs: ['nums', 'target'],
    cases: [
      { input: [[3, 4, 5, 6, 0, 1, 2], 1], output: 5, why: 'The ordinary case.' },
      { input: [[1, 2, 3, 4], 3], output: 2, why: 'Not shifted at all.' },
      { input: [[2, 1], 1], output: 1, why: 'Two numbers. Many wrong comparisons fail here.' },
      { input: [[4, 5, 1, 2], 3], output: -1, why: "The number isn't there." },
      { input: [[], 1], output: -1, why: 'An empty list.' },
    ],
    followUps: [
      {
        ask: 'Find the smallest number instead.',
        answer:
          'Compare the middle with the last number. If the middle is larger, the smallest is to the right of it. If not, it is the middle or to the left.',
      },
      {
        ask: 'What if numbers can repeat?',
        answer:
          "In [1, 1, 0, 1, 1] the ends and the middle are the same, so you can't tell which half is in order. Drop one from each end and carry on. The worst case becomes O(n).",
      },
    ],
  },
  {
    id: 'sorted-matrix-search',
    name: 'Search a 2D Matrix II',
    leetcode: 240,
    level: 'Medium',
    topic: 'Binary search',
    prompt: 'This grid of numbers is sorted. Find a number in it.',
    questions: [
      {
        ask: 'Sorted how?',
        answer: 'Every row goes up from left to right, and every column from top to bottom.',
      },
      {
        ask: 'Is the first number of a row larger than the last one of the row above?',
        answer: 'Not always.',
      },
      { ask: 'What should I return?', answer: 'The row and column, or [-1, -1].' },
      { ask: 'Can numbers repeat?', answer: 'No.' },
    ],
    slow: {
      how: 'Look at every cell, or run a binary search on every row.',
      cost: 'O(m × n) time, or O(m log n) with the binary searches',
    },
    fast: {
      how: 'Start in the bottom left corner. If the number is too large, move up. If it is too small, move right.',
      cost: 'O(m + n) time, O(1) space',
    },
    hints: [
      'You look at one cell and it is too large. Which other cells does that rule out?',
      'Is there a corner where one direction goes up and the other goes down?',
      'Start bottom left. Up makes the number smaller and right makes it larger, so every step rules out a row or a column.',
    ],
    inputs: ['grid', 'target'],
    cases: [
      {
        input: [
          [
            [0, 2, 5],
            [1, 4, 9],
            [3, 7, 14],
          ],
          7,
        ],
        output: [2, 1],
        why: 'The ordinary case.',
      },
      {
        input: [
          [
            [0, 2, 5],
            [1, 4, 9],
            [3, 7, 14],
          ],
          5,
        ],
        output: [0, 2],
        why: 'The far corner.',
      },
      {
        input: [
          [
            [0, 2, 5],
            [1, 4, 9],
            [3, 7, 14],
          ],
          6,
        ],
        output: [-1, -1],
        why: 'Between two numbers.',
      },
      { input: [[[]], 1], output: [-1, -1], why: 'An empty grid.' },
    ],
    followUps: [
      {
        ask: 'Could you start in the top left corner?',
        answer:
          "No. From there both directions make the number larger, so a number that is too small doesn't tell you where to go.",
      },
      {
        ask: 'What if every row starts after the last number of the row above?',
        answer:
          'Then the grid is one long sorted list. One binary search does it in O(log(m × n)). Position p is row p / n and column p % n.',
      },
    ],
  },
  {
    id: 'mirror-delete',
    name: 'Remove Nth Node From End of List',
    leetcode: 19,
    level: 'Medium',
    topic: 'Linked lists',
    prompt: 'Delete a node from a linked list, counting from the end.',
    questions: [
      { ask: 'Is the last node number 0 or number 1?', answer: 'Number 0. Call the input k.' },
      { ask: 'Do I know how long the list is?', answer: 'No.' },
      { ask: 'What if k is too large?', answer: 'Return the list as it is.' },
      { ask: 'How many passes can I make?', answer: 'Do it in one.' },
    ],
    slow: {
      how: 'Walk the list once to count it, then walk again to the node before the one to delete.',
      cost: 'O(n) time in two passes, O(1) space',
    },
    fast: {
      how: 'Move one pointer ahead first, then move two together. When the front one is at the end, the back one is just before the node to delete.',
      cost: 'O(n) time in one pass, O(1) space',
    },
    hints: [
      'When you reach the last node, where would you like a second pointer to be?',
      'Two pointers can keep a fixed distance between them.',
      'Send the front pointer ahead by k + 1 nodes, then move both until the front one is on the last node.',
    ],
    inputs: ['list', 'k'],
    cases: [
      { input: [[1, 2, 3, 4, 5], 1], output: [1, 2, 3, 5], why: 'The ordinary case.' },
      { input: [[1, 2, 3], 0], output: [1, 2], why: 'The last node.' },
      { input: [[1, 2, 3], 2], output: [2, 3], why: 'The head. It has no node before it.' },
      { input: [[1, 2, 3], 3], output: [1, 2, 3], why: 'k is one too large.' },
      { input: [[1], 0], output: [], why: 'Nothing is left.' },
    ],
    followUps: [
      {
        ask: 'How does a dummy node help here?',
        answer:
          'It stands before the head, so the head has a node before it like all the others. Deleting the head stops being a special case.',
      },
      {
        ask: 'Is one pass really faster than two?',
        answer:
          'Not in Big O, since both are O(n). Both pointers together also follow about as many links. One pass matters when you can only read the data once.',
      },
    ],
  },
  {
    id: 'binary-search-tree-validate',
    name: 'Validate Binary Search Tree',
    leetcode: 98,
    level: 'Medium',
    topic: 'Trees',
    prompt: 'Is this binary tree a binary search tree?',
    questions: [
      {
        ask: 'Does everything on the left have to be smaller, or just the left child?',
        answer: 'Everything on the left. And everything on the right is larger.',
      },
      { ask: 'Are equal values allowed?', answer: 'No.' },
      { ask: 'Is a tree with one node valid?', answer: 'Yes.' },
    ],
    slow: {
      how: 'At every node, find the largest value on the left and the smallest on the right, and compare.',
      cost: 'O(n × h) time for a tree of height h',
    },
    fast: {
      how: 'Give every node a lower and an upper limit. Going left, the current value becomes the upper limit. Going right, it becomes the lower one.',
      cost: 'O(n) time, O(h) space',
    },
    hints: [
      'Can you draw a tree where every child is on the right side of its parent, but the answer is still no?',
      'What does a node need to know about the nodes above it?',
      'Pass a lower and an upper limit down. Each step left or right tightens one of them.',
    ],
    inputs: ['tree'],
    cases: [
      { input: [[9, 5, 22, 1, 7]], output: true, why: 'The ordinary case.' },
      {
        input: [[9, 5, 22, 1, 10]],
        output: false,
        why: 'The 10 is fine for its parent, but not for the 9.',
      },
      { input: [[5, 5]], output: false, why: 'Equal values.' },
      { input: [[5, null, 4]], output: false, why: 'A smaller value on the right.' },
      { input: [[3]], output: true, why: 'One node.' },
    ],
    followUps: [
      {
        ask: 'Do you know another way to do it?',
        answer:
          'Visit the nodes in order: left, node, right. In a binary search tree the values come out going up, so compare each one with the one before.',
      },
      {
        ask: 'What do you use as the first limits?',
        answer:
          'None at all, such as null. If you start with the smallest and largest integer, a node with exactly that value is wrongly rejected.',
      },
    ],
  },
  {
    id: 'closest-common-ancestor-in-binary-tree',
    name: 'Lowest Common Ancestor of a Binary Tree',
    leetcode: 236,
    level: 'Medium',
    topic: 'Trees',
    prompt: 'I give you two values in a binary tree. Find the closest node above both of them.',
    questions: [
      { ask: 'Is it a binary search tree?', answer: 'No, just a binary tree.' },
      { ask: 'Are both values always in the tree?', answer: 'Yes, and all values are different.' },
      {
        ask: 'Can one of the two be the answer?',
        answer: 'Yes. If one is above the other, return that one.',
      },
      { ask: 'Do nodes know their parent?', answer: 'No.' },
    ],
    slow: {
      how: 'Find the path from the root to each value. The last node the two paths share is the answer.',
      cost: 'O(n) time, O(n) space for the paths',
    },
    fast: {
      how: 'Search both sides of every node. If each side finds one of the values, this node is the answer. If only one side finds something, pass that up.',
      cost: 'O(n) time, O(h) space for a tree of height h',
    },
    hints: [
      'If one value is on the left of a node and the other on the right, what do you know?',
      'What could a recursive call report back to the node above it?',
      'Return the node when it is one of the two. When both sides return something, you are at the answer.',
    ],
    inputs: ['tree', 'first', 'second'],
    cases: [
      { input: [[9, 5, 4, 1, 7, null, null, 42, 10], 10, 7], output: 5, why: 'The ordinary case.' },
      {
        input: [[9, 5, 4, 1, 7, null, null, 42, 10], 5, 42],
        output: 5,
        why: 'One is above the other.',
      },
      {
        input: [[9, 5, 4, 1, 7, null, null, 42, 10], 42, 4],
        output: 9,
        why: 'The answer is the root.',
      },
    ],
    followUps: [
      {
        ask: 'And if it is a binary search tree?',
        answer:
          'Start at the root. If both values are smaller, go left. If both are larger, go right. The first node between them is the answer. O(h) time and O(1) space.',
      },
      {
        ask: 'What if one of the values might not be in the tree?',
        answer:
          'This version would return the one it found. Count how many you have seen, and only trust the answer if it is two.',
      },
    ],
  },
  {
    id: 'count-islands',
    name: 'Number of Islands',
    leetcode: 200,
    level: 'Medium',
    topic: 'Graphs and backtracking',
    prompt: 'This grid is a map. # is land and ~ is water. How many islands are there?',
    questions: [
      { ask: 'Do corners connect land?', answer: 'No, only up, down, left and right.' },
      { ask: 'Is there water all around the map?', answer: 'Yes, treat the edges like that.' },
      { ask: 'Can I change the grid?', answer: 'Yes, if you tell me that you do.' },
      { ask: 'Can the grid be empty?', answer: 'Yes. Then there are 0 islands.' },
    ],
    slow: {
      how: "Keep a list of every island's cells, and search the list for each new cell.",
      cost: 'O((m × n)²) time in the worst case',
    },
    fast: {
      how: "Go through the grid. At land you haven't seen, add 1 and flood the whole island with a search, marking every cell.",
      cost: 'O(m × n) time, O(m × n) space in the worst case',
    },
    hints: [
      'You find one piece of land. How do you avoid counting the rest of its island?',
      'If every cell is a node, what connects two of them?',
      'Go through the cells. At new land, add 1, then use DFS or BFS to mark everything it touches.',
    ],
    inputs: ['grid'],
    cases: [
      { input: [['##~', '~~~', '~~#']], output: 2, why: 'The ordinary case.' },
      { input: [['#~', '~#']], output: 2, why: 'Land that only touches at a corner.' },
      { input: [['###', '#~#', '###']], output: 1, why: 'A ring with a lake inside.' },
      { input: [['~~', '~~']], output: 0, why: 'Only water.' },
      { input: [[]], output: 0, why: 'An empty grid.' },
    ],
    followUps: [
      {
        ask: 'The grid is too large for recursion. What now?',
        answer:
          'Use a queue or your own stack in a loop. Mark a cell when you add it, so it never gets in twice.',
      },
      {
        ask: 'Give me the size of the largest island instead.',
        answer: 'Let the search return how many cells it marked, and keep the largest number.',
      },
    ],
  },
  {
    id: 'pilot-a-rocket',
    name: 'Shortest Path in an Unweighted Graph',
    level: 'Medium',
    topic: 'Graphs and backtracking',
    prompt: 'Here is a map of satellites and their links. Get a signal from the base to the ship.',
    questions: [
      { ask: 'Do you want the shortest route?', answer: 'Yes, the one with the fewest links.' },
      { ask: 'Do all links cost the same?', answer: 'Yes.' },
      { ask: 'What do I return?', answer: 'The names in order, from base to ship.' },
      { ask: 'What if there is no route?', answer: 'Return null.' },
    ],
    slow: {
      how: 'Try every route with a depth-first search and keep the shortest.',
      cost: 'Exponential time in the worst case',
    },
    fast: {
      how: 'Breadth-first search from the base. Remember where you came from for each satellite, then follow that back from the ship.',
      cost: 'O(V + E) time, O(V) space',
    },
    hints: [
      'Which satellites can you reach in exactly one link? And in two?',
      'Which search goes through a graph in order of distance?',
      'BFS with a queue. Store the satellite each one was reached from, and walk back from the ship at the end.',
    ],
    inputs: ['links'],
    cases: [
      {
        input: [{ base: ['a', 'b'], a: ['c'], b: ['ship'], c: ['ship'], ship: [] }],
        output: ['base', 'b', 'ship'],
        why: 'The ordinary case.',
      },
      {
        input: [{ base: ['a'], a: ['base'], ship: [] }],
        output: null,
        why: 'A loop, and no way to the ship.',
      },
      { input: [{ base: ['ship'], ship: [] }], output: ['base', 'ship'], why: 'One link.' },
      { input: [{ base: [], ship: [] }], output: null, why: 'No links at all.' },
    ],
    followUps: [
      {
        ask: 'Now every link has its own delay. Is BFS still right?',
        answer:
          'No. A route with more links could be faster. Use Dijkstra with a min-heap, as long as no delay is negative.',
      },
      {
        ask: 'When do you mark a satellite as seen?',
        answer:
          'When it goes into the queue. If you wait until it comes out, it can be added many times.',
      },
    ],
  },
  {
    id: 'generate-all-permutations',
    name: 'Permutations',
    leetcode: 46,
    level: 'Medium',
    topic: 'Graphs and backtracking',
    prompt: 'Give me every way to arrange the letters of a word.',
    questions: [
      { ask: 'Do I use every letter each time?', answer: 'Yes.' },
      {
        ask: 'What if a letter repeats?',
        answer: 'Keep the repeats. The word bob gives six results.',
      },
      { ask: 'Does the order of the results matter?', answer: 'No.' },
      { ask: 'How long can the word be?', answer: 'Short. You tell me why.' },
    ],
    slow: {
      how: 'Build every string of that length from the letters, and keep the ones that use each letter once.',
      cost: 'O(n × nⁿ) time',
    },
    fast: {
      how: 'Let each letter go first in turn. Find all arrangements of the rest, and put the letter in front of each.',
      cost: 'O(n × n!) time, because there are n! results of n letters',
    },
    hints: [
      'How many letters can go first?',
      'After you pick the first letter, what kind of problem is left?',
      'For each letter: take it out, get every arrangement of the rest, and put the letter in front.',
    ],
    inputs: ['word'],
    cases: [
      {
        input: ['dev'],
        output: ['dev', 'dve', 'edv', 'evd', 'vde', 'ved'],
        why: 'The ordinary case.',
      },
      {
        input: ['aa'],
        output: ['aa', 'aa'],
        why: 'A repeated letter. Check the rule you agreed on.',
      },
      { input: ['a'], output: ['a'], why: 'One letter.' },
    ],
    followUps: [
      {
        ask: 'How many results are there for 10 letters?',
        answer: '10! is 3,628,800. With 13 letters it is more than 6 billion.',
      },
      {
        ask: 'Leave out the repeated results, without a set at the end.',
        answer:
          'At each step, skip a letter if you have already put the same letter in this place. That never builds the repeats.',
      },
    ],
  },
  {
    id: 'steal-packages',
    name: 'House Robber',
    leetcode: 198,
    level: 'Medium',
    topic: 'Dynamic programming',
    prompt:
      'There is a package in front of every house, and you know what each is worth. Take two from houses next to each other and the alarm goes off. How much can you get?',
    questions: [
      { ask: 'Can a package be worth less than 0?', answer: 'No.' },
      { ask: 'Do you want the total, or which houses?', answer: 'Only the total.' },
      { ask: 'Are the first and last house neighbors?', answer: 'No, it is a straight street.' },
      { ask: 'What if there are no houses?', answer: 'Return 0.' },
    ],
    slow: {
      how: 'At every house, try both taking and skipping it.',
      cost: 'O(2ⁿ) time, O(n) space for the calls',
    },
    fast: {
      how: 'Go along the street. At each house the best total is the larger of two: skip it, or take it and add the best total from two houses back.',
      cost: 'O(n) time, O(1) space',
    },
    hints: [
      'Stand at the last house. What are your two choices?',
      'What do you need to know about the houses before this one?',
      'best(i) is the larger of best(i - 1) and best(i - 2) + value(i). Two variables are enough.',
    ],
    inputs: ['values'],
    cases: [
      { input: [[2, 7, 9, 3, 1]], output: 12, why: 'The ordinary case.' },
      { input: [[4, 1, 1, 4]], output: 8, why: 'Taking every other house gives only 5.' },
      { input: [[5]], output: 5, why: 'One house.' },
      { input: [[]], output: 0, why: 'No houses.' },
    ],
    followUps: [
      {
        ask: 'The street is now a circle, so the first and last house are neighbors.',
        answer:
          "You can't take both. Solve it once without the first house and once without the last, and return the larger. One house alone is its own case.",
      },
      {
        ask: 'Which houses did you take?',
        answer:
          'Keep the best total for every house. Then walk back from the end: if the total is the same as the one before it, you skipped the house. If not, you took it, so jump back two.',
      },
    ],
  },
  {
    id: 'vending-machine',
    name: 'Coin Change',
    leetcode: 322,
    level: 'Medium',
    topic: 'Dynamic programming',
    prompt: 'A vending machine has to give change. How should it do that?',
    questions: [
      { ask: 'With as few coins as possible?', answer: 'Yes. Return how many coins that takes.' },
      { ask: 'Which coins are there?', answer: 'I give you a list. It can be any currency.' },
      { ask: 'Can I use a coin more than once?', answer: 'As often as you like.' },
      { ask: "What if it can't be done?", answer: 'Return -1.' },
    ],
    slow: {
      how: 'Try every coin as the next one, again and again, with recursion.',
      cost: 'Exponential time',
    },
    fast: {
      how: 'Work out the fewest coins for every amount from 0 up. For each amount, try every coin as the last one.',
      cost: 'O(amount × coins) time, O(amount) space',
    },
    hints: [
      'Does taking the largest coin first always work? Try coins 1, 3 and 4 with the amount 6.',
      'If you knew the answer for every smaller amount, could you find this one?',
      'fewest(a) is 1 plus the smallest fewest(a - coin) over all the coins. Start with fewest(0) = 0.',
    ],
    inputs: ['coins', 'amount'],
    cases: [
      { input: [[2, 3], 8], output: 3, why: 'The ordinary case.' },
      { input: [[1, 3, 4], 6], output: 2, why: 'The largest coin first would give 3.' },
      { input: [[5, 10], 3], output: -1, why: 'Every coin is too large.' },
      { input: [[2], 3], output: -1, why: 'You get close, but never there.' },
      { input: [[1, 2], 0], output: 0, why: 'No change needed.' },
    ],
    followUps: [
      {
        ask: 'How many different ways are there to make the amount?',
        answer:
          'Keep ways(0) = 1. Go through the coins one by one, and for each amount add ways(amount - coin). With the coins in the outer loop, 2 + 3 and 3 + 2 count once.',
      },
      {
        ask: 'Which coins does it give back?',
        answer:
          'Store the last coin used for every amount. Start at the full amount, take its coin, subtract it, and repeat until 0.',
      },
    ],
  },
];

export const mockTopics = Array.from(new Set(mockQuestions.map(({ topic }) => topic)));

/** Where 45 minutes go. The mock interview rubric page has the same table. */
export const mockStages = [
  { id: 'ask', name: 'Ask', minutes: 5 },
  { id: 'plan', name: 'Plan', minutes: 10 },
  { id: 'code', name: 'Code', minutes: 17 },
  { id: 'test', name: 'Test', minutes: 6 },
  { id: 'wrap-up', name: 'Wrap up', minutes: 7 },
];

/** The highest problem-solving score left after this many hints. */
export const scoreAfterHints = (hints: number) => [4, 4, 3, 2, 1][hints];

export const mockAreas = [
  {
    id: 'understanding',
    name: 'Understanding the problem',
    scores: [
      'You started coding without asking anything.',
      'You asked something, but missed a question that changes the answer.',
      'You said the problem in your own words, asked about empty input and missing answers, and gave an example.',
      "All of that, and you noticed something that wasn't clear in the question.",
    ],
    practice:
      "For five problems, write only your questions, one example and its answer. Don't solve them.",
    links: [
      { title: 'Coding interview cheat sheet', path: '/reference/coding-interview-cheat-sheet' },
    ],
  },
  {
    id: 'solving',
    name: 'Problem solving',
    scores: [
      'You had no working plan, even with hints.',
      'You had the slow way, or needed a big hint for the better one.',
      'You explained the slow way, then found the better one with a small hint at most.',
      'You compared two ways, said why one fits, and needed no hints.',
    ],
    practice: 'Before every problem, say the slow way out loud. Then ask what work it repeats.',
    links: [{ title: 'Pattern quiz', path: '/tools/leetcode-patterns-quiz' }],
  },
  {
    id: 'code',
    name: 'Code',
    scores: [
      "You didn't finish, or the code didn't match the plan.",
      'It mostly works, with bugs or parts that are hard to follow.',
      'It works, with clear names and at most a small slip.',
      'It was clean the first time, with a helper function where one made sense.',
    ],
    practice:
      'Write problems you already know again, in an empty editor, until they run the first time.',
    links: [
      { title: 'A study plan with time to redo problems', path: '/tools/coding-interview-study-plan-generator' },
    ],
  },
  {
    id: 'testing',
    name: 'Testing',
    scores: [
      'You said "done" without trying anything.',
      'You only tried the example from the question.',
      'You followed an example line by line and tried edge cases.',
      'You picked the cases most likely to break your code, and fixed what you found.',
    ],
    practice: 'Write three edge cases before you say "done". Do that for every problem this week.',
    links: [
      { title: 'Find the bug', path: '/tools/find-the-bug' },
      { title: 'Edge case checklist', path: '/guides/coding-interview-edge-cases' },
    ],
  },
  {
    id: 'communication',
    name: 'Communication',
    scores: [
      'You were mostly silent.',
      'You explained when you remembered to.',
      'You said what you were doing and why.',
      'Someone listening would always know where you were, what came next, and what worried you.',
    ],
    practice:
      'Record yourself explaining one solution. Listen to it tomorrow and note where you get lost.',
    links: [
      { title: 'How to explain your solution', path: '/guides/explain-your-interview-solution' },
    ],
  },
];

const showValue = (value: unknown) => JSON.stringify(value).replace(/([,:])/g, '$1 ');
/** A test case as `nums = [4, 1], target = 5`, and what should come out. */
export const showCase = ({ inputs, cases }: MockQuestion, at: number) => ({
  input: cases[at].input.map((value, i) => `${inputs[i]} = ${showValue(value)}`).join(', '),
  output: showValue(cases[at].output),
  why: cases[at].why,
});

export interface MockResult {
  id: string;
  /** When it ended, in milliseconds. */
  at: number;
  scores: number[];
}
export const mockStorageKey = 'skilled.mock-interviews.v1';

/** Reads the saved results and drops anything that isn't one. */
export const readMockResults = (stored: unknown): MockResult[] =>
  (Array.isArray(stored) ? stored : []).filter(
    (item) =>
      mockQuestions.some(({ id }) => id === item?.id) &&
      Number.isFinite(item.at) &&
      Array.isArray(item.scores) &&
      item.scores.length === mockAreas.length &&
      item.scores.every((score: unknown) => [1, 2, 3, 4].includes(score as number)),
  );
