import * as React from 'react';
import styled from 'styled-components';
import { SortMethod, SortStep, sortingSteps, sortMethods } from 'utils/shared/sortingSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import {
  CodePanel,
  ink,
  Legend,
  Lists,
  PlayerControls,
  Split,
  StepText,
  Tone,
  tones,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';
import { sortingCode } from './sortingCode';

const names: Record<SortMethod, string> = {
  bubble: 'Bubble sort',
  selection: 'Selection sort',
  insertion: 'Insertion sort',
  merge: 'Merge sort',
  quick: 'Quicksort',
  heap: 'Heap sort',
  counting: 'Counting sort',
};
const legends: Record<SortMethod, Partial<Record<Tone, string>>> = {
  bubble: { active: 'Comparing', changed: 'Swapped', done: 'In its final place' },
  selection: {
    active: 'Comparing',
    special: 'Smallest so far',
    changed: 'Swapped',
    done: 'In its final place',
  },
  insertion: {
    active: 'Comparing',
    special: 'Value being inserted',
    changed: 'Moved',
    done: 'Sorted',
  },
  merge: { changed: 'Just written', done: 'In its final place' },
  quick: { active: 'Comparing', special: 'Pivot', changed: 'Swapped', done: 'In its final place' },
  heap: {
    active: 'Larger child',
    special: 'Parent',
    changed: 'Swapped',
    done: 'In its final place',
  },
  counting: { active: 'Counting', changed: 'Just written', done: 'In its final place' },
};

const MAX_VALUES = 60;
const start = [38, 27, 43, 3, 9, 82, 10, 61, 19, 50];
const random = (length: number) => Array.from({ length }, () => 1 + Math.floor(Math.random() * 99));
const presets: { label: string; make: (length: number) => number[] }[] = [
  { label: 'Random', make: random },
  {
    label: 'Nearly sorted',
    make: (length) => {
      const values = random(length).sort((a, b) => a - b);
      for (let i = 3; i < length; i += 5) [values[i], values[i - 2]] = [values[i - 2], values[i]];
      return values;
    },
  },
  { label: 'Reversed', make: (length) => random(length).sort((a, b) => b - a) },
  {
    label: 'Many repeats',
    make: (length) => random(length).map((value) => 20 * Math.ceil(value / 20)),
  },
];

export const parseValues = (source: string): number[] => {
  const parts = source.split(/[\s,]+/).filter(Boolean);
  if (parts.length > MAX_VALUES || parts.some((part) => !/^\d{1,2}$/.test(part)))
    throw new Error(`Enter up to ${MAX_VALUES} whole numbers from 0 to 99, separated by commas.`);
  return parts.map(Number);
};

const Bars = styled.div<{ $height: number }>`
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: ${({ $height }) => $height}px;
  > div {
    flex: 1 1 0;
    min-width: 2px;
    max-width: 48px;
    border-radius: 3px 3px 0 0;
    text-align: center;
    font-size: 12px;
    font-weight: 700;
    line-height: 20px;
    transition: height 120ms ease;
  }
  > div[data-outside] {
    opacity: 0.5;
  }
  @media (prefers-reduced-motion: reduce) {
    > div {
      transition: none;
    }
  }
`;

const toneAt = (step: SortStep, at: number): Tone =>
  (['changed', 'active', 'special', 'done'] as const).find((tone) => step[tone].includes(at)) ||
  'idle';

const Chart = ({ step, height, label }: { step: SortStep; height: number; label: string }) => {
  const highest = Math.max(1, ...step.values);
  const showNumbers = step.values.length <= 20 && height > 100;
  return (
    <Bars
      $height={height}
      role="img"
      aria-label={`${label}: ${step.values.join(', ') || 'an empty array'}`}
    >
      {step.values.map((value, at) => (
        <div
          key={at}
          data-outside={step.range && (at < step.range[0] || at > step.range[1]) ? true : undefined}
          style={{
            height: `${Math.max(showNumbers ? 12 : 3, (value / highest) * 100)}%`,
            background: tones[toneAt(step, at)],
            color: ink(toneAt(step, at)),
          }}
        >
          {showNumbers ? value : ''}
        </div>
      ))}
    </Bars>
  );
};

