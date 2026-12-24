import * as React from 'react';
import styled from 'styled-components';
import {
  WindowInput,
  WindowKind,
  windowKinds,
  WindowStep,
  windowSteps,
} from 'utils/shared/windowSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ArrayCells from './ArrayCells';
import ChoiceAnchors from './ChoiceAnchors';
import CompactControls from './CompactControls';
import {
  CodePanel,
  Legend,
  Split,
  StepText,
  Tone,
  tones,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';
import { windowCode } from './windowCode';

interface Problem {
  name: string;
  title: string;
  example: WindowInput;
  listLabel: string;
  /** The label of the second input, in the problems that have one. */
  goalLabel?: string;
  legend: Partial<Record<Tone, string>>;
  rules: { max: number; from: number; to: number; isSorted?: boolean };
}

const windowLegend = {
  special: 'In the window',
  active: 'Coming in',
  changed: 'Going out',
  done: 'The answer',
};
const pointerLegend = {
  active: 'Under a pointer',
  done: 'The answer',
  idle: 'Still possible (faded: ruled out)',
};
const problems: Record<WindowKind, Problem> = {
  'max-sum': {
    name: 'Max sum of k',
    title: 'Best sum of k numbers in a row',
    example: { values: [4, -1, 2, 7, -3, 5, 1, 6], goal: 3 },
    listLabel: 'Numbers',
    goalLabel: 'Window size k',
    legend: windowLegend,
    rules: { max: 30, from: -99, to: 99 },
  },
  'longest-unique': {
    name: 'No repeats',
    title: 'Longest substring without repeating characters',
    example: { values: Array.from('abcabdefb'), goal: 0 },
    listLabel: 'Text',
    legend: windowLegend,
    rules: { max: 30, from: 0, to: 0 },
  },
  'shortest-sum': {
    name: 'Shortest sum',
    title: 'Fewest numbers in a row that add up to at least k',
    example: { values: [2, 3, 1, 2, 4, 3], goal: 7 },
    listLabel: 'Positive numbers',
    goalLabel: 'Sum to reach, k',
    legend: windowLegend,
    rules: { max: 30, from: 1, to: 99 },
  },
  'pair-sum': {
    name: 'Pair sum',
    title: 'Two numbers in a sorted array with a given sum',
    example: { values: [1, 3, 4, 6, 8, 11, 15, 18], goal: 14 },
    listLabel: 'Sorted numbers',
    goalLabel: 'Sum to find',
    legend: pointerLegend,
    rules: { max: 30, from: -99, to: 99, isSorted: true },
  },
  'most-water': {
    name: 'Most water',
    title: 'Container with most water',
    example: { values: [1, 8, 6, 2, 5, 4, 8, 3, 7], goal: 0 },
    listLabel: 'Wall heights',
    legend: { active: 'Under a pointer', special: 'Water', done: 'The answer', idle: 'Wall' },
    rules: { max: 16, from: 0, to: 99 },
  },
  'remove-duplicates': {
    name: 'Remove duplicates',
    title: 'Remove duplicates from a sorted array, in place',
    example: { values: [1, 1, 2, 3, 3, 3, 4, 5, 5], goal: 0 },
    listLabel: 'Sorted numbers',
    legend: { special: 'Kept', active: 'Just written', changed: 'Skipped', done: 'The answer' },
    rules: { max: 30, from: -99, to: 99, isSorted: true },
  },
  'three-sum': {
    name: '3Sum',
    title: '3Sum: three numbers that add up to 0',
    example: { values: [-1, 0, 1, 2, -1, -4], goal: 0 },
    listLabel: 'Numbers',
    legend: { ...pointerLegend, done: 'A group that adds up to 0' },
    rules: { max: 12, from: -99, to: 99 },
  },
};

/** Reads the form. Throws an Error with a message for the reader. */
export const parseWindowInput = (kind: WindowKind, list: string, goal: string): WindowInput => {
  const { rules, goalLabel } = problems[kind];
  if (kind === 'longest-unique') {
    const values = Array.from(list);
    if (values.length > rules.max) throw new Error(`Enter up to ${rules.max} letters.`);
    return { values, goal: 0 };
  }
  const parts = list.split(/[\s,]+/).filter(Boolean);
  const values = parts.map(Number);
  const isWrong = (value: number, i: number) =>
    !/^-?\d+$/.test(parts[i]) || value < rules.from || value > rules.to;
  if (!values.length || values.length > rules.max || values.some(isWrong))
    throw new Error(
      `Enter 1 to ${rules.max} whole numbers from ${rules.from} to ${rules.to}, separated by commas.`,
    );
  if (rules.isSorted) values.sort((a, b) => a - b);
  if (!goalLabel) return { values, goal: 0 };
  const wanted = Number(goal);
  if (!/^\s*-?\d{1,4}\s*$/.test(goal))
    throw new Error(`Enter one whole number for "${goalLabel}".`);
  if (kind === 'max-sum' && (wanted < 1 || wanted > values.length))
    throw new Error(`The window size has to be from 1 to ${values.length}, the number of values.`);
  if (kind === 'shortest-sum' && wanted < 1)
    throw new Error('The sum to reach has to be 1 or more.');
  return { values, goal: wanted };
};

const Facts = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 34px;
  margin: 12px 0;
  > div {
    display: flex;
    gap: 8px;
    padding: 5px 12px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 6px;
    font-size: 14px;
    line-height: 22px;
  }
  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    margin: 0;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
`;

const Walls = styled.div`
  display: flex;
  height: 230px;
  > div {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    text-align: center;
    font-size: 12px;
    line-height: 16px;
  }
  > div[data-faded] > div {
    opacity: 0.35;
  }
  > div > div {
    position: relative;
    flex: 1;
  }
  i,
  b {
    position: absolute;
    bottom: 0;
  }
  i {
    left: 0;
    right: 0;
    background: ${tones.special};
    opacity: 0.5;
  }
  i[data-edge='left'] {
    left: 50%;
  }
  i[data-edge='right'] {
    right: 50%;
  }
  b {
    left: 25%;
    right: 25%;
    min-height: 2px;
    border-radius: 3px 3px 0 0;
  }
  b span {
    position: absolute;
    left: -10px;
    right: -10px;
    bottom: 100%;
  }
  strong {
    height: 20px;
    margin: 0 -12px;
    padding-top: 3px;
    color: ${({ theme }) => theme.color.brand};
  }
`;

const toneOf = (step: WindowStep, at: number, kind: WindowKind): Tone => {
  if (step.answer.includes(at)) return 'done';
  if (at === step.entering) return 'active';
  if (at === step.leaving) return 'changed';
  if (!step.inside.includes(at)) return 'idle';
  return problems[kind].legend === windowLegend || kind === 'remove-duplicates'
    ? 'special'
    : 'active';
};
const pointersAt = (step: WindowStep, at: number) =>
  Object.keys(step.pointers).filter((name) => step.pointers[name] === at);

/** Container with most water: walls, and the water between the two pointers. */
const Water = ({ step, label }: { step: WindowStep; label: string }) => {
  const heights = step.values as number[];
  const highest = Math.max(1, ...heights);
  const [left, right] = step.answer.length ? step.answer : step.inside;
  const level = left === undefined ? 0 : Math.min(heights[left], heights[right]);
  const percent = (height: number) => `${(height / highest) * 90}%`;
  return (
    <Walls role="img" aria-label={label}>
      {heights.map((height, at) => (
        <div key={at} data-faded={step.ruledOut.includes(at) || undefined}>
          <div>
            {at >= left && at <= right && (
              <i
                data-edge={at === left ? 'left' : at === right ? 'right' : undefined}
                style={{ height: percent(level) }}
              />
            )}
            <b
              style={{ height: percent(height), background: tones[toneOf(step, at, 'most-water')] }}
            >
              <span>{height}</span>
            </b>
          </div>
          <strong>{pointersAt(step, at)}</strong>
        </div>
      ))}
    </Walls>
  );
};

const Run = ({ kind, input }: { kind: WindowKind; input: WindowInput }) => {
  const steps = React.useMemo(() => windowSteps(input, kind), [input, kind]);
  const player = usePlayer(steps, { playNew: true });
  const step = steps[player.index];
  const pointers = Object.keys(step.pointers)
    .map((name) => `${name} is at ${step.pointers[name]}`)
    .join(', ');
  const label = `${step.values.join(', ') || 'Nothing'}. ${pointers}`;
  return (
    <Split>
      <div>
        {kind === 'most-water' ? (
          <Water step={step} label={label} />
        ) : (
          <ArrayCells
            label={label}
            cells={step.values.map((value, at) => ({
              value: value === ' ' ? '␣' : value,
              tone: toneOf(step, at, kind),
              isFaded: step.ruledOut.includes(at),
              pointers: pointersAt(step, at),
            }))}
          />
        )}
        <Facts>
          {Object.keys(step.facts).map((name) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{step.facts[name]}</dd>
            </div>
          ))}
        </Facts>
        <CompactControls player={player} />
        <StepText player={player}>{step.text}</StepText>
        <Legend items={problems[kind].legend} />
      </div>
      <CodePanel code={windowCode[kind]} line={step.line} />
    </Split>
  );
};

const randomInput = (kind: WindowKind): WindowInput => {
  const pick = (from: number, to: number) => from + Math.floor(Math.random() * (to - from + 1));
  const { rules } = problems[kind];
  const length = Math.min(rules.max, pick(8, 14));
  if (kind === 'longest-unique')
    return { values: Array.from({ length }, () => 'abcdefg'[pick(0, 6)]), goal: 0 };
  // Small numbers, so that repeats and matches turn up.
  const from = Math.max(rules.from, kind === 'most-water' ? 1 : -6);
  const values = Array.from({ length }, () => pick(from, kind === 'pair-sum' ? 20 : 9));
  if (rules.isSorted) values.sort((a, b) => a - b);
  if (kind === 'max-sum') return { values, goal: pick(2, 4) };
  if (kind === 'shortest-sum') return { values, goal: pick(12, 25) };
  if (kind === 'pair-sum') {
    const first = pick(0, length - 2);
    return { values, goal: values[first] + values[pick(first + 1, length - 1)] };
  }
  return { values, goal: 0 };
};

const Form = ({
  kind,
  input,
  onUse,
}: {
  kind: WindowKind;
  input: WindowInput;
  onUse: (input: WindowInput) => void;
}) => {
  const { listLabel, goalLabel } = problems[kind];
  const listOf = ({ values }: WindowInput) => values.join(kind === 'longest-unique' ? '' : ', ');
  const [list, setList] = React.useState(listOf(input));
  const [goal, setGoal] = React.useState(String(input.goal));
  const [error, setError] = React.useState('');
  React.useEffect(() => {
    setList(listOf(input));
    setGoal(String(input.goal));
    setError('');
  }, [input]);
  const apply = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      onUse(parseWindowInput(kind, list, goal));
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  return (
    <form onSubmit={apply}>
      <Controls>
        <label>
          {listLabel}
          <input value={list} onChange={(event) => setList(event.target.value)} />
        </label>
        {goalLabel && (
          <label>
            {goalLabel}
            <input value={goal} onChange={(event) => setGoal(event.target.value)} />
          </label>
        )}
      </Controls>
      <Buttons>
        <button type="submit">Run it</button>
        <button type="button" onClick={() => onUse(randomInput(kind))}>
          Random
        </button>
      </Buttons>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </form>
  );
};

export default function WindowVisualizer() {
  const [kind, setKind] = useLinkedChoice(windowKinds, 'max-sum');
  /** What people entered, by problem. */
  const [inputs, setInputs] = React.useState<Partial<Record<WindowKind, WindowInput>>>({});
  const input = inputs[kind] || problems[kind].example;
  return (
    <ToolPanel aria-labelledby="window-title">
      <ChoiceAnchors ids={windowKinds} />
      <h2 id="window-title">{problems[kind].title}</h2>
      <Buttons role="group" aria-label="Problem">
        {windowKinds.map((item) => (
          <button key={item} aria-pressed={item === kind} onClick={() => setKind(item)}>
            {problems[item].name}
          </button>
        ))}
      </Buttons>
      <Run key={kind} kind={kind} input={input} />
      <Form
        key={`${kind}-form`}
        kind={kind}
        input={input}
        onUse={(next) => setInputs({ ...inputs, [kind]: next })}
      />
    </ToolPanel>
  );
}
