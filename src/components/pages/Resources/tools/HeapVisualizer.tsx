import * as React from 'react';
import styled from 'styled-components';
import {
  HeapAction,
  HeapItem,
  HeapKind,
  heapKinds,
  heapSteps,
  HeapStep,
  insertAllSteps,
  lastItems,
  outOfOrder,
  parentOf,
  toItems,
} from 'utils/shared/heapSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { heapCode } from './heapCode';
import { Rules } from './Rules';
import { CopyLink, useSharedInput } from './SharedLink';
import { DrawnNode, Stage, TreeDrawing, useDrawingInView } from './TreeDrawing';
import { Run, useRun } from './useRun';
import {
  CodePanel,
  ink,
  Legend,
  Lists,
  PlayerControls,
  Split,
  StepText,
  tones,
  useLinkedChoice,
} from './Visualizer';

const MAX_VALUES = 31;
const example = [4, 9, 7, 15, 12, 10, 8, 20, 18];
// Fifteen values in the worst order for each kind.
const worst: Record<HeapKind, { label: string; values: number[] }> = {
  min: { label: '15 down to 1', values: Array.from({ length: 15 }, (_, at) => 15 - at) },
  max: { label: '1 up to 15', values: Array.from({ length: 15 }, (_, at) => at + 1) },
};
const random = () => Array.from({ length: 10 }, () => 1 + Math.floor(Math.random() * 99));

const isNumber = (source: string) => /^(-\d{1,2}|\d{1,3})$/.test(source);
const parseValue = (source: string) => {
  if (!isNumber(source.trim())) throw new Error('Enter a whole number from -99 to 999.');
  return Number(source);
};
export const parseValues = (source: string) => {
  const parts = source.split(/[\s,[\]]+/).filter(Boolean);
  if (!parts.length || parts.length > MAX_VALUES || !parts.every(isNumber))
    throw new Error(`Enter 1 to ${MAX_VALUES} whole numbers from -99 to 999, separated by commas.`);
  return parts.map(Number);
};

const toneAt = (step: HeapStep, at: number) =>
  (['special', 'active', 'changed', 'done'] as const).find((tone) => step[tone].includes(at));

const draw = (step: HeapStep, at = 0): DrawnNode | null => {
  const item = step.items[at];
  if (!item) return null;
  return {
    id: item.id,
    slot: at,
    label: String(item.value),
    note: String(at),
    left: draw(step, 2 * at + 1),
    right: draw(step, 2 * at + 2),
    tone: toneAt(step, at),
  };
};

const Operations = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 4px;
  && label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  && button {
    padding: 8px 11px;
  }
`;

const Cells = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 2px;
  margin: 10px 0;
  && button {
    flex: 1 1 30px;
    max-width: 48px;
    min-height: 48px;
    padding: 2px 0;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.4;
  }
  && button[aria-pressed='true'] {
    outline: 2px solid #ffffff;
    outline-offset: 1px;
  }
  small {
    display: block;
    font-size: 12px;
    font-weight: 400;
  }
`;

const Family = styled.dl`
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 4px 14px;
  margin: 14px 0;
  font-size: 14px;
  line-height: 1.7;
  font-variant-numeric: tabular-nums;
  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    margin: 0;
  }
`;

/** Where the parent and the children of one index are, worked out with its real numbers. */
const Relatives = ({ step, at }: { step: HeapStep; at: number }) => {
  const valueAt = (index: number) => {
    const item = step.items[index];
    return item ? `holds ${item.value}` : 'nothing there';
  };
  const left = 2 * at + 1;
  const right = 2 * at + 2;
  return (
    <>
      <h3>
        Index {at} {valueAt(at)}
      </h3>
      <Family>
        <dt>Parent</dt>
        {at ? (
          <>
            <dd>
              ({at} − 1) / 2, rounded down = {parentOf(at)}
            </dd>
            <dd>{valueAt(parentOf(at))}</dd>
          </>
        ) : (
          <>
            <dd>This is the top</dd>
            <dd />
          </>
        )}
        <dt>Left child</dt>
        <dd>
          2 × {at} + 1 = {left}
        </dd>
        <dd>{valueAt(left)}</dd>
        <dt>Right child</dt>
        <dd>
          2 × {at} + 2 = {right}
        </dd>
        <dd>{valueAt(right)}</dd>
      </Family>
    </>
  );
};

interface HeapRun extends Run<HeapItem[], HeapStep> {
  action: HeapAction;
}
const operate = (
  before: HeapItem[],
  kind: HeapKind,
  action: HeapAction,
  where: { value?: number; index?: number } = {},
): HeapRun => {
  const steps = heapSteps(before, kind, action, where);
  return { before, after: lastItems(steps), steps, action };
};
/** Opens on an insert that climbs to the top, or on heapify when the values aren't a heap yet. */
const ready = (values: number[], kind: HeapKind) => {
  const items = toItems(values);
  const isHeap = !outOfOrder(items, kind).length;
  return operate(items, kind, isHeap && kind === 'min' ? 'insert' : 'heapify', { value: 2 });
};

