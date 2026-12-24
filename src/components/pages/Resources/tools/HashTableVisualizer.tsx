import * as React from 'react';
import styled, { keyframes } from 'styled-components';
import {
  Bucket,
  emptyTable,
  HashFunction,
  hashKey,
  HashMethod,
  hashMethods,
  HashOperation,
  HashSettings,
  HashStep,
  hashTableRun,
} from 'utils/shared/hashTableSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { hashTableCode } from './hashTableCode';
import { LongCode } from './LongCode';
import { CopyLink, useSharedInput } from './SharedLink';
import { useRun } from './useRun';
import {
  ink,
  Legend,
  PlayerControls,
  Split,
  StepText,
  Tone,
  tones,
  useLinkedChoice,
} from './Visualizer';

const methodNames: Record<HashMethod, string> = {
  chaining: 'Chaining',
  'linear-probing': 'Linear probing',
  'quadratic-probing': 'Quadratic probing',
};
const sizes = [5, 7, 8, 10, 11, 13, 16];
const limits = [0.5, 0.75, 1, null];
const MAX_KEYS = 12;
const words =
  'cat dog fox owl bee ant hen pig cow elk bat emu jay yak ape koi java hash table map set list tree'.split(
    ' ',
  );

/** Each preset fills a new table, then plays the operations that show something. */
const presets: {
  label: string;
  make: (settings: HashSettings) => { keys: string[]; then: [HashOperation, string][] };
}[] = [
  {
    label: 'All in one bucket',
    make: ({ size }) => ({
      keys: [size, 2 * size, 3 * size].map(String),
      then: [['insert', String(4 * size)]],
    }),
  },
  {
    label: 'Anagrams',
    make: () => ({ keys: ['listen', 'silent', 'enlist'], then: [['insert', 'tinsel']] }),
  },
  {
    label: 'A cluster',
    make: ({ size }) => ({ keys: ['0', '1', '2'], then: [['insert', String(size)]] }),
  },
  {
    label: 'Delete, then search',
    make: ({ size }) => ({
      keys: ['3', size + 3, 2 * size + 3].map(String),
      then: [
        ['delete', String(size + 3)],
        ['search', String(2 * size + 3)],
      ],
    }),
  },
  {
    label: 'Make it grow',
    make: ({ size, limit }) => {
      const count = Math.floor(size * (limit ?? 1));
      return { keys: words.slice(0, count), then: [['insert', words[count]]] };
    },
  },
  {
    label: 'Random words',
    make: () => {
      const from = Math.floor(Math.random() * words.length);
      const keys = [0, 5, 10, 15, 20].map((by) => words[(from + by) % words.length]);
      return { keys: keys.slice(0, 4), then: [['insert', keys[4]]] };
    },
  },
];

export const parseKeys = (source: string): string[] => {
  const keys = source.split(/[\s,]+/).filter(Boolean);
  if (!keys.length) throw new Error('Enter a key first, such as cat or 42.');
  if (keys.length > MAX_KEYS) throw new Error(`Enter up to ${MAX_KEYS} keys at once.`);
  for (const key of keys)
    if (!/^(\d{1,4}|[A-Za-z]{1,10})$/.test(key))
      throw new Error(`"${key}" can't be a key here. Use 1 to 10 letters, or a number up to 9999.`);
  return keys.map((key) => (/^\d/.test(key) ? String(Number(key)) : key));
};

/** Puts the keys in a new table. With other settings, the same keys end up somewhere else. */
const fill = (settings: HashSettings, keys: string[]) =>
  hashTableRun(
    emptyTable(settings),
    keys.map((key) => ['insert', key]),
  ).after;

const appear = keyframes`
  from { opacity: 0; transform: translateY(-8px); }
`;
const Grid = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
  gap: 8px;
  margin: 8px 0 14px;
  padding: 0;
  list-style: none;
  > li {
    min-width: 0;
    min-height: 66px;
    padding: 3px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 7px;
    line-height: 1.5;
  }
  > li[data-current] {
    border-color: ${tones.special};
    box-shadow: 0 0 0 1px ${tones.special};
  }
  small {
    display: flex;
    justify-content: space-between;
    padding: 0 3px 2px;
    font-size: 12px;
  }
  small > span {
    color: ${tones.special};
  }
  b {
    display: block;
    border-radius: 5px;
    font-size: 13px;
    line-height: 32px;
    text-align: center;
    letter-spacing: -0.01em;
    transition: background 200ms ease;
    animation: ${appear} 300ms ease;
  }
  b[data-long] {
    font-size: 12px;
    letter-spacing: -0.03em;
  }
  i {
    display: block;
    height: 12px;
    text-align: center;
    font-size: 12px;
    font-style: normal;
    line-height: 11px;
  }
  em {
    display: block;
    border: 1px dashed #7d8593;
    border-radius: 5px;
    font-size: 12px;
    font-style: normal;
    line-height: 30px;
    text-align: center;
  }
  @media (prefers-reduced-motion: reduce) {
    b {
      transition: none;
      animation: none;
    }
  }
