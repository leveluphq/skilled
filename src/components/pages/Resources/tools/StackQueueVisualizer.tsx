import * as React from 'react';
import styled from 'styled-components';
import {
  bracketSteps,
  emptyRing,
  Queue,
  QueueOperation,
  queueSteps,
  Ring,
  RingOperation,
  ringOrder,
  ringSteps,
  Stack,
  StackOperation,
  stackSteps,
  toItems,
} from 'utils/shared/stackQueueSteps';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { ListDrawing } from './ListDrawing';
import { LongCode } from './LongCode';
import { ArrayDrawing, RingDrawing, StackDrawing, TextDrawing } from './StackQueueDrawings';
import { stackQueueCode } from './stackQueueCode';
import { useRun } from './useRun';
import {
  Legend,
  Lists,
  Player,
  PlayerControls,
  Split,
  StepText,
  useLinkedChoice,
} from './Visualizer';

const tabs = ['stack', 'queue', 'circular-queue', 'deque', 'brackets'] as const;
type Tab = (typeof tabs)[number];
const tabNames: Record<Tab, string> = {
  stack: 'Stack',
  queue: 'Queue',
  'circular-queue': 'Circular queue',
  deque: 'Deque',
  brackets: 'Bracket checker',
};
const titles: Record<Tab, string> = {
  stack: 'Stack: last in, first out',
  queue: 'Queue: first in, first out',
  'circular-queue': 'Circular queue in an array',
  deque: 'Deque: open at both ends',
  brackets: 'Check brackets with a stack',
};
const MAX_ITEMS = 8;
const MAX_TEXT = 40;

const Fields = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  margin: 12px 0 6px;
  label {
    width: 76px;
  }
  label[data-wide] {
    flex: 1 1 220px;
    max-width: 460px;
  }
