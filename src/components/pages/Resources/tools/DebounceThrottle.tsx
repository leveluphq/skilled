import * as React from 'react';
import styled from 'styled-components';
import {
  debounceTimeline,
  throttleTimeline,
  Timeline,
  TimingOptions,
} from 'utils/shared/debounceThrottle';
import { Buttons, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { CodePanel, Legend, tones, useLinkedChoice } from './Visualizer';
import { debounceCode, throttleCode } from './debounceThrottleCode';

/** Something a person did. `value` is what the function receives. */
interface Input {
  at: number;
  value: string;
  /** Where the pointer was on the pad, in percent. */
  x?: number;
  y?: number;
}
const inputKinds = ['type', 'move', 'press'] as const;
type InputKind = (typeof inputKinds)[number];

const kindNames: Record<InputKind, string> = { type: 'Type', move: 'Move', press: 'Press' };
const eventNames: Record<InputKind, [string, string]> = {
  type: ['key press', 'key presses'],
  move: ['move event', 'move events'],
  press: ['press', 'presses'],
};

const count = (total: number, [one, many]: [string, string]) =>
  `${total} ${total === 1 ? one : many}`;

/** Milliseconds from the left edge of the drawing to the right. */
const SPAN = 4000;
const MAX_EVENTS = 3000;

const point = (x: number, y: number) => ({ x, y, value: '' });
/** What the page shows before someone tries it. */
const samples: Record<InputKind, Input[]> = {
  type: [0, 130, 250, 410, 520, 640, 1500, 1620, 1790, 1900, 2030, 2140, 2290].map((at, i) => ({
    at,
    value: 'binary search'.slice(0, i + 1),
  })),
  move: Array.from({ length: 80 }, (_, i) => ({
    at: i * 25 + (i > 45 ? 700 : 0),
    ...point(Math.round(50 + 40 * Math.sin(i / 9)), Math.round(50 + 32 * Math.sin(i / 4.5))),
  })),
  press: [0, 170, 330, 520, 690, 1700, 1860, 2010].map((at, i) => ({
    at,
    value: `press ${i + 1}`,
  })),
};

const Pad = styled.div`
  position: relative;
  height: 150px;
  overflow: hidden;
  border: 1px dashed ${({ theme }) => theme.color.textSecondary};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.backgroundPrimary};
  cursor: crosshair;
  touch-action: none;
  user-select: none;
  > span {
    position: absolute;
    inset: auto 0 10px;
    text-align: center;
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
    pointer-events: none;
  }
  > i {
    position: absolute;
    width: 24px;
    height: 24px;
    margin: -12px;
    border-radius: 50%;
    color: #17191b;
    font: 700 12px/24px monospace;
    text-align: center;
    pointer-events: none;
  }
`;
const InputArea = styled.div`
  min-height: 96px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  && input {
    min-height: 56px;
    font-size: 18px;
  }
  > button {
    align-self: center;
    min-width: 200px;
    min-height: 72px;
    font-size: 18px;
    font-weight: 700;
    touch-action: manipulation;
  }
`;

const RowBox = styled.div`
  margin-top: 18px;
  > header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 20px;
    min-height: 32px;
    font-size: 14px;
  }
  header > span {
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 32px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  header strong {
    margin-right: 8px;
    font-size: 16px;
    color: ${({ theme }) => theme.color.textPrimary};
  }
  header > div {
    display: flex;
    gap: 16px;
  }
  header label {
    display: flex;
    align-items: center;
    min-height: 44px;
  }
`;
const Track = styled.div`
  position: relative;
  height: 44px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 6px;
  background: ${({ theme }) => theme.color.backgroundPrimary};
  && svg {
    position: absolute;
    inset: 0;
    height: 100%;
  }
  i {
    position: absolute;
    top: 50%;
    width: 16px;
    height: 16px;
    margin: -8px;
    border: 2px solid ${tones.done};
    border-radius: 50%;
    background: ${tones.done};
  }
  i[data-planned] {
    background: ${({ theme }) => theme.color.backgroundPrimary};
  }
`;
const Axis = styled.div`
  position: relative;
  height: 22px;
  margin-top: 4px;
  overflow: hidden;
  font-size: 12px;
  line-height: 22px;
  color: ${({ theme }) => theme.color.textSecondary};
  span {
    position: absolute;
    padding-left: 4px;
    border-left: 1px solid ${({ theme }) => theme.color.border};
  }
`;
const Settings = styled(Buttons)`
  align-items: center;
  label {
    flex: 1 1 240px;
  }
`;
const Codes = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 24px;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

type Edges = Pick<TimingOptions, 'leading' | 'trailing'>;

/** One line of the drawing: ticks for events, bars for running timers, dots for calls. */
const Row = ({
  name,
  note,
  inputs,
  timeline,
  now,
  from,
  children,
}: {
  name: string;
  note: string;
  inputs: Input[];
  timeline?: Timeline;
  now: number;
  from: number;
  children?: React.ReactNode;
}) => {
  const isVisible = (start: number, end = start) => end >= from && start <= from + SPAN;
  return (
    <RowBox>
      <header>
        <span>
          <strong>{name}</strong>
          {note}
        </span>
        {children}
      </header>
      <Track role="img" aria-label={`${name}: ${note}`}>
        <svg viewBox={`${from} 0 ${SPAN} 10`} preserveAspectRatio="none" aria-hidden="true">
          <path
            fill={tones.idle}
            d={(timeline?.waits || [])
              .filter(([start, end]) => isVisible(start, end))
              .map(([start, end]) => `M${start} 3H${end}V7H${start}Z`)
              .join('')}
          />
          <path
            stroke={tones.active}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            strokeOpacity={timeline ? 0.45 : 1}
            d={inputs
              .filter(({ at }) => isVisible(at))
              .map(({ at }) => (timeline ? `M${at} 3V7` : `M${at} 1V9`))
              .join('')}
          />
          <path
            stroke="#ffffff"
            strokeOpacity="0.5"
            vectorEffect="non-scaling-stroke"
            d={`M${now} 0V10`}
          />
        </svg>
        {timeline?.calls
          .filter(({ at }) => isVisible(at))
          .map(({ at }) => (
            <i
              key={at}
              data-planned={at > now || undefined}
              style={{ left: `${((at - from) / SPAN) * 100}%` }}
            />
          ))}
      </Track>
    </RowBox>
  );
};

const EdgeOptions = ({
  name,
  value,
  onChange,
}: {
  name: string;
  value: Edges;
  onChange: (value: Edges) => void;
}) => (
  <div role="group" aria-label={`${name} options`}>
    {(['leading', 'trailing'] as const).map((edge) => (
      <label key={edge}>
        <input
          type="checkbox"
          checked={value[edge]}
          onChange={(event) => onChange({ ...value, [edge]: event.target.checked })}
        />
        {edge}
      </label>
    ))}
  </div>
);

export default function DebounceThrottle() {
  const [kind, setKind] = useLinkedChoice(inputKinds, 'type');
  const [inputs, setInputs] = React.useState(samples.type);
  const [text, setText] = React.useState('');
  const [wait, setWait] = React.useState(400);
  const [debounce, setDebounce] = React.useState<Edges>({ leading: false, trailing: true });
  const [throttle, setThrottle] = React.useState<Edges>({ leading: true, trailing: true });
  /** The time on screen while the clock runs, or null when everything has settled. */
  const [clock, setClock] = React.useState<number | null>(null);
  const [isSample, setIsSample] = React.useState(true);
  /** What performance.now() was at 0 ms in the drawing. */
  const zero = React.useRef(0);

  const known = clock === null ? inputs : inputs.filter(({ at }) => at <= clock);
  const times = known.map(({ at }) => at);
  const debounced = debounceTimeline(times, { wait, ...debounce });
  const throttled = throttleTimeline(times, { wait, ...throttle });
  // The drawing keeps moving until the last timer is over.
  const end = Math.max(
    inputs.length ? inputs[inputs.length - 1].at : 0,
    ...debounced.waits.slice(-1).map(([, to]) => to),
    ...throttled.waits.slice(-1).map(([, to]) => to),
  );
  const now = clock === null ? end : clock;
  // A little room on the left, and room on the right for calls that are planned.
  const from = Math.max(-80, now + Math.min(wait, SPAN / 2) + 80 - SPAN);

  const isRunning = clock !== null;
  React.useEffect(() => {
    if (!isRunning) return undefined;
    const update = () => setClock(performance.now() - zero.current);
    // People who prefer less motion see the drawing move a few times a second.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const timer = setInterval(update, 250);
      return () => clearInterval(timer);
    }
    let frame = requestAnimationFrame(function next() {
      update();
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [isRunning]);
  React.useEffect(() => {
    if (clock !== null && clock > end) setClock(null);
  }, [clock, end]);

  const add = (input: Omit<Input, 'at'>) => {
    const isFresh = isSample || inputs.length >= MAX_EVENTS;
    // The pause since the last timer ended says nothing new, so it isn't drawn.
    if (isFresh) zero.current = performance.now();
    else if (!isRunning) zero.current = performance.now() - end - 300;
    const at = performance.now() - zero.current;
    setInputs([...(isFresh ? [] : inputs), { ...input, at }]);
    setIsSample(false);
    setClock(at);
  };
  const clear = () => {
    setInputs([]);
    setText('');
    setIsSample(false);
    setClock(null);
  };
  const replay = () => {
    zero.current = performance.now();
    setClock(0);
  };
  React.useEffect(() => {
    setInputs(samples[kind]);
    setText('');
    setIsSample(true);
    setClock(null);
  }, [kind]);

  const track = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number) => Math.max(0, Math.min(100, Math.round(value * 100)));
    add(
      point(
        percent((event.clientX - box.left) / box.width),
        percent((event.clientY - box.top) / box.height),
      ),
    );
  };

  const last = known[known.length - 1];
  const madeBy = ({ calls }: Timeline) => calls.filter(({ at }) => at <= now);
  const latestOf = (timeline: Timeline) => {
    const call = madeBy(timeline).pop();
    return call && known[call.event];
  };
  const noteFor = (timeline: Timeline, edges: Edges) => {
    if (!edges.leading && !edges.trailing) return 'never runs with both edges off';
    const value = latestOf(timeline)?.value;
    return `${count(madeBy(timeline).length, ['run', 'runs'])}${value ? `, last: "${value}"` : ''}`;
  };
  const markers: [string, Input | undefined, string][] = [
    ['D', latestOf(debounced), tones.special],
    ['T', latestOf(throttled), tones.done],
    ['', last, tones.active],
  ];

  let summary = 'A hollow dot is planned. The next event pushes the debounced one back.';
  if (!inputs.length) summary = 'Nothing has happened yet.';
  else if (!isRunning)
    summary = `${isSample ? 'In this example, ' : ''}${count(known.length, eventNames[kind])} led to ${count(
      debounced.calls.length,
      ['debounced call', 'debounced calls'],
    )} and ${count(throttled.calls.length, ['throttled call', 'throttled calls'])}.`;

  return (
    <ToolPanel aria-labelledby="timing-title">
      <ChoiceAnchors ids={inputKinds} />
      <h2 id="timing-title">Try it: type, move or press</h2>
      <Buttons role="group" aria-label="Kind of event">
        {inputKinds.map((item) => (
          <button key={item} aria-pressed={item === kind} onClick={() => setKind(item)}>
            {kindNames[item]}
          </button>
        ))}
      </Buttons>
      {kind === 'move' ? (
        <Pad onPointerMove={track} onPointerDown={track} data-testid="pad">
          {markers.map(
            ([label, input, color]) =>
              input && (
                <i
                  key={label}
                  style={{ left: `${input.x}%`, top: `${input.y}%`, background: color }}
                >
                  {label}
                </i>
              ),
          )}
          <span>Move here. T is throttled and D is debounced.</span>
        </Pad>
      ) : (
        <InputArea>
          {kind === 'type' ? (
            <label>
              Type a few words, stop for a moment, then type again
              <input
                value={text}
                autoComplete="off"
                placeholder="Search for something"
                onChange={(event) => {
                  setText(event.target.value);
                  add({ value: event.target.value });
                }}
              />
            </label>
          ) : (
            <button onClick={() => add({ value: `press ${(isSample ? 0 : inputs.length) + 1}` })}>
              Press me fast
            </button>
          )}
        </InputArea>
      )}
      <Row
        name="Every event"
        note={count(known.length, eventNames[kind])}
        inputs={known}
        now={now}
        from={from}
      />
      <Row
        name="Debounce"
        note={noteFor(debounced, debounce)}
        inputs={known}
        timeline={debounced}
        now={now}
        from={from}
      >
        <EdgeOptions name="Debounce" value={debounce} onChange={setDebounce} />
      </Row>
      <Row
        name="Throttle"
        note={noteFor(throttled, throttle)}
        inputs={known}
        timeline={throttled}
        now={now}
        from={from}
      >
        <EdgeOptions name="Throttle" value={throttle} onChange={setThrottle} />
      </Row>
      <Axis aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (Math.ceil(from / 500) + i) * 500)
          .filter((at) => at < from + SPAN - 200)
          .map((at) => (
            <span key={at} style={{ left: `${((at - from) / SPAN) * 100}%` }}>
              {at / 1000} s
            </span>
          ))}
      </Axis>
      <Legend items={{ active: 'Event', idle: 'Timer running', done: 'Your function runs' }} />
      <p aria-live="polite">{summary}</p>
      <Settings>
        <label>
          Wait: {wait} ms
          <input
            type="range"
            min={50}
            max={1500}
            step={50}
            value={wait}
            onChange={(event) => setWait(Number(event.target.value))}
          />
        </label>
        <button onClick={replay} disabled={!inputs.length || isRunning}>
          Replay
        </button>
        <button onClick={clear} disabled={!inputs.length}>
          Clear
        </button>
      </Settings>
      <Codes>
        <CodePanel code={{ javascript: debounceCode }} />
        <CodePanel code={{ javascript: throttleCode }} />
      </Codes>
    </ToolPanel>
  );
}
