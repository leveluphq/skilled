export interface ReactQuestion {
  id: string;
  name: string;
  level: 'Easy' | 'Medium' | 'Hard';
  minutes: number;
  task: string;
  requirements: string[];
  /** What tells a good answer from one that only works. */
  checks: string[];
  followUps: { ask: string; answer: string }[];
}

export const reactQuestions: ReactQuestion[] = [
  {
    id: 'stopwatch',
    name: 'Stopwatch',
    level: 'Easy',
    minutes: 20,
    task: 'Build a stopwatch that you can start, stop and reset.',
    requirements: [
      'Show the time in seconds, with one decimal.',
      'One button starts and stops. Its text changes.',
      'Starting again carries on from where it stopped.',
      'Reset goes back to 0 and stops the clock.',
    ],
    checks: [
      'You clear the interval in the cleanup of `useEffect`.',
      'You work out the time from `Date.now()`. Adding 50 on every tick runs slow, because ticks come late.',
      'You can say why the effect depends on `startedAt`.',
    ],
    followUps: [
      {
        ask: 'Add a lap button.',
        answer:
          'Keep a list of times in state and add `elapsed` to it. Each lap is that time minus the one before.',
      },
      {
        ask: 'What happens if the component is removed while the clock runs?',
        answer: 'The cleanup runs and clears the interval, so nothing tries to update it later.',
      },
    ],
  },
  {
    id: 'todo-list',
    name: 'Todo list',
    level: 'Easy',
    minutes: 25,
    task: 'Build a todo list.',
    requirements: [
      'Add a task with the button or the Enter key. Ignore empty ones.',
      'Tick a task when it is done, and delete it.',
      'Show how many are left.',
    ],
    checks: [
      'You use a form, so Enter works without extra code.',
      'Every task has its own `id` as the key. The position in the list is a bad key when you delete things.',
      'You make new arrays and objects, and never change the ones in state.',
      'The number left is worked out while rendering. It has no state of its own.',
    ],
    followUps: [
      {
        ask: 'Keep the tasks after a reload.',
        answer:
          'Read `localStorage` in the first value of `useState`, and write to it in an effect that depends on `todos`. Start the next id after the highest one you read.',
      },
      {
        ask: 'Add filters for all, open and done.',
        answer: 'Store only the name of the filter. Work out the visible tasks while rendering.',
      },
    ],
  },
  {
    id: 'accordion',
    name: 'Accordion',
    level: 'Easy',
    minutes: 20,
    task: 'Build a list of questions where clicking one shows its answer.',
    requirements: [
      'Only one answer is open at a time.',
      'Clicking the open question closes it.',
      'It works with the keyboard.',
    ],
    checks: [
      'One piece of state holds the open id. A true or false for each section could disagree.',
      'The question is a real `button`, so Tab, Enter and Space work for free.',
      '`aria-expanded` tells a screen reader whether the answer is open.',
    ],
    followUps: [
      {
        ask: 'Let several answers be open at once.',
        answer:
          "Store a list or a `Set` of open ids, and add or remove one on each click. Make a new `Set` each time, or React won't see the change.",
      },
      {
        ask: 'Do you need React for this?',
        answer:
          'No. The HTML elements `details` and `summary` do most of it. That is a good thing to say, and then build what was asked.',
      },
    ],
  },
  {
    id: 'star-rating',
    name: 'Star rating',
    level: 'Easy',
    minutes: 20,
    task: 'Build a rating with five stars.',
    requirements: [
      'Hovering over a star fills it and the ones before it.',
      'Clicking saves the rating. Leaving with the mouse shows the saved one again.',
      'Clicking the saved star clears the rating.',
    ],
    checks: [
      'The hover and the saved rating are two pieces of state, and the hover wins while it is there.',
      "The mouse leaves the whole group, not one star, so the stars don't flicker between two buttons.",
      'Every star has a name such as "3 stars" for people who can\'t see it.',
    ],
    followUps: [
      {
        ask: 'Turn it into a component that other pages can use.',
        answer:
          'Take `value`, `onChange` and `max` as props and keep only the hover inside. Then the parent owns the rating.',
      },
      {
        ask: 'How would you use it in a form?',
        answer:
          'Use five radio inputs with the same name and draw the stars as their labels. The form then sends the value, and the arrow keys work.',
      },
    ],
  },
  {
    id: 'tabs',
    name: 'Tabs',
    level: 'Medium',
    minutes: 30,
    task: 'Build tabs for a product page.',
    requirements: [
      'Clicking a tab shows its text and hides the others.',
      'The left and right arrow keys move between tabs, and Home and End jump to the first and last.',
      'The Tab key goes from the selected tab to its text.',
    ],
    checks: [
      'The roles `tablist`, `tab` and `tabpanel`, with `aria-selected` on the tabs.',
      'Only the selected tab has `tabIndex={0}`. The others have -1.',
      'The arrow keys wrap around, with `%` and no list of special cases.',
    ],
    followUps: [
      {
        ask: "Loading a tab's content is slow. What changes?",
        answer:
          "Don't select on every arrow key. Move the focus only, and select with Enter or Space. Load the content the first time a tab opens and keep it.",
      },
      {
        ask: 'Let people link to a tab.',
        answer:
          'Keep the selected id in the address, read it for the first render, and update it on every change.',
      },
    ],
  },
  {
    id: 'modal',
    name: 'Modal dialog',
    level: 'Medium',
    minutes: 30,
    task: 'Build a dialog that asks before it deletes an account.',
    requirements: [
      "The button opens the dialog, and the page behind it can't be used.",
      'Cancel and the Escape key close it.',
      'After closing, the focus is back on the button that opened it.',
    ],
    checks: [
      'You know that `showModal()` keeps the focus inside, handles Escape and gives the focus back.',
      '`onClose` updates the state. Without it, Escape closes the dialog while React thinks it is open, and the button stops working.',
      'The dialog has a name, through `aria-labelledby`.',
    ],
    followUps: [
      {
        ask: 'Close it when someone clicks outside.',
        answer:
          'Listen for clicks on the `dialog` and close it when `event.target` is the dialog itself. Put the content in a `div` and set the padding of the dialog to 0, so a click inside never counts as outside.',
      },
      {
        ask: "You can't use the dialog element. What do you have to build?",
        answer:
          'Render it at the end of the page with a portal. Move the focus in, keep Tab inside, close on Escape, make the page behind it `inert`, and give the focus back at the end.',
      },
    ],
  },
  {
    id: 'file-explorer',
    name: 'File explorer',
    level: 'Medium',
    minutes: 30,
    task: 'Show a tree of files and folders that you can open and close.',
    requirements: [
      'Folders can hold files and more folders, as deep as you like.',
      'Clicking a folder opens or closes it.',
      'Every folder starts closed.',
    ],
    checks: [
      "A component that renders itself for the folders inside. You don't need to know how deep the tree is.",
      "Each folder keeps its own open state, so opening one doesn't touch the others.",
      'The data and the component are separate.',
    ],
    followUps: [
      {
        ask: 'Close a folder and open it again. Why are the folders inside closed?',
        answer:
          "Closing removes them from the page, and their state goes with them. To remember it, keep the open paths in one `Set` at the top, or hide the list and don't remove it.",
      },
      {
        ask: 'Add a button that makes a new file.',
        answer:
          'Move the tree into state. Write a function that walks down the path and returns a new tree, with copies of only the folders on that path.',
      },
    ],
  },
  {
    id: 'tic-tac-toe',
    name: 'Tic-tac-toe',
    level: 'Medium',
    minutes: 30,
    task: 'Build tic-tac-toe for two players on one screen.',
    requirements: [
      'X starts, and the players take turns.',
      'Say who is next, who won, or that it is a draw.',
      "Taken cells and a finished game can't be played.",
      'A button starts a new game.',
    ],
    checks: [
      'The board is the only state. The player, the winner and the draw all follow from it.',
      'The eight winning lines are data, with one loop over them.',
      'You check for a winner before a draw, because the ninth move can win.',
    ],
    followUps: [
      {
        ask: 'Add an undo button.',
        answer:
          'Keep a list of boards and show the last one. Undo removes it. That works because you never change an old board.',
      },
      {
        ask: 'Make the board n by n.',
        answer:
          "After each move, count that player's marks in the row, the column and the two diagonals of that cell. Counting all lines gets slow on a big board.",
      },
    ],
  },
  {
    id: 'sortable-table',
    name: 'Table with search and sorting',
    level: 'Medium',
    minutes: 35,
    task: 'Show a list of people in a table that you can search and sort.',
    requirements: [
      'Typing shows only the people whose name or city matches.',
      'Clicking a column sorts by it. Clicking again turns the order around.',
      'Say so when nobody matches.',
    ],
    checks: [
      'State holds the search text and the sort order. The rows are worked out from those.',
      'Numbers sort as numbers. As text, 9 comes after 41.',
      '`sort` changes the array it is called on, so you sort a copy. Here `filter` has already made one.',
    ],
    followUps: [
      {
        ask: 'There are 10,000 rows. What do you do?',
        answer:
          'Measure first. Then show one page at a time, or draw only the rows on the screen. `useMemo` saves the sorting work when something else changes, but not the drawing.',
      },
      {
        ask: 'Add pages.',
        answer:
          'Keep the page number in state and slice the sorted rows. Go back to page 1 when the search changes, or people can land on an empty page.',
      },
    ],
  },
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    level: 'Hard',
    minutes: 45,
    task: 'Build a search box that suggests cities while you type. The data comes from a slow server.',
    requirements: [
      'Wait until someone stops typing for 300 ms before you ask the server.',
      'Never show the answers to an old search.',
      'The arrow keys, Enter and Escape work.',
      'Clicking a city puts it in the box.',
    ],
    checks: [
      'One effect does the waiting and the cleanup, with `clearTimeout`.',
      'You see that answers can arrive in the wrong order, and ignore the old ones.',
      "Clicking an option doesn't lose to the `blur` of the input.",
      'The input is a `combobox`, and `aria-activedescendant` points at the chosen option.',
    ],
    followUps: [
      {
        ask: 'Stop the old request, too.',
        answer:
          'Create an `AbortController` in the effect, pass its signal to `fetch`, and call `abort()` in the cleanup. Ignore the error that causes.',
      },
      {
        ask: 'What if the server fails?',
        answer:
          'Keep a status in state: idle, loading, failed or done. Show a message with a way to try again, and leave the text alone.',
      },
    ],
  },
];