`;

const describeBuckets = (buckets: Bucket[]) =>
  buckets
    .map(
      ({ keys, isDeleted }, at) =>
        `bucket ${at} ${
          keys.length ? `holds ${keys.join(', ')}` : isDeleted ? 'had its key deleted' : 'is empty'
        }`,
    )
    .join(', ');

const Buckets = ({
  buckets,
  step,
  isProbing,
  label,
}: {
  buckets: Bucket[];
  step?: HashStep;
  isProbing: boolean;
  label: string;
}) => {
  const toneOf = (key: string): Tone =>
    (step && (['changed', 'active', 'done'] as const).find((tone) => step[tone].includes(key))) ||
    'idle';
  const tried = step ? step.tried : [];
  return (
    <div role="img" aria-label={`${label}: ${describeBuckets(buckets)}.`}>
      <Grid>
        {buckets.map(({ keys, isDeleted }, at) => {
          const turn = tried.indexOf(at);
          return (
            <li key={at} data-current={at === tried[tried.length - 1] ? true : undefined}>
              <small>
                {at}
                {isProbing && turn >= 0 && <span>try {turn + 1}</span>}
              </small>
              {keys.map((key, depth) => (
                <React.Fragment key={key}>
                  {depth > 0 && <i>↓</i>}
                  <b
                    data-long={key.length > 7 ? true : undefined}
                    style={{ background: tones[toneOf(key)], color: ink(toneOf(key)) }}
                  >
                    {key}
                  </b>
                </React.Fragment>
              ))}
              {isDeleted && <em>deleted</em>}
            </li>
          );
        })}
      </Grid>
    </div>
  );
};

const Work = styled.div`
  margin: 4px 0 14px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #15171b;
  ol {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 8px;
    padding: 0;
    list-style: none;
  }
  li {
    min-width: 40px;
    padding: 2px 6px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
    text-align: center;
    font-size: 12px;
    line-height: 1.6;
    font-variant-numeric: tabular-nums;
  }
  li b {
    display: block;
    font-size: 15px;
  }
  && p {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  strong {
    color: ${({ theme }) => theme.color.brand};
  }
`;

/** The two sums behind every operation: the key to a number, and the number to a bucket. */
const HashWork = ({ step, hash }: { step: HashStep; hash: HashFunction }) => {
  const { key, buckets } = step;
  const { total, parts } = hashKey(key, hash);
  const isKnown = step.line !== 'hash';
  return (
    <Work>
      {parts.length > 0 && (
        <ol aria-label={`The code of each letter of ${key}`}>
          {parts.map((part, at) => (
            <li key={at}>
              <b>{part.char}</b>
              {part.code}
              {hash === 'times31' && (
                <>
                  <br />
                  {part.total}
                </>
              )}
            </li>
          ))}
        </ol>
      )}
      <p>
        {parts.length === 0
          ? `${key} is a number, so its hash is ${total}`
          : hash === 'sum'
            ? `hash("${key}") = ${parts.map(({ code }) => code).join(' + ')} = ${total}`
            : `hash("${key}") = ${total}, multiplying by 31 before adding each letter`}
      </p>
      <p>
        {total} % {buckets.length} buckets ={' '}
        <strong>{isKnown ? total % buckets.length : '?'}</strong>
      </p>
    </Work>
  );
};

const Load = styled.div`
  margin: 14px 0;
  font-size: 14px;
  > div {
    position: relative;
    height: 10px;
    margin-top: 8px;
    border-radius: 5px;
    background: #3a3f49;
  }
  span {
    display: block;
    height: 100%;
    border-radius: 5px;
    transition: width 200ms ease;
  }
  i {
    position: absolute;
    top: -4px;
    width: 2px;
    height: 18px;
    background: #ffffff;
  }
`;
const LoadFactor = ({ step, limit }: { step: HashStep; limit: number | null }) => {
  const { count, buckets } = step;
  const load = count / buckets.length;
  const isOver = limit !== null && load > limit;
  return (
    <Load>
      Load factor: {count} {count === 1 ? 'key' : 'keys'} / {buckets.length} buckets ={' '}
      <b>{load.toFixed(2)}</b>
      {limit !== null && `, grows after ${limit}`}
      <div aria-hidden>
        <span
          style={{
            width: `${Math.min(100, load * 100)}%`,
            background: tones[isOver ? 'changed' : 'special'],
          }}
        />
        {limit !== null && limit < 1 && <i style={{ left: `${limit * 100}%` }} />}
      </div>
    </Load>
  );
};

const Fields = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  margin: 12px 0 6px;
  label {
    flex: 1 1 200px;
    max-width: 300px;
  }
`;

const Settings = styled(Controls)`
  margin-bottom: 0;
`;

const startSettings: HashSettings = { method: 'chaining', hash: 'sum', size: 8, limit: 0.75 };
const startKeys = ['skilled', 'dog', 'fox', 'bat'];

const makeRun = (settings: HashSettings, keys: string[], then: [HashOperation, string][]) =>
  hashTableRun(fill(settings, keys), then);

export default function HashTableVisualizer() {
  const [method, setMethod] = useLinkedChoice(hashMethods, 'chaining');
  const [settings, setSettings] = React.useState(startSettings);
  const [source, setSource] = React.useState('covered');
  const [error, setError] = React.useState('');
  const { player, run, step, now, start, preview } = useRun(() =>
    makeRun(startSettings, startKeys, [['insert', 'covered']]),
  );
  const attempt = (operate: () => void) => {
    try {
      operate();
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const operate = (operation: HashOperation) =>
    attempt(() => {
      const keys = parseKeys(source);
      start(
        hashTableRun(
          now,
          keys.map((key) => [operation, key]),
        ),
      );
    });
  /** Builds a table from the keys, and leaves the last one to be watched. */
  const show = (next: HashSettings, keys: string[]) => {
    const last = keys[keys.length - 1] || 'covered';
    preview(makeRun(next, keys.slice(0, -1), [['insert', last]]));
  };
  const change = (part: Partial<HashSettings>) => {
    const next = { ...settings, ...part };
    setSettings(next);
    setError('');
    try {
      show(next, run.after.keys);
    } catch {
      show(next, [...startKeys, 'covered']);
      setError('Those keys need a bigger table than the drawing holds, so here is the example.');
    }
  };
  React.useEffect(() => {
    if (method !== settings.method) change({ method });
  }, [method]);
  useSharedInput('keys', (value) => attempt(() => show(settings, parseKeys(value))));

  const used = run.before.settings;
  const pieces = step.old ? (['grow'] as const) : (['hash', step.operation] as const);
  const code = Object.fromEntries(
    (['python', 'java', 'cpp', 'javascript'] as const).map((language) => [
      language,
      pieces
        .map((piece) => hashTableCode(used.method, used.hash, piece)[language].trim())
        .join('\n\n'),
    ]),
  );
  const buckets = { step, isProbing: used.method !== 'chaining' };
  return (
    <ToolPanel aria-labelledby="hash-table-title">
      <ChoiceAnchors ids={hashMethods} />
      <h2 id="hash-table-title">
        Hash table with {used.method === 'chaining' && 'separate '}
        {methodNames[used.method].toLowerCase()}
      </h2>
      <Buttons role="group" aria-label="What to do with collisions">
        {hashMethods.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === method}
            onClick={() => setMethod(item)}
          >
            {methodNames[item]}
          </button>
        ))}
      </Buttons>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          operate('insert');
        }}
      >
        <Fields>
          <label>
            Key, or a few keys
            <input
              value={source}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(event) => setSource(event.target.value)}
            />
          </label>
          <button type="submit">Insert</button>
          <button type="button" onClick={() => operate('search')}>
            Search
          </button>
          <button type="button" onClick={() => operate('delete')}>
            Delete
          </button>
        </Fields>
      </form>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Split>
        <div>
          <HashWork step={step} hash={used.hash} />
          {step.old && (
            <>
              <p>Old table, with the keys that still have to move:</p>
              <Buckets {...buckets} buckets={step.old} step={undefined} label="Old table" />
              <p>New table:</p>
            </>
          )}
          <Buckets {...buckets} buckets={step.buckets} label="Hash table" />
          <PlayerControls player={player} />
          <StepText player={player}>{step.text}</StepText>
          <LoadFactor step={step} limit={used.limit} />
          <Legend
            items={{
              special: 'Bucket being looked at',
              active: 'Not the key',
              changed: 'Just written',
              done: 'Found or placed',
            }}
          />
        </div>
        <LongCode code={code} line={step.line} />
      </Split>
      <Buttons role="group" aria-label="Examples">
        {presets.map(({ label, make }) => (
          <button
            key={label}
            type="button"
            onClick={() =>
              attempt(() => {
                const { keys, then } = make(settings);
                start(makeRun(settings, keys, then));
                setSource(then[then.length - 1][1]);
              })
            }
          >
            {label}
          </button>
        ))}
        <button type="button" onClick={() => attempt(() => show(settings, []))}>
          Empty table
        </button>
        <CopyLink name="keys" value={now.keys.join(',')} />
      </Buttons>
      <Settings>
        <label>
          Hash function for words
          <select
            value={settings.hash}
            onChange={(event) => change({ hash: event.target.value as HashFunction })}
          >
            <option value="sum">Add up the letter codes</option>
            <option value="times31">Multiply by 31, then add</option>
          </select>
        </label>
        <label>
          Buckets to start with
          <select
            value={settings.size}
            onChange={(event) => change({ size: Number(event.target.value) })}
          >
            {sizes.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <label>
          Double the table
          <select
            value={String(settings.limit)}
            onChange={(event) =>
              change({ limit: event.target.value === 'null' ? null : Number(event.target.value) })
            }
          >
            {limits.map((limit) => (
              <option key={String(limit)} value={String(limit)}>
                {limit === null
                  ? 'only when a key has no room'
                  : `when the load factor passes ${limit}`}
              </option>
            ))}
          </select>
        </label>
      </Settings>
    </ToolPanel>
  );
}
