import * as React from 'react';
import styled from 'styled-components';
import {
  linkedListSteps,
  ListItem,
  ListOperation,
  ListOptions,
  ListStep,
} from 'utils/shared/linkedListSteps';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { doublyLinkedListCode } from './doublyLinkedListCode';
import { singlyLinkedListCode } from './linkedListCode';
import { ListDrawing, PointerValues } from './ListDrawing';
import { CopyLink, useSharedInput } from './SharedLink';
import { Run, useRun } from './useRun';
import { CodePanel, Legend, PlayerControls, Split, StepText, useLinkedChoice } from './Visualizer';

const tabs = [
  'insert',
  'delete',
  'search',
  'reverse',
  'middle',
  'cycle',
  'nth-from-end',
  'merge',
] as const;
type Tab = (typeof tabs)[number];
const tabNames: Record<Tab, string> = {
  insert: 'Insert',
  delete: 'Delete',
  search: 'Search',
  reverse: 'Reverse',
  middle: 'Middle',
  cycle: 'Cycle',
  'nth-from-end': 'Nth from end',
  merge: 'Merge',
};
/** What a tab shows before anyone presses its buttons. */
const tabStart: Record<Tab, ListOperation> = {
  insert: 'insert-index',
  delete: 'delete-value',
  search: 'search',
  reverse: 'reverse',
  middle: 'middle',
  cycle: 'cycle',
  'nth-from-end': 'nth-from-end',
  merge: 'merge',
};
const titles: Record<ListOperation, string> = {
  'insert-head': 'Insert at the head',
  'insert-tail': 'Insert at the tail',
  'insert-index': 'Insert into a linked list',
  'delete-head': 'Delete the head',
  'delete-tail': 'Delete the tail',
  'delete-value': 'Delete from a linked list',
  'delete-index': 'Delete from a linked list',
  search: 'Search a linked list',
  reverse: 'Reverse a linked list',
  middle: 'Find the middle',
  cycle: 'Detect a cycle',
  'nth-from-end': 'Remove the nth from the end',
  merge: 'Merge two sorted lists',
};

const MAX_NODES = 16;
const start = [3, 8, 5, 1, 9];
const random = (length: number) => Array.from({ length }, () => 1 + Math.floor(Math.random() * 99));
const presets: { label: string; make: () => number[] }[] = [
  { label: 'Random list', make: () => random(6) },
  { label: 'Long list', make: () => random(14) },
  { label: 'One node', make: () => random(1) },
  { label: 'Empty list', make: () => [] },
];

const isWhole = (text: string, low: number, high: number) =>
  /^-?\d+$/.test(text.trim()) && Number(text) >= low && Number(text) <= high;
export const parseList = (source: string, most = MAX_NODES): number[] => {
  const parts = source.split(/[\s,]+/).filter(Boolean);
  if (parts.length > most || parts.some((part) => !isWhole(part, -99, 999)))
    throw new Error(`Enter up to ${most} whole numbers from -99 to 999, separated by commas.`);
  return parts.map(Number);
};
const toItems = (values: number[], firstId = 0): ListItem[] =>
  values.map((value, at) => ({ id: firstId + at, value }));
const sorted = (items: ListItem[]) => [...items].sort((a, b) => a.value - b.value);

interface ListRun extends Run<ListItem[], ListStep> {
  operation: ListOperation;
  isDoubly: boolean;
}
const makeRun = (items: ListItem[], operation: ListOperation, options: ListOptions): ListRun => {
  // An empty list has no index to delete, but it does have an answer for deleting the head.
  const isMissing = !items.length && ['delete-index', 'nth-from-end'].includes(operation);
  const actual = isMissing ? 'delete-head' : operation;
  const before = actual === 'merge' ? sorted(items) : items;
  const { steps, after } = linkedListSteps(before, actual, options);
  return { before, after, steps, operation: actual, isDoubly: !!options.isDoubly };
};

const Choices = styled(Buttons)`
  gap: 8px;
  margin: 10px 0;
`;

