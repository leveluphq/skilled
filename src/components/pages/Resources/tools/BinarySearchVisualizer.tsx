import * as React from 'react';
import styled from 'styled-components';
import {
  binarySearchSteps,
  looksOneByOne,
  mostLooks,
  SearchKind,
  searchKinds,
  SearchStep,
} from 'utils/shared/binarySearchSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ArrayCells, { Cell } from './ArrayCells';
import { binarySearchCode } from './binarySearchCode';
import ChoiceAnchors from './ChoiceAnchors';
import CompactControls from './CompactControls';
import { CodePanel, Legend, Split, StepText, Tone, useLinkedChoice, usePlayer } from './Visualizer';

const names: Record<SearchKind, string> = {
  exact: 'Exact match',
  first: 'First position',
  last: 'Last position',
  rotated: 'Rotated array',
  'bad-version': 'First bad version',
};
const titles: Record<SearchKind, string> = {
  exact: 'Find a number in a sorted array',
  first: 'Find the first position (lower bound)',
  last: 'Find the last position (upper bound)',
  rotated: 'Search a rotated sorted array',
  'bad-version': 'Find the first bad version',
};

const MAX_VALUES = 63;

interface Input {
  values: number[];
  target: number;
}
type InputKind = 'sorted' | 'repeats' | 'rotated' | 'versions';
const inputKindOf = (kind: SearchKind): InputKind => {
  if (kind === 'exact') return 'sorted';
  if (kind === 'bad-version') return 'versions';
  return kind === 'rotated' ? 'rotated' : 'repeats';
};
/** 0 is a good version and 1 a bad one. */
const versions = (count: number, firstBad: number): Input => ({
  values: Array.from({ length: count }, (_, i) => (i + 1 >= firstBad ? 1 : 0)),
  target: 1,
});
const examples: Record<InputKind, Input> = {
  sorted: { values: [3, 8, 12, 17, 21, 26, 34, 40, 45, 52, 58, 63, 70, 77, 81], target: 58 },
  repeats: { values: [3, 8, 12, 17, 21, 21, 21, 21, 21, 34, 40, 52, 63, 77, 81], target: 21 },
  rotated: { values: [40, 47, 53, 61, 68, 75, 82, 90, 3, 9, 14, 22, 27, 31, 36], target: 14 },
  versions: versions(16, 11),
};

const parseNumbers = (source: string, needed: string) => {
  const parts = source.split(/[\s,]+/).filter(Boolean);
  if (parts.length > MAX_VALUES || parts.some((part) => !/^-?\d{1,3}$/.test(part)))
    throw new Error(needed);
  return parts.map(Number);
};

/** Reads the form. Throws an Error with a message for the reader. */
export const parseInput = (kind: InputKind, list: string, goal: string): Input => {
  if (kind === 'versions') {
    const [count] = parseNumbers(list, '');
    const firstBad = Number(goal);
    if (!(count >= 1 && count <= MAX_VALUES && firstBad >= 1 && firstBad <= count))
      throw new Error(
        `Enter 1 to ${MAX_VALUES} versions, and a first bad version that is one of them.`,
      );
    return versions(count, firstBad);
  }
  const values = parseNumbers(
    list,
    `Enter up to ${MAX_VALUES} whole numbers from -999 to 999, separated by commas.`,
  );
  if (!/^\s*-?\d{1,3}\s*$/.test(goal))
    throw new Error('Enter one whole number from -999 to 999 to look for.');
  if (kind !== 'rotated') return { values: values.sort((a, b) => a - b), target: Number(goal) };
  const drops = values.filter((value, i) => value <= values[(i || values.length) - 1]).length;
  if (values.length > 1 && drops > 1)
    throw new Error('Enter different numbers in order that start over once, like 6, 7, 9, 1, 3.');
  return { values, target: Number(goal) };
};

