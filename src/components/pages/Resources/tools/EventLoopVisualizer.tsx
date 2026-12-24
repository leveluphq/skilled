import * as React from 'react';
import styled from 'styled-components';
import {
  eventLoopSteps,
  LoopItem,
  LoopStep,
  startStep,
} from 'utils/shared/eventLoop/eventLoopSteps';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import { ink, Legend, StepText, tones, useLinkedChoice, usePlayer } from './Visualizer';
import ChoiceAnchors from './ChoiceAnchors';
import CompactControls from './CompactControls';
import { snippets } from './eventLoopSnippets';

const byId = Object.fromEntries(snippets.map((snippet) => [snippet.id, snippet]));
const ids = snippets.map(({ id }) => id);
const groups = Array.from(new Set(snippets.map(({ group }) => group)));
const notRun = [startStep];
const MAX_CODE = 4000;
const OWN_CODE = '#code=';

const Columns = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 0 28px;
  align-items: start;
  margin-top: 18px;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  /* Room for the longest text, so that nothing below it jumps. */
  p[aria-live] {
    min-height: 88px;
    margin-bottom: 0;
  }
`;

const CodeBox = styled.div`
  max-height: 460px;
  overflow: auto;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  background: #15171b;
  &:focus-within {
    border-color: ${({ theme }) => theme.color.brand};
  }
  > div {
    position: relative;
    min-width: max-content;
  }
  pre,
  && textarea {
    margin: 0;
    padding: 12px 16px 14px 46px;
    border: 0;
    font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace !important;
    font-size: 13px;
    line-height: 22px;
    white-space: pre;
    tab-size: 2;
  }
  /* The text area sits on top of these lines, which only draw the numbers and the marker. */
  pre {
    color: transparent;
    counter-reset: line;
  }
  code {
    display: block;
    margin: 0 -16px 0 -46px;
    padding: 0 16px 0 43px;
    border-left: 3px solid transparent;
    font: inherit;
  }
  code::before {
    display: inline-block;
    width: 28px;
    margin-left: -40px;
    margin-right: 12px;
    color: #8b93a1;
    text-align: right;
    counter-increment: line;
    content: counter(line);
  }
  code[data-current] {
    border-left-color: ${({ theme }) => theme.color.brand};
    background: rgba(238, 214, 57, 0.18);
  }
  && textarea {
    position: absolute;
    inset: 0;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    resize: none;
    border-radius: 0;
    background: none;
    outline: none;
  }
  @media (max-width: 900px) {
    max-height: 202px;
  }
  /* A phone zooms in on a text field with smaller text. */
  @media (pointer: coarse) {
    &:focus-within pre,
    &&:focus-within textarea {
      font-size: 16px;
    }
  }