const Fields = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
  margin: 12px 0 6px;
  label {
    width: 72px;
  }
  label[data-wide] {
    flex: 1 1 220px;
    max-width: 460px;
  }
  > p {
    flex-basis: 100%;
    margin: 0;
  }
`;

export default function LinkedListPointers() {
  const [tab, setTab] = useLinkedChoice(tabs, 'insert');
  const [isDoubly, setIsDoubly] = React.useState(false);
  const [value, setValue] = React.useState('7');
  const [index, setIndex] = React.useState('2');
  const [n, setN] = React.useState('2');
  const [loop, setLoop] = React.useState('1');
  const [second, setSecond] = React.useState('2, 4, 6, 10');
  const [source, setSource] = React.useState(start.join(', '));
  const [error, setError] = React.useState('');
  const current = useRun<ListItem[], ListStep, ListRun>(() =>
    makeRun(toItems(start), 'insert-index', { value: 7, index: 2 }),
  );
  const { player, run, step, now } = current;

  /** The fields an operation needs, checked against the list it will run on. */
  const readOptions = (operation: ListOperation, items: ListItem[]): ListOptions => {
    const read = (text: string, name: string, low: number, high: number) => {
      if (!isWhole(text, low, high))
        throw new Error(
          low === high
            ? `The only ${name} you can use here is ${low}.`
            : `Enter a whole number from ${low} to ${high} as the ${name}.`,
        );
      return Number(text);
    };
    const { length } = items;
    const options: ListOptions = { isDoubly };
    if (operation.startsWith('insert') && length >= MAX_NODES)
      throw new Error(`The drawing holds ${MAX_NODES} nodes. Delete one first.`);
    if (
      ['insert-head', 'insert-tail', 'insert-index', 'delete-value', 'search'].includes(operation)
    )
      options.value = read(value, 'value', -99, 999);
    if (operation === 'insert-index') options.index = read(index, 'index', 0, length);
    if (operation === 'delete-index' && length) options.index = read(index, 'index', 0, length - 1);
    if (operation === 'nth-from-end' && length) options.n = read(n, 'position', 1, length);
    if (operation === 'cycle') options.index = Math.min(Number(loop), length - 1);
    if (operation === 'merge') {
      const nextId = 1 + Math.max(-1, ...items.map(({ id }) => id));
      const most = Math.min(8, MAX_NODES - length);
      options.second = sorted(toItems(parseList(second, most), nextId));
    }
    return options;
  };
  const operate = (operation: ListOperation) => {
    try {
      current.start(makeRun(now, operation, readOptions(operation, now)));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  /** Loads a tab's operation without running it. A field that doesn't fit the list is ignored. */
  const show = (items: ListItem[]) => {
    const { length } = items;
    let operation = tabStart[tab];
    let options: ListOptions;
    try {
      options = readOptions(operation, items);
    } catch {
      // Search works on any list and with any value.
      if (operation === 'insert-index') operation = length < MAX_NODES ? 'insert-head' : 'search';
      options = { isDoubly, value: Number(value) || 7, n: 1, index: 0, second: [] };
    }
    current.preview(makeRun(items, operation, options));
    setError('');
  };
  React.useEffect(() => show(now), [tab, isDoubly, loop]);

  const useList = (values: number[]) => {
    setSource(values.join(', '));
    show(toItems(values));
  };
  const apply = (text: string) => {
    try {
      useList(parseList(text));
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  useSharedInput('list', apply);

  const button = (operation: ListOperation, label: string) => (
    <button type="button" onClick={() => operate(operation)}>
      {label}
    </button>
  );
  const field = (label: string, text: string, setText: (text: string) => void) => (
    <label>
      {label}
      <input
        value={text}
        inputMode="numeric"
        autoComplete="off"
        onChange={(event) => setText(event.target.value)}
      />
    </label>
  );

  return (
    <ToolPanel aria-labelledby="linked-list-title">
      <ChoiceAnchors ids={tabs} />
      <h2 id="linked-list-title">{titles[run.operation]}</h2>
      <Choices role="group" aria-label="Kind of list">
        <button type="button" aria-pressed={!isDoubly} onClick={() => setIsDoubly(false)}>
          Singly linked
        </button>
        <button type="button" aria-pressed={isDoubly} onClick={() => setIsDoubly(true)}>
          Doubly linked
        </button>
      </Choices>
      <Choices role="group" aria-label="Operation">
        {tabs.map((item) => (
          <button key={item} type="button" aria-pressed={item === tab} onClick={() => setTab(item)}>
            {tabNames[item]}
          </button>
        ))}
      </Choices>
      <form
        aria-label={tabNames[tab]}
        onSubmit={(event) => {
          event.preventDefault();
          operate(tabStart[tab]);
        }}
      >
        <Fields>
          {tab === 'insert' && (
            <>
              {field('Value', value, setValue)}
              {field('Index', index, setIndex)}
              {button('insert-head', 'At head')}
              {button('insert-tail', 'At tail')}
              {button('insert-index', 'At index')}
            </>
          )}
          {tab === 'delete' && (
            <>
              {field('Value', value, setValue)}
              {field('Index', index, setIndex)}
              {button('delete-value', 'This value')}
              {button('delete-index', 'At index')}
              {button('delete-head', 'Head')}
              {button('delete-tail', 'Tail')}
            </>
          )}
          {tab === 'search' && (
            <>
              {field('Value', value, setValue)}
              {button('search', 'Find it')}
            </>
          )}
          {tab === 'reverse' && button('reverse', 'Reverse the list')}
          {tab === 'middle' && button('middle', 'Find the middle')}
          {tab === 'cycle' && (
            <>
              <label data-wide>
                The last node points at
                <select
                  value={Math.min(Number(loop), now.length - 1)}
                  onChange={(event) => setLoop(event.target.value)}
                >
                  <option value="-1">null, so there is no cycle</option>
                  {now.map((item, at) => (
                    <option key={item.id} value={at}>
                      index {at}, value {item.value}
                    </option>
                  ))}
                </select>
              </label>
              {button('cycle', 'Look for a cycle')}
            </>
          )}
          {tab === 'nth-from-end' && (
            <>
              {field('n', n, setN)}
              {button('nth-from-end', 'Remove it')}
            </>
          )}
          {tab === 'merge' && (
            <>
              <label data-wide>
                List to merge with
                <input
                  value={second}
                  autoComplete="off"
                  onChange={(event) => setSecond(event.target.value)}
                />
              </label>
              {button('merge', 'Merge them')}
              <p>Both lists have to be in order, so they are sorted before the merge starts.</p>
            </>
          )}
        </Fields>
      </form>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Split>
        <div>
          <ListDrawing step={step} steps={run.steps} isDoubly={run.isDoubly} />
          <PointerValues step={step} />
          {run.isDoubly && <p>Solid arrows are next links. Dashed arrows are prev links.</p>}
          <PlayerControls player={player} />
          <StepText player={player}>{step.text}</StepText>
          <p>
            Moves along the list: {step.moves}. Links written: {step.writes}.
          </p>
          <Legend
            items={{
              special: 'Pointer',
              active: 'Being looked at',
              changed: 'Just changed',
              done: 'Finished',
            }}
          />
        </div>
        <CodePanel
          code={(run.isDoubly ? doublyLinkedListCode : singlyLinkedListCode)[run.operation]}
          line={step.line}
        />
      </Split>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply(source);
        }}
      >
        <Fields>
          <label data-wide>
            Your list
            <input
              value={source}
              autoComplete="off"
              onChange={(event) => setSource(event.target.value)}
            />
          </label>
          <button type="submit">Use my list</button>
          {presets.map(({ label, make }) => (
            <button key={label} type="button" onClick={() => useList(make())}>
              {label}
            </button>
          ))}
          <CopyLink name="list" value={now.map((item) => item.value).join(',')} />
        </Fields>
      </form>
    </ToolPanel>
  );
}
