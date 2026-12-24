import * as React from 'react';
import styled from 'styled-components';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { readLanguage, LANGUAGE_KEY } from 'utils/client/programmingLanguagePreference';

/** Each color means the same kind of thing in every visualizer. Put `ink` text on it. */
export const tones = {
  idle: '#5b6270',
  active: '#eed639',
  changed: '#ff7a6e',
  done: '#45b97c',
  special: '#54b4ff',
};
export type Tone = keyof typeof tones;
export const ink = (tone: Tone) => (tone === 'idle' ? '#ffffff' : '#17191b');

export const speeds = [
  { label: 'Slow', delay: 1600 },
  { label: 'Normal', delay: 800 },
  { label: 'Fast', delay: 250 },
  { label: 'Very fast', delay: 40 },
];

export interface Player {
  /** The step on screen, from 0. */
  index: number;
  count: number;
  isPlaying: boolean;
  speed: number;
  seek: (index: number) => void;
  toggle: () => void;
  setSpeed: (speed: number) => void;
}

/**
 * Plays an algorithm's steps. Give it a new array of steps (from React.useMemo)
 * and it starts over; with `playNew` it also plays them right away, for tools
 * where pressing a button runs an operation.
 */
export const usePlayer = (
  steps: unknown[],
  { speed: initialSpeed = 1, playNew = false }: { speed?: number; playNew?: boolean } = {},
): Player => {
  const count = steps.length;
  const [saved, setIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(initialSpeed);
  const [shown, setShown] = React.useState(steps);
  // An old position is never drawn with new steps, which may be fewer.
  const index = shown === steps ? saved : 0;
  if (shown !== steps) {
    setShown(steps);
    setIndex(0);
    setIsPlaying(playNew);
  }

  React.useEffect(() => {
    if (!isPlaying) return undefined;
    if (index >= count - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setIndex(index + 1), speeds[speed].delay);
    return () => clearTimeout(timer);
  }, [isPlaying, index, count, speed]);

  return {
    index,
    count,
    isPlaying,
    speed,
    setSpeed,
    seek: (next) => {
      setIsPlaying(false);
      setIndex(Math.max(0, Math.min(count - 1, next)));
    },
    toggle: () => {
      if (!isPlaying && index >= count - 1) setIndex(0);
      setIsPlaying(!isPlaying);
    },
  };
};

/**
 * A choice that has its own address, so a lesson can link to
 * /tools/sorting-visualizer#quick and open the right one.
 */
export const useLinkedChoice = <T extends string>(options: readonly T[], initial: T) => {
  const [choice, setChoice] = React.useState<T>(initial);
  React.useEffect(() => {
    const read = () => {
      const wanted = window.location.hash.slice(1) as T;
      if (options.includes(wanted)) setChoice(wanted);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const choose = (next: T) => {
    setChoice(next);
    window.history.replaceState(window.history.state, '', `#${next}`);
  };
  return [choice, choose] as const;
};

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 18px 0 8px;
  && button {
    min-width: 44px;
    min-height: 44px;
    padding: 8px 12px;
  }
  && button[data-play] {
    min-width: 104px;
    border-color: ${({ theme }) => theme.color.brand};
    background: ${({ theme }) => theme.color.brand};
    color: #17191b;
    font-weight: 700;
  }
  && input[type='range'] {
    flex: 1 1 160px;
    min-width: 120px;
    height: 44px;
    margin: 0 4px;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  && select {
    width: auto;
    min-height: 44px;
    margin: 0;
  }
  output {
    min-width: 92px;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

/** Play, step, scrub and speed. Put it right under the drawing it controls. */
export const PlayerControls = ({ player }: { player: Player }) => {
  const { index, count, isPlaying, speed, seek, toggle, setSpeed } = player;
  const isFirst = index === 0;
  const isLast = index >= count - 1;
  return (
    <Bar>
      <button type="button" data-play onClick={toggle} disabled={count < 2}>
        {isPlaying ? 'Pause' : isLast && count > 1 ? 'Replay' : 'Play'}
      </button>
      <button
        type="button"
        aria-label="Previous step"
        disabled={isFirst}
        onClick={() => seek(index - 1)}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Next step"
        disabled={isLast}
        onClick={() => seek(index + 1)}
      >
        ›
      </button>
      <input
        type="range"
        aria-label="Step"
        aria-valuetext={`Step ${index + 1} of ${count}`}
        min={0}
        max={Math.max(0, count - 1)}
        value={index}
        onChange={(event) => seek(Number(event.target.value))}
      />
      <output>
        Step {index + 1} of {count}
      </output>
      <select
        aria-label="Speed"
        value={speed}
        onChange={(event) => setSpeed(Number(event.target.value))}
      >
        {speeds.map(({ label }, at) => (
          <option key={label} value={at}>
            {label}
          </option>
        ))}
      </select>
    </Bar>
  );
};

const Text = styled.p`
  && {
    min-height: 58px;
    margin: 12px 0;
    font-size: 16px;
    line-height: 1.75;
  }
`;

/** What the current step does, in words. A screen reader hears it when paused. */
export const StepText: React.FC<{ player: Player }> = ({ player, children }) => (
  <Text aria-live={player.isPlaying ? 'off' : 'polite'}>{children}</Text>
);

const Legends = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 10px 0;
  padding: 0;
  list-style: none;
  li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  span {
    width: 14px;
    height: 14px;
    border-radius: 3px;
  }
`;

const ListRows = styled.dl`
  margin: 14px 0;
  font-size: 13px;
  dt {
    margin: 0 0 6px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 30px;
    margin: 0 0 12px;
  }
  span {
    padding: 3px 9px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
  }
`;

/** Named rows of values that belong to a step, such as a queue or the halves being merged. */
export const Lists = ({
  items,
}: {
  items: { label: string; values: (number | string)[]; tone?: Tone }[];
}) => (
  <ListRows>
    {items.map(({ label, values, tone }) => (
      <React.Fragment key={label}>
        <dt>{label}</dt>
        <dd>
          {values.length
            ? values.map((value, at) => (
                <span
                  key={at}
                  style={
                    tone && {
                      background: tones[tone],
                      color: ink(tone),
                      borderColor: 'transparent',
                    }
                  }
                >
                  {value}
                </span>
              ))
            : 'Empty'}
        </dd>
      </React.Fragment>
    ))}
  </ListRows>
);

/** What each color means, so nothing depends on guessing. */
export const Legend = ({ items }: { items: Partial<Record<Tone, string>> }) => (
  <Legends aria-label="Colors">
    {(Object.keys(items) as Tone[]).map((tone) => (
      <li key={tone}>
        <span style={{ background: tones[tone] }} />
        {items[tone]}
      </li>
    ))}
  </Legends>
);

/** The drawing beside its code, and above it on a phone. */
export const Split = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Code = styled.div`
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  overflow: hidden;
  background: #15171b;
  > div {
    display: flex;
    gap: 4px;
    padding: 8px 8px 0;
  }
  && button {
    min-height: 36px;
    padding: 4px 12px;
    border-color: transparent;
    background: none;
    font-size: 13px;
  }
  && button[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.color.brand};
  }
  pre {
    margin: 0;
    padding: 12px 0 14px;
    overflow-x: auto;
    font:
      13px/1.65 Consolas,
      Monaco,
      'Andale Mono',
      'Ubuntu Mono',
      monospace;
  }
  code {
    display: block;
    min-width: max-content;
    padding: 0 16px;
    border-left: 3px solid transparent;
    font: inherit;
  }
  code[data-current] {
    border-left-color: ${({ theme }) => theme.color.brand};
    background: rgba(238, 214, 57, 0.18);
  }
`;

/**
 * The algorithm's code with the current line marked. End a line with `#@name`
 * (`//#@name` in JavaScript) to name it, and give the step on screen that name.
 */
export const CodePanel = ({ code, line }: { code: Record<string, string>; line?: string }) => {
  const languages = Object.keys(code);
  const [language, setLanguage] = React.useState(languages[0]);
  React.useEffect(() => {
    const saved = readLanguage('localStorage', LANGUAGE_KEY)?.toLowerCase();
    if (saved && languages.includes(saved)) setLanguage(saved);
  }, []);
  return (
    <Code>
      <div role="group" aria-label="Code language">
        {languages.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === language}
            onClick={() => setLanguage(item)}
          >
            {programmingLanguageLabel(item)}
          </button>
        ))}
      </div>
      <pre>
        {code[language]
          .trim()
          .split('\n')
          .map((text, at) => {
            const [, source, name] = /^(.*?)(?:\s*(?:\/\/)?#@([\w-]+))?$/.exec(text)!;
            return (
              <code key={at} data-current={name && name === line ? true : undefined}>
                {source || ' '}
              </code>
            );
          })}
      </pre>
    </Code>
  );
};