const Race = styled.dl`
  display: grid;
  grid-template-columns: auto minmax(60px, 1fr) auto;
  gap: 8px 12px;
  align-items: center;
  margin: 14px 0;
  font-size: 13px;
  line-height: 1.5;
  dt {
    font-weight: 700;
  }
  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  dd[data-bar] {
    height: 12px;
    border-radius: 6px;
    background: ${({ theme }) => theme.color.border};
    overflow: hidden;
  }
  dd[data-bar] > div {
    height: 100%;
    background: ${({ theme }) => theme.color.brand};
    transition: width 200ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    dd[data-bar] > div {
      transition: none;
    }
  }
`;

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** How much each way of searching has ruled out after the same number of looks. */
const Comparison = ({
  step,
  input,
  kind,
}: {
  step: SearchStep;
  input: Input;
  kind: SearchKind;
}) => {
  const n = input.values.length;
  const needed = looksOneByOne(input.values, input.target, kind);
  const ruledOut = step.found === undefined ? n - Math.max(0, step.to - step.from + 1) : n;
  const rows: [string, number, string][] = [
    [
      'Binary search',
      ruledOut,
      `${plural(step.looks, 'look')}${step.looksLeft ? `, at most ${step.looksLeft} to go` : ', done'}`,
    ],
    [
      'One by one',
      step.looks >= needed ? n : step.looks,
      step.looks >= needed
        ? `done after ${plural(needed, 'look')}`
        : `${plural(step.looks, 'look')}, ${needed - step.looks} to go`,
    ],
  ];
  return (
    <Race aria-label="How much is ruled out">
      {rows.map(([name, count, note]) => (
        <React.Fragment key={name}>
          <dt>{name}</dt>
          <dd data-bar>
            <div style={{ width: `${(count / Math.max(1, n)) * 100}%` }} />
          </dd>
          <dd>{note}</dd>
        </React.Fragment>
      ))}
    </Race>
  );
};

const Search = ({
  kind,
  input,
  onPick,
}: {
  kind: SearchKind;
  input: Input;
  onPick: (index: number) => void;
}) => {
  const { values, target } = input;
  const steps = React.useMemo(
    () => binarySearchSteps(values, target, kind),
    [values, target, kind],
  );
  const player = usePlayer(steps, { playNew: true });
  const step = steps[player.index];
  const isVersion = kind === 'bad-version';
  const hasEndCell = kind === 'first' || kind === 'last';
  // In these two, the answer can still be at `high` itself.
  const lastLeft = hasEndCell ? step.high : step.to;

  const toneOf = (at: number): Tone => {
    if (at === step.found) return 'done';
    if (at === step.mid) return 'active';
    if (step.ordered && at >= step.ordered[0] && at <= step.ordered[1]) return 'special';
    return 'idle';
  };
  const noteOf = (at: number) => {
    if (!isVersion) return undefined;
    // `high` starts at the last version, which is known to be bad.
    if (at >= step.high || (at === step.mid && values[at])) return 'bad';
    return at < step.low || at === step.mid ? 'good' : '?';
  };
  const cells: Cell[] = (hasEndCell ? [...values, 'end'] : values).map((value, at) => ({
    value: isVersion ? at + 1 : value,
    tone: toneOf(at),
    isFaded: at !== step.found && at !== step.mid && (at < step.from || at > lastLeft),
    note: noteOf(at),
    pointers: [
      step.low === step.high && at === step.low ? 'low = high' : '',
      step.low !== step.high && at === step.low ? 'low' : '',
      step.low !== step.high && at === step.high ? 'high' : '',
      at === step.mid ? 'mid' : '',
    ].filter(Boolean),
  }));
  const shown = step.from <= lastLeft ? `${step.from} to ${lastLeft}` : 'none';
  return (
    <Split>
      <div>
        <ArrayCells
          cells={cells}
          onPick={isVersion ? undefined : onPick}
          label={`${values.length} ${
            isVersion ? 'versions' : `values: ${values.join(', ')}`
          }. Positions still in play: ${shown}.${
            step.found === undefined ? '' : ` Found at ${step.found}.`
          }`}
        />
        <CompactControls player={player} />
        <StepText player={player}>{step.text}</StepText>
        <Comparison step={step} input={input} kind={kind} />
        <Legend
          items={{
            active: 'The middle, being checked',
            ...(kind === 'rotated' ? { special: 'The half that is in order' } : {}),
            done: 'Found',
            idle: hasEndCell
              ? 'Where low and high can still meet (faded: ruled out)'
              : 'Can still be the answer (faded: ruled out)',
          }}
        />
      </div>
      <CodePanel code={binarySearchCode[kind]} line={step.line} />
    </Split>
  );
};