`;

/** What comes after a value, so pressing a button again adds something new: C then D, 4 then 5. */
const following = (value: string) => {
  if (/^\d+$/.test(value)) return String((Number(value) + 1) % 1000);
  if (/^[A-Y]$/i.test(value)) return String.fromCharCode(value.charCodeAt(0) + 1);
  return value === 'Z' ? 'A' : value;
};
const letter = (at: number) => String.fromCharCode(65 + at);

/**
 * The value field that every structure has. `isPlayed` says that the example on
 * screen has added the value offered here, so the field moves on to the next.
 */
const useValue = (initial: string, isPlayed: boolean) => {
  const [offered, setOffered] = React.useState(initial);
  const [value, setValue] = React.useState(initial);
  const [error, setError] = React.useState('');
  React.useEffect(() => {
    if (isPlayed && value === offered) setValue(following(value));
  }, [isPlayed]);
  const offer = (next: string) => {
    setOffered(next);
    setValue(next);
    setError('');
  };
  /** Runs an operation that adds the value, unless there's something wrong with it. */
  const add = (isFull: boolean, operate: (value: string) => void) => {
    const wanted = value.trim();
    if (!/^[\w-]{1,4}$/.test(wanted)) setError('Enter a value of 1 to 4 letters or digits.');
    else if (isFull) setError(`The drawing holds ${MAX_ITEMS} items. Take one out first.`);
    else {
      setError('');
      operate(wanted);
      setValue(following(wanted));
    }
  };
  const field = (
    <label>
      Value
      <input value={value} autoComplete="off" onChange={(event) => setValue(event.target.value)} />
    </label>
  );
  const take = (operate: () => void) => {
    setError('');
    operate();
  };
  return { field, add, take, offer, error: error && <ErrorText role="alert">{error}</ErrorText> };
};

const Result: React.FC<{
  player: Player;
  text: string;
  line: string;
  tab: Tab;
  drawing: React.ReactNode;
}> = ({ player, text, line, tab, drawing, children }) => (
  <Split>
    <div>
      {drawing}
      <PlayerControls player={player} />
      <StepText player={player}>{text}</StepText>
      {children}
    </div>
    <LongCode code={stackQueueCode[tab]} line={line} />
  </Split>
);

const legend = {
  active: 'Being taken',
  changed: 'On its way in or out',
  done: 'Where it ended up',
} as const;

const StackTool = () => {
  const { player, run, step, now, start } = useRun(() =>
    stackSteps({ items: toItems(['A', 'B', 'C']), out: [], nextId: 3 } as Stack, 'push', 'D'),
  );
  const { field, add, take, error } = useValue('D', now !== run.before);
  const operate = (operation: StackOperation, value?: string) =>
    start(stackSteps(now, operation, value));
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(now.items.length >= MAX_ITEMS, (value) => operate('push', value));
        }}
      >
        <Fields>
          {field}
          <button type="submit">Push</button>
          <button type="button" onClick={() => take(() => operate('pop'))}>
            Pop
          </button>
          <button type="button" onClick={() => take(() => operate('peek'))}>
            Peek
          </button>
        </Fields>
      </form>
      {error}
      <Result
        tab="stack"
        player={player}
        text={step.text}
        line={step.line}
        drawing={
          <StackDrawing
            step={step}
            room={Math.max(5, run.before.items.length, run.after.items.length)}
          />
        }
      >
        <Lists items={[{ label: 'Popped so far, in order', values: step.out }]} />
        <Legend items={legend} />
      </Result>
    </>
  );
};

const QueueTool = () => {
  const { player, run, step, now, start } = useRun(() =>
    queueSteps({ items: toItems(['A', 'B', 'C']), out: [], nextId: 3 } as Queue, 'enqueue', 'D'),
  );
  const { field, add, take, error } = useValue('D', now !== run.before);
  const operate = (operation: QueueOperation, value?: string) =>
    start(queueSteps(now, operation, value));
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(now.items.length >= MAX_ITEMS, (value) => operate('enqueue', value));
        }}
      >
        <Fields>
          {field}
          <button type="submit">Enqueue</button>
          <button type="button" onClick={() => take(() => operate('dequeue'))}>
            Dequeue
          </button>
          <button type="button" onClick={() => take(() => operate('peek'))}>
            Peek
          </button>
        </Fields>
      </form>
      {error}
      <Result
        tab="queue"
        player={player}
        text={step.text}
        line={step.line}
        drawing={<ListDrawing step={step} steps={run.steps} />}
      >
        <Lists items={[{ label: 'Dequeued so far, in order', values: step.out }]} />
        <Legend items={{ ...legend, changed: 'Just changed' }} />
      </Result>
    </>
  );
};

/** Three items in the last slots of the array, so that the next one wraps around. */
const wrapped = (capacity: number): Ring => {
  let ring = emptyRing(capacity);
  for (let i = 0; i < capacity; i++) ring = ringSteps(ring, 'add-rear', letter(i)).after;
  for (let i = 3; i < capacity; i++) ring = ringSteps(ring, 'remove-front').after;
  return ring;
};
/** Three items in the first slots, so that adding at the front wraps around. */
const fresh = (capacity: number): Ring =>
  ['A', 'B', 'C'].reduce(
    (ring, value) => ringSteps(ring, 'add-rear', value).after,
    emptyRing(capacity),
  );

const RingTool = ({ isDeque }: { isDeque: boolean }) => {
  const example = (capacity: number) =>
    isDeque
      ? ringSteps(fresh(capacity), 'add-front', 'D')
      : ringSteps(wrapped(capacity), 'add-rear', letter(capacity));
  const { player, run, step, now, start, preview } = useRun(() => example(6));
  const { field, add, take, offer, error } = useValue(isDeque ? 'D' : 'G', now !== run.before);
  const operate = (operation: RingOperation, value?: string) =>
    start(ringSteps(now, operation, value));
  const button = (operation: RingOperation, label: string) => (
    <button
      type="button"
      onClick={() =>
        operation.startsWith('add')
          ? // A full ring has a step of its own, so it isn't an error.
            add(false, (value) => operate(operation, value))
          : take(() => operate(operation))
      }
    >
      {label}
    </button>
  );
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          add(false, (value) => operate('add-rear', value));
        }}
      >
        <Fields>
          {field}
          {isDeque ? (
            <>
              {button('add-front', 'Add front')}
              {button('add-rear', 'Add rear')}
              {button('remove-front', 'Remove front')}
              {button('remove-rear', 'Remove rear')}
              {button('peek-front', 'Peek front')}
              {button('peek-rear', 'Peek rear')}
            </>
          ) : (
            <>
              {button('add-rear', 'Enqueue')}
              {button('remove-front', 'Dequeue')}
              {button('peek-front', 'Peek')}
            </>
          )}
        </Fields>
      </form>
      {error}
      <Result
        tab={isDeque ? 'deque' : 'circular-queue'}
        player={player}
        text={step.text}
        line={step.line}
        drawing={
          <>
            <RingDrawing step={step} />
            <ArrayDrawing step={step} />
          </>
        }
      >
        <Lists
          items={[
            { label: 'From front to rear', values: ringOrder(step).map(({ value }) => value) },
            { label: 'Taken out so far, in order', values: step.out },
          ]}
        />
        <Legend items={{ active: 'Slot in use', changed: 'Just written', done: 'New end' }} />
      </Result>
      <Fields>
        <label>
          Slots
          <select
            value={now.slots.length}
            onChange={(event) => {
              const capacity = Number(event.target.value);
              preview(example(capacity));
              offer(isDeque ? 'D' : letter(capacity));
            }}
          >
            {[4, 5, 6, 7, 8].map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            preview(ringSteps(emptyRing(now.slots.length), 'add-rear', 'A'));
            offer('A');
          }}
        >
          Empty it
        </button>
      </Fields>
    </>
  );
};

const bracketPresets = [
  { label: 'Balanced', text: '{[()()]}' },
  { label: 'Wrong order', text: '([)]' },
  { label: 'Never closed', text: '((a + b)' },
  { label: 'Extra closer', text: '(a + b))' },
  { label: 'Code', text: 'if (a[0]) { run(); }' },
];
const checkText = (text: string) => ({ before: text, after: text, steps: bracketSteps(text) });
const BracketTool = () => {
  const { player, run, step, now, start } = useRun(() => checkText(bracketPresets[0].text));
  const [source, setSource] = React.useState(now);
  const [error, setError] = React.useState('');
  const check = (next: string) => {
    setSource(next);
    if (next.length > MAX_TEXT) {
      setError(`Enter up to ${MAX_TEXT} characters.`);
      return;
    }
    setError('');
    start(checkText(next));
  };
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          check(source);
        }}
      >
        <Fields>
          <label data-wide>
            Text with brackets
            <input
              value={source}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(event) => setSource(event.target.value)}
            />
          </label>
          <button type="submit">Check it</button>
          {bracketPresets.map((preset) => (
            <button key={preset.label} type="button" onClick={() => check(preset.text)}>
              {preset.label}
            </button>
          ))}
        </Fields>
      </form>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Result
        tab="brackets"
        player={player}
        text={step.text}
        line={step.line}
        drawing={
          <>
            <TextDrawing text={now} at={step.at} matched={step.matched} />
            <StackDrawing
              step={step}
              room={Math.max(4, ...run.steps.map(({ items }) => items.length))}
            />
          </>
        }
      >
        <Legend items={{ active: 'Being compared', done: 'Matched' }} />
      </Result>
    </>
  );
};

export default function StackQueueVisualizer() {
  const [tab, setTab] = useLinkedChoice(tabs, 'stack');
  return (
    <ToolPanel aria-labelledby="stack-queue-title">
      <ChoiceAnchors ids={tabs} />
      <h2 id="stack-queue-title">{titles[tab]}</h2>
      <Buttons role="group" aria-label="Structure">
        {tabs.map((item) => (
          <button key={item} type="button" aria-pressed={item === tab} onClick={() => setTab(item)}>
            {tabNames[item]}
          </button>
        ))}
      </Buttons>
      {tab === 'stack' && <StackTool />}
      {tab === 'queue' && <QueueTool />}
      {tab === 'circular-queue' && <RingTool key={tab} isDeque={false} />}
      {tab === 'deque' && <RingTool key={tab} isDeque />}
      {tab === 'brackets' && <BracketTool />}
    </ToolPanel>
  );
}
