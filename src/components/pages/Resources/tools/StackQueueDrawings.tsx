import * as React from 'react';
import styled, { keyframes } from 'styled-components';
import { Item, RingStep, StackStep } from 'utils/shared/stackQueueSteps';
import { ink, Tone, tones } from './Visualizer';

const appear = keyframes`
  from { opacity: 0; }
`;
const Drawing = styled.svg`
  && {
    display: block;
    width: 100%;
    height: auto;
    margin: 8px auto;
  }
  text {
    font-size: 13px;
    text-anchor: middle;
    fill: ${({ theme }) => theme.color.textPrimary};
  }
  g[data-moves] {
    transition: transform 350ms ease;
    animation: ${appear} 350ms ease;
  }
  path[data-slot] {
    transition: fill 200ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    g[data-moves],
    path[data-slot] {
      transition: none;
      animation: none;
    }
  }
`;

/** A named arrow that marks an end, such as the top of a stack. */
const Label = ({ name, x, y }: { name: string; x: number; y: number }) => {
  const width = name.length * 7.5 + 16;
  return (
    <g data-moves style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect x={-width / 2} y={-10} width={width} height={20} rx={10} fill={tones.special} />
      <text y={4.5} style={{ fill: ink('special'), fontWeight: 700 }}>
        {name}
      </text>
    </g>
  );
};

const ITEM = 36;
const WIDTH = 320;

/** A stack that grows upward, with the item on its way in or out held over it. */
export const StackDrawing = ({
  step,
  room,
}: {
  step: Pick<StackStep, 'items' | 'held' | 'active' | 'done'>;
  /** How many items the drawing leaves space for. */
  room: number;
}) => {
  const { items, held, active, done } = step;
  const floor = (room + 1) * ITEM + 14;
  const left = 90;
  const wide = 130;
  const topOf = (at: number) => floor - (at + 1) * ITEM;
  const shown: { item: Item; y: number; tone: Tone }[] = items.map((item, at) => ({
    item,
    y: topOf(at),
    tone: active.includes(item.id) ? 'active' : done.includes(item.id) ? 'done' : 'idle',
  }));
  if (held) shown.push({ item: held, y: topOf(items.length) - 14, tone: 'changed' });
  const order = items.map(({ value }) => value).join(', ');
  return (
    <Drawing
      viewBox={`0 0 ${WIDTH} ${floor + 8}`}
      style={{ maxWidth: WIDTH }}
      role="img"
      aria-label={`${
        items.length ? `Stack from bottom to top: ${order}` : 'The stack is empty'
      }.${held ? ` ${held.value} is outside it.` : ''}`}
    >
      <path
        d={`M${left - 8},${floor - Math.min(room, items.length + 1) * ITEM} V${floor + 4} H${
          left + wide + 8
        } V${floor - Math.min(room, items.length + 1) * ITEM}`}
        stroke="#7d8593"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {items.map((item, at) => (
        <text key={item.id} x={left - 26} y={topOf(at) + 23}>
          {at}
        </text>
      ))}
      {shown.map(({ item, y, tone }) => (
        <g key={item.id} data-moves style={{ transform: `translate(${left}px, ${y}px)` }}>
          <rect width={wide} height={ITEM - 4} rx={6} style={{ fill: tones[tone] }} />
          <text x={wide / 2} y={22} style={{ fill: ink(tone), fontSize: 16, fontWeight: 700 }}>
            {item.value}
          </text>
        </g>
      ))}
      {items.length > 0 && (
        <Label name="top" x={left + wide + 38} y={topOf(items.length - 1) + ITEM / 2 - 2} />
      )}
    </Drawing>
  );
};

const CENTER = 160;
const OUTER = 112;
const INNER = 62;