`;

const Phases = styled.ol`
  display: flex;
  gap: 6px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
  && li {
    flex: 1;
    padding: 7px 6px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 6px;
    font-size: 12px;
    line-height: 1.4;
    text-align: center;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  && li[aria-current] {
    border-color: ${({ theme }) => theme.color.brand};
    color: ${({ theme }) => theme.color.brand};
    font-weight: 700;
  }
  @media (max-width: 900px) {
    margin: 10px 0;
  }
`;

const Boxes = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
`;
const Box = styled.section`
  display: flex;
  flex-direction: column;
  padding: 10px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.backgroundPrimary};
  && h3 {
    display: flex;
    justify-content: space-between;
    margin: 0 0 8px;
    font-size: 13px;
    line-height: 1.4;
  }
  h3 small {
    font-size: 12px;
    font-weight: 400;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  ul {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 5px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  && li {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    height: 28px;
    padding: 0 8px;
    border-radius: 5px;
    font:
      12px/28px Consolas,
      Monaco,
      monospace;
    white-space: nowrap;
  }
  li span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  li span + span {
    flex: none;
  }
  @media (max-width: 600px) {
    padding: 8px;
    && li {
      padding: 0 6px;
    }
  }
`;
const Console = styled(Box)`
  grid-column: 1 / -1;
  background: #15171b;
  && li {
    display: block;
    height: auto;
    padding: 0;
    font-size: 13px;
    line-height: 22px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  && li[data-error] {
    color: #ff9e9e;
  }
`;
const Row = styled(Buttons)`
  align-items: flex-end;
  margin: 0;
  label {
    flex: 1 1 180px;
    max-width: 420px;
  }
`;
const Run = styled(Buttons)`
  && button {
    min-width: 150px;
    border-color: ${({ theme }) => theme.color.brand};
    background: ${({ theme }) => theme.color.brand};
    color: #17191b;
    font-weight: 700;
  }
`;

const MOST_ROWS = 5;
type List = 'stack' | 'waiting' | 'tasks' | 'microtasks';

/** One of the places where a callback can be. It keeps its height for the whole run. */
const Place = ({
  title,
  note,
  name,
  steps,
  index,
}: {
  title: string;
  note?: string;
  name: List;
  steps: LoopStep[];
  index: number;
}) => {
  const items = steps[index][name];
  const before = new Set((steps[index - 1] || startStep)[name].map(({ id }) => id));
  const rows = Math.min(MOST_ROWS, Math.max(1, ...steps.map((step) => step[name].length)));
  // The newest call is on top of the stack. A queue starts with its oldest item.
  const inOrder = name === 'stack' ? [...items].reverse() : items;
  const shown = inOrder.slice(0, items.length > MOST_ROWS ? MOST_ROWS - 1 : MOST_ROWS);
  const colorOf = (item: LoopItem, at: number) => {
    if (name === 'stack' && at === 0) return 'active';
    return before.has(item.id) || name === 'stack' ? 'idle' : 'changed';
  };
  return (
    <Box>
      <h3>
        {title}
        {note && <small>{note}</small>}
      </h3>
      <ul
        style={{
          minHeight: rows * 33 - 5,
          justifyContent: name === 'stack' ? 'flex-end' : undefined,
        }}
      >
        {shown.map((item, at) => {
          const tone = colorOf(item, at);
          return (
            <li
              key={item.id}
              title={item.label}
              style={{ background: tones[tone], color: ink(tone) }}
            >
              <span>{item.label}</span>
              {item.until && <span>{item.until}</span>}
            </li>
          );
        })}
        {items.length > shown.length && <li>and {items.length - shown.length} more</li>}
        {!items.length && <li>Empty</li>}
      </ul>
    </Box>
  );
};

const phases: [LoopStep['phase'], string][] = [
  ['task', 'Run one task'],
  ['microtasks', 'Run every microtask'],
  ['draw', 'Draw if needed'],
];

const Drawing = ({ steps, index }: { steps: LoopStep[]; index: number }) => {
  const step = steps[index];
  const last = steps[steps.length - 1];
  return (
    <div>
      <Phases aria-label="What the event loop is doing">
        {phases.map(([phase, label], i) => (
          <li key={phase} aria-current={phase === step.phase && index > 0 ? 'step' : undefined}>
            {i + 1}. {label}
          </li>
        ))}
      </Phases>
      <Boxes>
        <Place title="Call stack" name="stack" steps={steps} index={index} />
        <Place
          title="Waiting"
          note={last.time > 0 ? `now: ${step.time} ms` : ''}
          name="waiting"
          steps={steps}
          index={index}
        />
        <Place title="Microtask queue" name="microtasks" steps={steps} index={index} />
        <Place title="Task queue" name="tasks" steps={steps} index={index} />
        <Console>
          <h3>Console</h3>
          <ul style={{ minHeight: Math.min(12, Math.max(1, last.output.length)) * 27 - 5 }}>
            {step.output.map(({ text, isError }, at) => (
              <li key={at} data-error={isError || undefined}>
                {text || ' '}
              </li>
            ))}
          </ul>
        </Console>
      </Boxes>
      <Legend items={{ active: 'Running now', changed: 'Just added', idle: 'Waiting its turn' }} />
    </div>
  );
};

/** The code, with a marker on the line that runs. People can type in it. */
const CodeEditor = ({
  value,
  line,
  onChange,
}: {
  value: string;
  line?: number;
  onChange: (value: string) => void;
}) => {
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!line || !box.current) return;
    // Keep the line in view without moving the page.
    const top = (line - 1) * 22;
    const { scrollTop, clientHeight } = box.current;
    if (top < scrollTop || top + 60 > scrollTop + clientHeight)
      box.current.scrollTop = top - clientHeight / 2;
  }, [line]);
  return (
    <CodeBox ref={box}>
      <div>
        <pre aria-hidden="true">
          {value.split('\n').map((text, at) => (
            <code key={at} data-current={at + 1 === line || undefined}>
              {text || ' '}
            </code>
          ))}
        </pre>
        <textarea
          aria-label="JavaScript code"
          value={value}
          maxLength={MAX_CODE}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </CodeBox>
  );
};