const One = ({
  kind,
  values,
  setValues,
}: {
  kind: HeapKind;
  values: number[];
  setValues: (values: number[]) => void;
}) => {
  const { player, run, step, now, start } = useRun(() => ready(values, kind));
  const [source, setSource] = React.useState('1');
  const [list, setList] = React.useState(values.join(', '));
  const [removed, setRemoved] = React.useState<number[]>([]);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [error, setError] = React.useState('');
  const { steps, action } = run;
  const trees = React.useMemo(() => steps.map((item) => draw(item)), [steps]);
  const code = React.useMemo(() => heapCode(kind, action), [kind, action]);
  React.useEffect(() => setPicked(null), [step]);

  const { items } = step;
  // The index to explain: the one that was picked, or the one that is moving.
  const at = picked ?? step.special[0] ?? step.done[0] ?? 0;

  const [drawing, bringIntoView] = useDrawingInView();
  // Many inserts in a row take many steps, so they play fast.
  const isLong = React.useRef(false);
  const play = (next: HeapRun, long = false) => {
    if (long !== isLong.current) player.setSpeed(long ? 2 : 1);
    isLong.current = long;
    setError('');
    start(next);
    setValues(next.after.map(({ value }) => value));
    bringIntoView();
  };
  /** Shows what went wrong, and leaves the drawing as it is. */
  const attempt = (operation: () => void) => () => {
    try {
      operation();
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const insert = attempt(() => {
    const value = parseValue(source);
    if (now.length >= MAX_VALUES)
      throw new Error(`This heap holds up to ${MAX_VALUES} values. Remove one first.`);
    play(operate(now, kind, 'insert', { value }));
  });
  const remove = () => {
    if (now.length) setRemoved([...removed, now[0].value]);
    play(operate(now, kind, 'remove'));
  };
  const change = attempt(() =>
    play(operate(now, kind, 'change', { value: parseValue(source), index: picked || 0 })),
  );
  const heapify = (next: number[]) => {
    setRemoved([]);
    setList(next.join(', '));
    play(operate(toItems(next), kind, 'heapify'));
  };
  const insertAll = attempt(() => {
    const next = insertAllSteps(parseValues(list), kind);
    setRemoved([]);
    play({ before: [], after: lastItems(next), steps: next, action: 'insert' }, true);
  });

  return (
    <>
      <Operations
        onSubmit={(event) => {
          event.preventDefault();
          insert();
        }}
      >
        <label>
          Value
          <input
            value={source}
            autoComplete="off"
            style={{ width: 64, margin: 0 }}
            onChange={(event) => setSource(event.target.value)}
          />
        </label>
        <button type="submit">Insert</button>
        <button type="button" onClick={remove}>
          Remove top
        </button>
        <button type="button" onClick={change} disabled={!now[picked || 0]}>
          Change index {picked || 0}
        </button>
      </Operations>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Split>
        <div>
          <Stage ref={drawing}>
            <TreeDrawing
              trees={trees}
              index={steps.indexOf(step)}
              label={`${kind === 'min' ? 'Min' : 'Max'} heap as a tree, with the index of each value`}
              onPick={({ slot }) => setPicked(slot!)}
            />
            <Cells role="group" aria-label="The same heap as an array">
              {items.map(({ value }, index) => {
                const tone = toneAt(step, index) || 'idle';
                return (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Index ${index}, value ${value}`}
                    aria-pressed={index === picked}
                    style={{ background: tones[tone], color: ink(tone) }}
                    onClick={() => setPicked(index)}
                  >
                    <small>{index}</small>
                    {value}
                  </button>
                );
              })}
            </Cells>
            <PlayerControls player={player} />
          </Stage>
          <StepText player={player}>{step.text}</StepText>
          <Legend
            items={{
              special: 'Moving',
              active: 'Compared with it',
              changed: 'Just swapped',
              done: 'Came to rest',
            }}
          />
          <Rules
            items={[
              {
                text: `No child is ${kind === 'min' ? 'smaller' : 'bigger'} than its parent.`,
                holds: !outOfOrder(items, kind).length,
              },
            ]}
          />
          <p>
            Comparisons: {step.comparisons}. Swaps: {step.swaps}.
          </p>
          {!!removed.length && <Lists items={[{ label: 'Taken out so far', values: removed }]} />}
          <Relatives step={step} at={at} />
          <p>
            Press a number in the tree or the array to see its parent and children here, or to
            change it.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              attempt(() => heapify(parseValues(list)))();
            }}
          >
            <Controls>
              <label>
                Numbers in any order
                <input
                  value={list}
                  autoComplete="off"
                  onChange={(event) => setList(event.target.value)}
                />
              </label>
            </Controls>
            <Buttons>
              <button type="submit">Heapify</button>
              <button type="button" onClick={insertAll}>
                Insert one at a time
              </button>
              <button type="button" onClick={() => heapify(random())}>
                Random
              </button>
              <button type="button" onClick={() => heapify(worst[kind].values)}>
                {worst[kind].label}
              </button>
              <CopyLink name="values" value={values.join(',')} />
            </Buttons>
          </form>
        </div>
        <CodePanel code={code} line={step.line} />
      </Split>
    </>
  );
};

export default function HeapVisualizer() {
  const [kind, setKind] = useLinkedChoice(heapKinds, 'min');
  const [values, setValues] = React.useState(example);
  // Changes when values come from somewhere other than the heap on screen.
  const [version, setVersion] = React.useState(0);
  useSharedInput('values', (source) => {
    try {
      setValues(parseValues(source));
      setVersion(1);
    } catch {
      // A broken link opens the example.
    }
  });
  return (
    <ToolPanel aria-labelledby="heap-title">
      <ChoiceAnchors ids={heapKinds} />
      <h2 id="heap-title">Try a {kind} heap</h2>
      <Buttons role="group" aria-label="Kind of heap">
        {heapKinds.map((item) => (
          <button key={item} aria-pressed={item === kind} onClick={() => setKind(item)}>
            {item === 'min' ? 'Min heap' : 'Max heap'}
          </button>
        ))}
      </Buttons>
      <One key={`${kind} ${version}`} kind={kind} values={values} setValues={setValues} />
    </ToolPanel>
  );
}