/** A ring of slots, so the last one sits next to the first. */
export const RingDrawing = ({ step }: { step: RingStep }) => {
  const { slots, front, rear, size } = step;
  const { length } = slots;
  /** A point `radius` from the center, in the direction of a slot. Slot 0 is at the top. */
  const point = (slot: number, radius: number) => {
    const angle = (slot / length) * 2 * Math.PI - Math.PI / 2;
    // Rounded so that the server and the browser write the same number.
    const round = (value: number) => Math.round(value * 100) / 100;
    return [
      round(CENTER + radius * Math.cos(angle)),
      round(CENTER + radius * Math.sin(angle)),
    ] as const;
  };
  const toneOf = (at: number): Tone =>
    (['changed', 'active', 'done'] as const).find((tone) => step[tone].includes(at)) || 'idle';
  const label = (name: string, at: number, isSecond: boolean) => {
    const [x, y] = point(at, 138);
    return <Label name={name} x={x} y={isSecond ? y + (y > CENTER ? 22 : -22) : y} />;
  };
  const contents = slots
    .map((item, at) => `slot ${at} ${item ? `holds ${item.value}` : 'is free'}`)
    .join(', ');
  return (
    <Drawing
      viewBox="0 -14 320 346"
      style={{ maxWidth: 340 }}
      role="img"
      aria-label={`A ring of ${length} slots: ${contents}. front is ${front} and rear is ${rear}.`}
    >
      {slots.map((item, at) => {
        const gap = 0.02 * length;
        const from = at - 0.5 + gap / 2;
        const to = at + 0.5 - gap / 2;
        const wide = length < 3 ? 1 : 0;
        const tone = toneOf(at);
        const isFree = !item && tone === 'idle';
        const [x, y] = point(at, (OUTER + INNER) / 2);
        const [indexX, indexY] = point(at, INNER - 14);
        return (
          <g key={at}>
            <path
              data-slot
              d={`M${point(from, OUTER)} A${OUTER},${OUTER} 0 ${wide} 1 ${point(
                to,
                OUTER,
              )} L${point(to, INNER)} A${INNER},${INNER} 0 ${wide} 0 ${point(from, INNER)} Z`}
              style={{ fill: isFree ? 'transparent' : tones[tone] }}
              stroke={isFree ? '#5b6270' : 'none'}
            />
            <text x={indexX} y={indexY + 4}>
              {at}
            </text>
            {item && (
              <text x={x} y={y + 6} style={{ fill: ink(tone), fontSize: 17, fontWeight: 700 }}>
                {item.value}
              </text>
            )}
          </g>
        );
      })}
      <text x={CENTER} y={CENTER - 2} style={{ fontWeight: 700 }}>
        {size} of {length}
      </text>
      <text x={CENTER} y={CENTER + 15}>
        used
      </text>
      {label('front', front, false)}
      {label('rear', rear, front === rear)}
    </Drawing>
  );
};

const Cells = styled.ol`
  display: flex;
  gap: 4px;
  max-width: 440px;
  margin: 8px 0 14px;
  padding: 0;
  list-style: none;
  li {
    flex: 1 1 0;
    min-width: 0;
    text-align: center;
    font-size: 12px;
    line-height: 1.5;
  }
  b {
    display: block;
    height: 34px;
    border-radius: 5px;
    font-size: 15px;
    line-height: 34px;
  }
  small {
    display: block;
    height: 18px;
    font-size: 12px;
    color: ${tones.special};
  }
`;

/** The same slots as a plain array, which is how they sit in memory. */
export const ArrayDrawing = ({ step }: { step: RingStep }) => (
  <Cells aria-label="The array">
    {step.slots.map((item, at) => {
      const tone: Tone =
        (['changed', 'active', 'done'] as const).find((name) => step[name].includes(at)) || 'idle';
      const isFree = !item && tone === 'idle';
      return (
        <li key={at}>
          {at}
          <b
            style={
              isFree
                ? { border: '1px solid #5b6270' }
                : { background: tones[tone], color: ink(tone) }
            }
          >
            {item ? item.value : ''}
          </b>
          <small>{at === step.front ? 'front' : ''}</small>
          <small>{at === step.rear ? 'rear' : ''}</small>
        </li>
      );
    })}
  </Cells>
);

const Letters = styled.ol`
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin: 12px 0;
  padding: 0;
  list-style: none;
  li {
    min-width: 26px;
    height: 34px;
    border: 1px solid transparent;
    border-radius: 5px;
    text-align: center;
    font:
      700 16px/32px Consolas,
      Monaco,
      monospace;
  }
`;

/** A line of text with the character being read marked. */
export const TextDrawing = ({
  text,
  at,
  matched,
}: {
  text: string;
  at: number;
  matched: number[];
}) => (
  <Letters aria-label={text ? `The text ${text}` : 'No text'}>
    {text.split('').map((char, index) => {
      const tone: Tone = index === at ? 'active' : matched.includes(index) ? 'done' : 'idle';
      const isPlain = tone === 'idle' && !'()[]{}'.includes(char);
      return (
        <li key={index} style={isPlain ? {} : { background: tones[tone], color: ink(tone) }}>
          {char}
        </li>
      );
    })}
  </Letters>
);