const random = (kind: InputKind): Input => {
  const count = 12 + Math.floor(Math.random() * 20);
  if (kind === 'versions') return versions(count, 1 + Math.floor(Math.random() * count));
  let next = Math.floor(Math.random() * 9);
  const sorted = Array.from({ length: count }, () => {
    // The first and last positions only differ when a number repeats.
    const isRepeat = kind === 'repeats' && Math.random() < 0.6;
    if (!isRepeat) next += 1 + Math.floor(Math.random() * 8);
    return next;
  });
  const cut = kind === 'rotated' ? 1 + Math.floor(Math.random() * (count - 1)) : 0;
  return {
    values: [...sorted.slice(cut), ...sorted.slice(0, cut)],
    target: sorted[Math.floor(Math.random() * count)],
  };
};

const Form = ({
  kind,
  input,
  onUse,
}: {
  kind: InputKind;
  input: Input;
  onUse: (input: Input) => void;
}) => {
  const isVersions = kind === 'versions';
  const listOf = ({ values }: Input) => (isVersions ? String(values.length) : values.join(', '));
  const goalOf = ({ values, target }: Input) => String(isVersions ? values.indexOf(1) + 1 : target);
  const [list, setList] = React.useState(listOf(input));
  const [goal, setGoal] = React.useState(goalOf(input));
  const [error, setError] = React.useState('');
  React.useEffect(() => {
    setList(listOf(input));
    setGoal(goalOf(input));
    setError('');
  }, [input]);
  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      onUse(parseInput(kind, list, goal));
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  /** A number near the middle that isn't there. */
  const missing = () => {
    let target = input.values.length ? Math.round(input.values[input.values.length >> 1] / 2) : 0;
    while (input.values.includes(target)) target += 1;
    return target;
  };
  return (
    <form onSubmit={apply}>
      <Controls>
        <label>
          {isVersions
            ? 'How many versions'
            : kind === 'rotated'
              ? 'Rotated numbers'
              : 'Sorted numbers'}
          <input value={list} onChange={(event) => setList(event.target.value)} />
        </label>
        <label>
          {isVersions ? 'First bad version' : 'Look for'}
          <input value={goal} onChange={(event) => setGoal(event.target.value)} />
        </label>
      </Controls>
      <Buttons>
        <button type="submit">Search</button>
        <button type="button" onClick={() => onUse(random(kind))}>
          Random
        </button>
        {!isVersions && (
          <button type="button" onClick={() => onUse({ ...input, target: missing() })}>
            A number that isn&apos;t there
          </button>
        )}
      </Buttons>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </form>
  );
};

export default function BinarySearchVisualizer() {
  const [kind, setKind] = useLinkedChoice(searchKinds, 'exact');
  const [inputs, setInputs] = React.useState(examples);
  const inputKind = inputKindOf(kind);
  const input = inputs[inputKind];
  const use = (next: Input) => setInputs({ ...inputs, [inputKind]: next });
  const n = input.values.length;
  return (
    <ToolPanel aria-labelledby="search-title">
      <ChoiceAnchors ids={searchKinds} />
      <h2 id="search-title">{titles[kind]}</h2>
      <Buttons role="group" aria-label="Kind of search">
        {searchKinds.map((item) => (
          <button key={item} aria-pressed={item === kind} onClick={() => setKind(item)}>
            {names[item]}
          </button>
        ))}
      </Buttons>
      <p>
        {kind === 'bad-version'
          ? `${n} versions need at most ${mostLooks(n - 1)} checks.`
          : `Looking for ${input.target}. ${n} values need at most ${mostLooks(n)} looks. Tap a number to look for that one.`}
      </p>
      <Search
        key={kind}
        kind={kind}
        input={input}
        onPick={(at) => at < n && use({ ...input, target: input.values[at] })}
      />
      <Form key={inputKind} kind={inputKind} input={input} onUse={use} />
    </ToolPanel>
  );
}