export default function EventLoopVisualizer() {
  const [id, setId] = useLinkedChoice(ids, ids[0]);
  const [code, setCode] = React.useState(snippets[0].code);
  // Null until the code on screen has run.
  const [steps, setSteps] = React.useState<LoopStep[] | null>(null);
  const [error, setError] = React.useState('');
  const [isCopied, setIsCopied] = React.useState(false);
  const player = usePlayer(steps || notRun, { playNew: true });
  const shown = steps || notRun;
  const step = shown[player.index];

  const open = (next: string) => {
    setCode(next);
    setSteps(null);
    setError('');
    setIsCopied(false);
  };
  React.useEffect(() => open(byId[id].code), [id]);
  React.useEffect(() => {
    const { hash } = window.location;
    if (!hash.startsWith(OWN_CODE)) return;
    try {
      open(decodeURIComponent(hash.slice(OWN_CODE.length)).slice(0, MAX_CODE));
    } catch {
      setError('That link was cut off, so its code is missing. Here is an example instead.');
    }
  }, []);

  const run = async () => {
    try {
      // The parser is a separate download, only for people who run something.
      const { parse } = await import('acorn');
      setSteps(eventLoopSteps(code, parse));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const isOwnCode = code !== byId[id].code;
  const copyLink = async () => {
    const hash = isOwnCode ? OWN_CODE + encodeURIComponent(code) : `#${id}`;
    window.history.replaceState(window.history.state, '', hash);
    await navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
  };

  return (
    <ToolPanel aria-labelledby="event-loop-title">
      <ChoiceAnchors ids={ids} />
      <h2 id="event-loop-title">What does it print?</h2>
      <Row>
        <label>
          Example
          <select
            value={isOwnCode ? '' : id}
            onChange={(event) => {
              setId(event.target.value);
              open(byId[event.target.value].code);
            }}
          >
            <option value="" hidden>
              Your own code
            </option>
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {snippets
                  .filter((snippet) => snippet.group === group)
                  .map(({ id: value, title }) => (
                    <option key={value} value={value}>
                      {title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <button type="button" onClick={copyLink}>
          {isCopied ? 'Link copied' : 'Copy link'}
        </button>
      </Row>
      <Columns>
        <div>
          <CodeEditor value={code} line={step.line} onChange={open} />
          {steps ? (
            <CompactControls player={player} />
          ) : (
            <Run>
              <button type="button" onClick={run}>
                Run this code
              </button>
            </Run>
          )}
          {error ? (
            <ErrorText role="alert">{error}</ErrorText>
          ) : (
            <StepText player={player}>
              {steps
                ? step.text
                : 'Guess what it prints, and in which order. Then run it. You can change the code first, or replace it with your own.'}
            </StepText>
          )}
        </div>
        <Drawing steps={shown} index={player.index} />
      </Columns>
    </ToolPanel>
  );
}
