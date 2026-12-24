import * as React from 'react';
import styled from 'styled-components';
import {
  bothPrograms,
  checkCall,
  checkOwn,
  checkOwnTrace,
  RecursionRun,
  recursionRun,
  runExample,
  syntaxError,
  Trace,
} from 'utils/shared/recursionSteps';
import { runInWorker, WorkerFailure } from 'utils/client/runInWorker';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { CallTree } from './CallTree';
import { recursionExamples, RecursionExample } from './recursionExamples';
import {
  CodePanel,
  Legend,
  Lists,
  PlayerControls,
  StepText,
  tones,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';

const examples = Object.keys(recursionExamples);
const groups = Array.from(new Set(examples.map((id) => recursionExamples[id].group)));

const Choices = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 14px 24px;
  align-items: end;
  margin: 14px 0;
  > * {
    display: flex;
    gap: 8px;
    align-items: end;
    margin: 0;
  }
  label {
    flex: 1;
  }
  button {
    flex: none;
  }
  @media (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/** Code is typed as it is: no capitals, no red underlines. */
const plainText = { spellCheck: false, autoCapitalize: 'off', autoComplete: 'off' };

/** Tree, stack and code: side by side, or one under the other on a phone. */
const Stage = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
  gap: 0 24px;
  align-items: start;
  > :nth-child(1) {
    grid-row: 1 / 3;
  }
  > :nth-child(3) {
    grid-column: 1;
  }
  > :nth-child(4) {
    grid-area: 2 / 2 / 4 / 3;
  }
  @media (max-width: 900px) {
    display: block;
  }
`;

const Frames = styled.section<{ $room: number }>`
  margin-bottom: 20px;
  && h3 {
    margin: 0 0 8px;
    font-size: 15px;
  }
  ol {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-height: ${({ $room }) => $room}px;
    max-height: 330px;
    margin: 0;
    padding: 8px;
    overflow-y: auto;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-top-style: dashed;
    border-radius: 0 0 8px 8px;
    list-style: none;
  }
  && li {
    flex: none;
    padding: 5px 10px;
    border-radius: 5px;
    border-left: 4px solid;
    background: ${({ theme }) => theme.color.backgroundPrimary};
    font-size: 13px;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  li:first-child {
    margin-top: auto;
  }
  /* The frames go right under the heading here, instead of below an empty box. */
  @media (max-width: 900px) {
    ol {
      min-height: 0;
    }
  }
  b {
    display: block;
    font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
  }
`;

const FRAME_HEIGHT = 53;

const CallStack = ({ run, index }: { run: RecursionRun; index: number }) => {
  const { calls, steps, deepest } = run;
  const frames: { label: string; doing: string }[] = [];
  const { call: top } = steps[index];
  for (let at = top, above = -1; at >= 0; above = at, at = calls[at].parent) {
    const { label, to, value, result, children } = calls[at];
    const got = children.map((child) => calls[child]).filter((child) => child.to < index);
    const has = got.some((child) => child.value !== 'undefined')
      ? `Has ${got.map((child) => child.result).join(' and ')}. `
      : '';
    let doing = above >= 0 ? `${has}Waiting for ${calls[above].label}` : `${has}Running`;
    if (at === top && index >= to) doing = value === 'undefined' ? 'Finished' : `Returns ${result}`;
    frames.push({ label, doing });
  }
  return (
    <Frames aria-label="Call stack" $room={Math.min(deepest, 6) * FRAME_HEIGHT + 14}>
      <h3>Call stack: {frames.length || 'empty'}</h3>
      <ol>
        {frames.map(({ label, doing }, at) => (
          <li
            key={frames.length - at}
            style={{ borderColor: tones[at === 0 ? 'active' : 'special'] }}
          >
            <b>{label}</b>
            {doing}
          </li>
        ))}
      </ol>
    </Frames>
  );
};

const Board = styled.div<{ $size: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $size }) => $size}, 32px);
  width: max-content;
  margin: 0 0 14px;
  border: 1px solid ${({ theme }) => theme.color.border};
  span {
    height: 32px;
    font-size: 22px;
    line-height: 32px;
    text-align: center;
    color: ${tones.active};
    background: #23262d;
  }
  span[data-dark] {
    background: #3a3f4a;
  }
`;

/** The queens a call of the N-Queens example has placed: `cols[row]` is a column. */
const Queens = ({ args: [n, list] }: { args: string[] }) => {
  const size = Number(n);
  const cols: number[] = JSON.parse(list);
  return (
    <Board
      $size={size}
      role="img"
      aria-label={`Board with queens in columns ${cols.join(', ') || 'none yet'}`}
    >
      {Array.from({ length: size * size }, (_, at) => {
        const row = Math.floor(at / size);
        return (
          <span key={at} data-dark={(row + at) % 2 ? true : undefined}>
            {cols[row] === at % size ? '♛' : ''}
          </span>
        );
      })}
    </Board>
  );
};

/** Plays one run. `plain` is the same call without a memo, to compare with. */
const Player = ({
  run,
  plain,
  isMemo,
  example,
  code,
}: {
  run: RecursionRun;
  plain: RecursionRun;
  isMemo: boolean;
  example?: RecursionExample;
  code?: RecursionExample['code'];
}) => {
  const { calls, steps, repeated } = run;
  const player = usePlayer(steps, { speed: calls.length > 60 ? 2 : 1 });
  const step = steps[player.index];
  const lists: React.ComponentProps<typeof Lists>['items'] = [];
  if (example?.list) {
    const found = steps.slice(0, player.index + 1).flatMap(({ added }) => (added ? [added] : []));
    lists.push({ label: example.list.label, values: found, tone: 'done' });
  }
  if (isMemo) {
    // Our own code answers base cases before it looks at the memo, so it never stores them.
    const stored = calls.filter(
      ({ to, fromMemo }) => to <= player.index && !fromMemo && !steps[to].line?.startsWith('base'),
    );
    lists.push({
      label: 'Memo',
      values: stored.map(({ label, result }) => `${label} = ${result}`),
    });
  }
  return (
    <Stage>
      <div>
        <CallTree run={run} index={player.index} isMemo={isMemo} />
        <PlayerControls player={player} />
        <StepText player={player}>{step.text}</StepText>
      </div>
      <div>
        <CallStack run={run} index={player.index} />
        {example?.fn === 'place' && step.call >= 0 && <Queens args={calls[step.call].args} />}
      </div>
      <div>
        {lists.length > 0 && <Lists items={lists} />}
        <Legend
          items={{
            active: 'Running now',
            special: 'Waiting on the call stack',
            done: 'Returned',
            ...(repeated > 0 && {
              changed: isMemo ? 'Answered by the memo' : 'Same call as an earlier one',
            }),
            ...(example?.deadEnd && { changed: 'Led to no answer' }),
          }}
        />
        <p>
          {calls.length} {calls.length === 1 ? 'call' : 'calls'}, with at most {run.deepest} on the
          stack at once.
          {!isMemo && repeated > 0 && ` ${repeated} of them repeat an earlier call.`}
          {isMemo &&
            (plain.problem
              ? ' Without the memo there are too many to draw.'
              : ` Without the memo it takes ${plain.calls.length}.`)}
        </p>
      </div>
      <div>{code && <CodePanel key={code.python} code={code} line={step.line} />}</div>
    </Stage>
  );
};

interface ModeProps {
  id: string;
  /** The list of examples, which both modes show first. */
  chooser: React.ReactNode;
  isMemo: boolean;
  setIsMemo: (isMemo: boolean) => void;
}

const Example = ({ id, chooser, isMemo, setIsMemo }: ModeProps) => {
  const example = recursionExamples[id];
  const [call, setCall] = React.useState(checkCall(example.calls[0], example.fn));
  const [draft, setDraft] = React.useState(example.calls[0]);
  const [error, setError] = React.useState('');
  const memo = isMemo ? example.memo : undefined;
  const code = memo || example.code;
  const { run, plain } = React.useMemo(() => {
    const play = ({ javascript }: RecursionExample['code']) =>
      recursionRun(runExample(javascript, call, example.list?.variable), example);
    return { run: play(code), plain: play(example.code) };
  }, [call, code, example]);
  const problem = error || run.problem;
  const show = (text: string) => {
    setDraft(text);
    try {
      setCall(checkCall(text, example.fn));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  return (
    <>
      <Choices>
        {chooser}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            show(draft);
          }}
        >
          <label>
            Call to run
            <input
              {...plainText}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <button type="submit">Run</button>
        </form>
      </Choices>
      {problem && <ErrorText role="alert">{problem}</ErrorText>}
      <Buttons>
        {example.memo && (
          <button type="button" aria-pressed={isMemo} onClick={() => setIsMemo(!isMemo)}>
            {isMemo ? 'Memo is on' : 'Turn on the memo'}
          </button>
        )}
        {example.calls.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={checkCall(item, example.fn) === call}
            onClick={() => show(item)}
          >
            {/* The list in a binary search is too long for a button. */}
            {item.replace(/\[.{20,}\]/, '[…]')}
          </button>
        ))}
      </Buttons>
      <Player run={run} plain={plain} isMemo={Boolean(memo)} example={example} code={code} />
    </>
  );
};

/** Our JavaScript without the marks that tie a line to a step. */
const withoutMarks = (code: string) => code.replace(/\s*\/\/#@[\w-]+$/gm, '').trim();

interface Runs {
  plain: RecursionRun;
  memo: RecursionRun;
}

/** Runs a reader's function in a worker, so that it can't freeze the page. Gives the problem, if any. */
const runOwn = async (source: string, call: string, show: (runs: Runs) => void) => {
  const problem = checkOwn(source, call);
  if (problem) return problem;
  const unreadable = syntaxError(source);
  if (unreadable) {
    // Only a worker says on which line. The code starts on its second line, and a
    // missing bracket is noticed after the last one.
    const { line } = await runInWorker<WorkerFailure>(`\n${source}`).catch(
      (failure: WorkerFailure) => failure,
    );
    return line
      ? `Line ${Math.min(line - 1, source.split('\n').length)}: ${unreadable}`
      : unreadable;
  }
  try {
    const [plain, memo] = await runInWorker<Trace[]>(bothPrograms(source, call));
    const undrawable = checkOwnTrace(plain, call);
    if (!undrawable) show({ plain: recursionRun(plain), memo: recursionRun(memo) });
    return undrawable;
  } catch (failure) {
    return (failure as WorkerFailure).message;
  }
};

const Own = ({ id, chooser, isMemo, setIsMemo }: ModeProps) => {
  const example = recursionExamples[id];
  const [source, setSource] = React.useState(withoutMarks(example.code.javascript));
  const [call, setCall] = React.useState(example.calls[0]);
  const [error, setError] = React.useState('');
  const [isRunning, setIsRunning] = React.useState(false);
  const [runs, setRuns] = React.useState<Runs>(() => {
    const plain = recursionRun(runExample(source, call));
    return { plain, memo: recursionRun(runExample(source, call, undefined, true)) };
  });
  const run = async (event: React.FormEvent) => {
    event.preventDefault();
    const start = call.trim().replace(/;$/, '');
    setIsRunning(true);
    setError((await runOwn(source, start, setRuns)) || '');
    setIsRunning(false);
  };
  const { plain, memo } = runs;
  const shown = isMemo ? memo : plain;
  const problem = error || shown.problem;
  const isChanged = !plain.problem && !memo.problem && plain.answer !== memo.answer;
  return (
    <form onSubmit={run}>
      <Choices>{chooser}</Choices>
      <label>
        Your recursive function, in JavaScript
        <textarea
          {...plainText}
          rows={9}
          wrap="off"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />
      </label>
      <Choices>
        <div>
          <label>
            Call to run
            <input {...plainText} value={call} onChange={(event) => setCall(event.target.value)} />
          </label>
          <button type="submit" disabled={isRunning}>
            {isRunning ? 'Running' : 'Run'}
          </button>
        </div>
        <Buttons>
          <button type="button" aria-pressed={isMemo} onClick={() => setIsMemo(!isMemo)}>
            {isMemo ? 'Memo is on' : 'Turn on the memo'}
          </button>
        </Buttons>
      </Choices>
      {problem && <ErrorText role="alert">{problem}</ErrorText>}
      {isMemo && isChanged && (
        <p>
          With the memo the answer changes from {plain.answer} to {memo.answer}. This function
          depends on something besides its arguments, so a memo isn&apos;t safe here.
        </p>
      )}
      <Player run={shown} plain={plain} isMemo={isMemo} />
    </form>
  );
};

export default function RecursionStack() {
  // #memo opens Fibonacci with its memo on, and #custom opens the editor.
  const [choice, setChoice] = useLinkedChoice([...examples, 'memo', 'custom'], 'fibonacci');
  const [id, setId] = React.useState('fibonacci');
  const [isMemo, setIsMemo] = React.useState(false);
  React.useEffect(() => {
    if (choice === 'memo') setIsMemo(true);
    if (choice !== 'custom') setId(choice === 'memo' ? 'fibonacci' : choice);
  }, [choice]);
  const isOwn = choice === 'custom';
  const Mode = isOwn ? Own : Example;
  return (
    <ToolPanel aria-labelledby="recursion-title">
      <ChoiceAnchors ids={[...examples, 'memo', 'custom']} />
      <h2 id="recursion-title">{isOwn ? 'Your own function' : recursionExamples[id].name}</h2>
      <Mode
        key={isOwn ? choice : id}
        id={id}
        isMemo={isMemo}
        setIsMemo={setIsMemo}
        chooser={
          <div>
            <label>
              Function
              <select
                value={isOwn ? choice : id}
                onChange={(event) => setChoice(event.target.value)}
              >
                {groups.map((group) => (
                  <optgroup key={group} label={group}>
                    {examples
                      .filter((item) => recursionExamples[item].group === group)
                      .map((item) => (
                        <option key={item} value={item}>
                          {recursionExamples[item].name}
                        </option>
                      ))}
                  </optgroup>
                ))}
                <optgroup label="Yours">
                  <option value="custom">Your own function</option>
                </optgroup>
              </select>
            </label>
            {!isOwn && (
              <button type="button" onClick={() => setChoice('custom')}>
                Write your own
              </button>
            )}
          </div>
        }
      />
    </ToolPanel>
  );
}