const Race = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
  gap: 20px;
  margin: 20px 0;
  h3 {
    margin: 0 0 10px;
    font-size: 15px;
  }
  p {
    margin: 8px 0 0;
    font-size: 13px;
  }
`;

const One = ({ values, method }: { values: number[]; method: SortMethod }) => {
  const steps = React.useMemo(() => sortingSteps(values, method), [values, method]);
  const player = usePlayer(steps, { speed: values.length > 20 ? 3 : 1 });
  const step = steps[player.index];
  return (
    <Split>
      <div>
        <Chart step={step} height={230} label={names[method]} />
        <PlayerControls player={player} />
        <StepText player={player}>{step.text}</StepText>
        {step.lists && <Lists items={step.lists} />}
        <Legend items={legends[method]} />
        <p>
          Comparisons: {step.comparisons.toLocaleString('en-US')}. Writes:{' '}
          {step.writes.toLocaleString('en-US')}.
        </p>
      </div>
      <CodePanel code={sortingCode[method]} line={step.line} />
    </Split>
  );
};

const All = ({ values }: { values: number[] }) => {
  const runs = React.useMemo(
    () => sortMethods.map((method) => ({ method, steps: sortingSteps(values, method) })),
    [values],
  );
  const longest = React.useMemo(
    () => runs.map(({ steps }) => steps).sort((a, b) => b.length - a.length)[0],
    [runs],
  );
  const player = usePlayer(longest, { speed: 3 });
  const finished = [...runs].sort((a, b) => a.steps.length - b.steps.length);
  return (
    <>
      <PlayerControls player={player} />
      <p>
        Every method starts from the same array and does one operation at a time, so the ones that
        finish first needed the fewest operations.
      </p>
      <Race>
        {runs.map(({ method, steps }) => {
          const at = Math.min(player.index, steps.length - 1);
          const isDone = at === steps.length - 1;
          const place = 1 + finished.findIndex((run) => run.steps.length === steps.length);
          return (
            <div key={method}>
              <h3>{names[method]}</h3>
              <Chart step={steps[at]} height={90} label={names[method]} />
              <p>
                {(steps[at].comparisons + steps[at].writes).toLocaleString('en-US')} operations
                {isDone && values.length > 1 ? `, finished in place ${place}` : ''}
              </p>
            </div>
          );
        })}
      </Race>
    </>
  );
};

export default function SortingVisualizer() {
  const [method, setMethod] = useLinkedChoice([...sortMethods, 'all'] as const, 'merge');
  const [values, setValues] = React.useState(start);
  const [source, setSource] = React.useState(start.join(', '));
  const [size, setSize] = React.useState(start.length);
  const [error, setError] = React.useState('');
  const show = (next: number[]) => {
    setValues(next);
    setSource(next.join(', '));
    setSize(Math.max(5, next.length));
    setError('');
  };
  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      show(parseValues(source));
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  return (
    <ToolPanel aria-labelledby="sorting-title">
      <ChoiceAnchors ids={[...sortMethods, 'all']} />
      <h2 id="sorting-title">
        {method === 'all' ? 'Race every sort' : `Watch ${names[method].toLowerCase()}`}
      </h2>
      <Buttons role="group" aria-label="Sorting algorithm">
        {sortMethods.map((item) => (
          <button key={item} aria-pressed={item === method} onClick={() => setMethod(item)}>
            {names[item].replace(' sort', '')}
          </button>
        ))}
        <button aria-pressed={method === 'all'} onClick={() => setMethod('all')}>
          Race them all
        </button>
      </Buttons>
      {method === 'all' ? (
        <All values={values} />
      ) : (
        <One key={method} values={values} method={method} />
      )}
      <form onSubmit={apply}>
        <Controls>
          <label>
            Your numbers
            <input
              value={source}
              inputMode="numeric"
              onChange={(event) => setSource(event.target.value)}
            />
          </label>
          <label>
            Array size: {size}
            <input
              type="range"
              min={5}
              max={MAX_VALUES}
              value={size}
              onChange={(event) => show(random(Number(event.target.value)))}
            />
          </label>
        </Controls>
        <Buttons>
          <button type="submit">Use my numbers</button>
          {presets.map(({ label, make }) => (
            <button key={label} type="button" onClick={() => show(make(size))}>
              {label}
            </button>
          ))}
        </Buttons>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </form>
    </ToolPanel>
  );
}
