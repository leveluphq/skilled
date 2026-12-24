import * as React from 'react';
import styled from 'styled-components';
import { Cell, DpProblem, dpProblems, DpRun, DpStep } from 'utils/shared/dynamicProgrammingSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { dynamicProgrammingCode } from './dynamicProgrammingCode';
import {
  CodePanel,
  ink,
  Legend,
  Lists,
  Player,
  PlayerControls,
  Split,
  StepText,
  Tone,
  tones,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';

const CELL = { width: 40, height: 38 };
const HEAD = 26;
/** Room under a table with one row for its arrows, which run below the cells. */
const BELOW = 52;

const Frame = styled.div`
  max-height: 480px;
  overflow: auto;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  background: #15171b;
  > div {
    position: relative;
    margin: 12px auto;
  }
  && table {
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 14px;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }
  && th,
  && td {
    padding: 0;
    border: 0;
    text-align: center;
    vertical-align: middle;
  }
  && th {
    font-size: 13px;
    font-weight: 400;
    white-space: pre;
    background: #15171b;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  th:first-child {
    position: sticky;
    left: 0;
    z-index: 2;
  }
  td > div {
    height: ${CELL.height - 4}px;
    margin: 2px;
    border: 2px solid transparent;
    border-radius: 5px;
    line-height: ${CELL.height - 8}px;
    font-weight: 700;
  }
  td > div[data-empty] {
    border: 1px dashed #565d6b;
  }
  td > div[data-here] {
    border-color: #fff;
  }
  td > div:not([data-empty]) {
    cursor: pointer;
  }
  && svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  @media (max-width: 600px) {
    max-height: 380px;
  }
`;

const Lines = styled.div`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0 8px;
  margin: 0 0 14px;
  font:
    14px/22px Consolas,
    Monaco,
    'Andale Mono',
    'Ubuntu Mono',
    monospace;
  b {
    color: ${tones.changed};
  }
`;

/** These tables are small and their code is long. */
const Halves = styled(Split)`
  @media (min-width: 901px) {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  }
`;

const isSame = (a?: Cell, b?: Cell) => Boolean(a && b && a[0] === b[0] && a[1] === b[1]);
const has = (cells: Cell[], cell: Cell) => cells.some((one) => isSame(one, cell));

const toneOf = (step: DpStep, cell: Cell): Tone | undefined => {
  if (isSame(step.at, cell) && step.formula) return 'changed';
  if (has(step.picked, cell)) return 'done';
  if (has(step.walk, cell) || isSame(step.at, cell) || isSame(step.chosen, cell)) return 'special';
  if (has(step.reads, cell)) return 'active';
  return step.table[cell[0]][cell[1]] === null ? undefined : 'idle';
};

const Table = ({ run, player }: { run: DpRun; player: Player }) => {
  const { heads, rows, steps } = run;
  const step = steps[player.index];
  const { table, at, reads, chosen } = step;
  const hasOneRow = rows.length === 1;
  const names = [...rows.flatMap((row) => row.split('\n')), ...heads.map(({ name }) => name)];
  const side = Math.max(...names.map(({ length }) => length)) * 8 + 14;
  const top = heads.length * HEAD;
  const width = side + table[0].length * CELL.width + 8;
  const height = top + rows.length * CELL.height;
  const middle = ([r, c]: Cell) => [side + (c + 0.5) * CELL.width, top + (r + 0.5) * CELL.height];

  // Keep the current cell in view, beside the row labels.
  const frame = React.useRef<HTMLDivElement>(null);
  const [row, column] = at || [0, 0];
  React.useEffect(() => {
    const view = frame.current!;
    const [x, y] = middle([row, column]);
    const isInView =
      x - CELL.width >= view.scrollLeft + side &&
      x + CELL.width <= view.scrollLeft + view.clientWidth &&
      y - CELL.height >= view.scrollTop &&
      y + CELL.height <= view.scrollTop + view.clientHeight;
    if (!isInView)
      view.scrollTo?.({ left: x - view.clientWidth / 2, top: y - view.clientHeight / 2 });
  }, [row, column, run]);

  /** Goes to the step that filled in a cell. */
  const explain = (r: number, c: number) =>
    player.seek(steps.findIndex((one) => one.table[r][c] !== null));

  const arrow = (from: Cell) => {
    const [x1, y1] = middle(from);
    const [x2, y2] = middle(at!);
    if (hasOneRow) {
      const y = y1 + CELL.height / 2;
      const dip = y + 14 + 8 * Math.min(6, Math.abs(at![1] - from[1]));
      return `M${x1} ${y} C${x1} ${dip} ${x2} ${dip} ${x2} ${y + 3}`;
    }
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length];
    return `M${x1 + dx * 11} ${y1 + dy * 11} L${x2 - dx * 15} ${y2 - dy * 15}`;
  };
  const filled = table.flat().filter((value) => value !== null).length;
  return (
    // A scrolling box needs focus, so that arrow keys can move it.
    <Frame
      ref={frame}
      tabIndex={0}
      role="region"
      aria-label={`Table with ${filled} of ${table.flat().length} cells filled in`}
    >
      <div style={{ width, height: height + (hasOneRow ? BELOW : 0) }}>
        <table style={{ width: width - 8 }}>
          <thead>
            {heads.map(({ name, labels }) => (
              <tr key={name}>
                <th style={{ width: side, height: HEAD }}>{name}</th>
                {labels.map((label, c) => (
                  <th key={c} scope="col">
                    {label}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((name, r) => (
              <tr key={r}>
                <th scope="row">{name}</th>
                {table[r].map((value, c) => {
                  const tone = toneOf(step, [r, c]);
                  return (
                    <td key={c} style={{ height: CELL.height }}>
                      {/* The step controls reach every cell too, so this is only a shortcut. */}
                      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
                      <div
                        data-empty={tone ? undefined : true}
                        data-here={isSame(at, [r, c]) || undefined}
                        style={tone && { background: tones[tone], color: ink(tone) }}
                        onClick={tone && (() => explain(r, c))}
                      >
                        {value === null ? '' : value === Infinity ? '∞' : value}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <svg aria-hidden="true">
          <defs>
            {(['active', 'special'] as const).map((tone) => (
              <marker
                key={tone}
                id={`dp-${tone}`}
                viewBox="0 0 8 8"
                refX={5}
                refY={4}
                markerWidth={5}
                markerHeight={5}
                orient="auto"
              >
                <path d="M0 0 L8 4 L0 8 Z" fill={tones[tone]} />
              </marker>
            ))}
          </defs>
          {at &&
            step.formula &&
            reads.map((from) => {
              const tone = isSame(from, chosen) ? 'special' : 'active';
              return (
                <path
                  key={from.join()}
                  d={arrow(from)}
                  stroke={tones[tone]}
                  strokeWidth={tone === 'special' ? 3 : 2}
                  markerEnd={`url(#dp-${tone})`}
                />
              );
            })}
        </svg>
      </div>
    </Frame>
  );
};

/** `best[2][4] = max(1, 4 + 1) = 5`, with each part on its own line. */
const Formula = ({ parts: [name, ...parts] }: { parts: string[] }) => (
  <Lines>
    {parts.map((part, at) => (
      <React.Fragment key={at}>
        <span>{at === 0 && name}</span>
        <span>= {at === parts.length - 1 ? <b>{part}</b> : part}</span>
      </React.Fragment>
    ))}
  </Lines>
);

const Problem = ({ problem, code }: { problem: DpProblem; code: Record<string, string> }) => {
  const [values, setValues] = React.useState(problem.examples[0]);
  const [run, setRun] = React.useState(() => problem.run(values));
  const [error, setError] = React.useState('');
  const player = usePlayer(run.steps, { speed: run.steps.length > 60 ? 2 : 1 });
  const step = run.steps[player.index];
  const show = (next: string[]) => {
    setValues(next);
    try {
      setRun(problem.run(next));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const isWalking = step.walk.length > 0;
  const chooses = run.steps.some(({ chosen }) => chosen);
  return (
    <>
      <p>
        {problem.question} {problem.cell}
      </p>
      <Halves>
        <div>
          <Table run={run} player={player} />
          <PlayerControls player={player} />
          <StepText player={player}>{step.text}</StepText>
          {step.formula && <Formula parts={step.formula.filter(Boolean)} />}
          {step.solution.length > 0 && (
            <Lists items={[{ label: run.solutionName, values: step.solution, tone: 'done' }]} />
          )}
          <Legend
            items={{
              ...(!isWalking && { changed: 'Just filled in' }),
              active: 'Looked at',
              ...(chooses && { special: isWalking ? 'On the way back' : 'The one it uses' }),
              done: chooses ? 'In the solution' : 'The answer',
            }}
          />
          <p>Pick any filled cell to see where its number came from.</p>
        </div>
        <CodePanel code={code} line={step.line} />
      </Halves>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          show(values);
        }}
      >
        <Controls>
          {problem.fields.map((field, at) => (
            <label key={field}>
              {field}
              <input
                value={values[at]}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                onChange={(event) =>
                  setValues(values.map((value, k) => (k === at ? event.target.value : value)))
                }
              />
            </label>
          ))}
        </Controls>
        <Buttons>
          <button type="submit">Use my input</button>
          <button type="button" onClick={() => show(problem.random())}>
            Random
          </button>
          {problem.examples.map((example) => (
            <button key={example.join()} type="button" onClick={() => show(example)}>
              {example.join(' / ')}
            </button>
          ))}
        </Buttons>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </form>
    </>
  );
};

const ids = Object.keys(dpProblems);

export default function DynamicProgramming() {
  const [id, setId] = useLinkedChoice(ids, 'knapsack');
  return (
    <ToolPanel aria-labelledby="dp-title">
      <ChoiceAnchors ids={ids} />
      <h2 id="dp-title">{dpProblems[id].name}</h2>
      <Buttons role="group" aria-label="Problem">
        {ids.map((item) => (
          <button key={item} aria-pressed={item === id} onClick={() => setId(item)}>
            {dpProblems[item].short}
          </button>
        ))}
      </Buttons>
      <Problem key={id} problem={dpProblems[id]} code={dynamicProgrammingCode[id]} />
    </ToolPanel>
  );
}
