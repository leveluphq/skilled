import * as React from 'react';
import styled from 'styled-components';
import { rate } from 'utils/shared/growth';
import { plainNumber, plainTime, roundUp } from 'utils/shared/plainNumbers';
import { Buttons, ErrorText, TableScroll, ToolPanel } from '../styles';
import { GrowthChart } from './GrowthChart';
import { Split } from './Visualizer';

const LARGEST = 1000000000;
const presets = [10, 20, 100, 1000, 1000000];

/** The power of ten of n!, from Stirling's formula, because n! itself is soon too large. */
const factorialLog = (n: number) =>
  n < 2 ? 0 : (n * Math.log(n) - n + Math.log(2 * Math.PI * n) / 2 + 1 / (12 * n)) / Math.LN10;

const growths = [
  {
    id: 'factorial',
    color: '#eb6263',
    log10: factorialLog,
    example: 'Every order of n items',
    twice: 'Going from n = 10 to n = 11 takes 11 times the steps.',
  },
  {
    id: 'exponential',
    color: '#9887ef',
    log10: (n: number) => n * Math.log10(2),
    example: 'Every subset of n items',
    twice: 'One more item doubles the steps.',
  },
  {
    id: 'cube',
    color: '#0aac23',
    example: 'Three loops inside each other',
    twice: 'Twice the input takes 8 times the steps.',
  },
  {
    id: 'square',
    color: '#e24d8b',
    example: 'A loop inside a loop',
    twice: 'Twice the input takes 4 times the steps.',
  },
  {
    id: 'nlogn',
    color: '#d28e05',
    example: 'A good sort',
    twice: 'Twice the input takes a little more than twice the steps.',
  },
  {
    id: 'linear',
    color: '#00a888',
    example: 'One loop',
    twice: 'Twice the input takes twice the steps.',
  },
  {
    id: 'log',
    color: '#e76624',
    example: 'Binary search',
    twice: 'Twice the input takes one step more.',
  },
  {
    id: 'constant',
    color: '#338ced',
    example: 'Reading one item of an array',
    twice: 'The size of the input makes no difference.',
  },
].map((item) => ({
  log10: (n: number) => Math.log10(Math.max(1, rate(item.id).steps(n))),
  ...item,
  label: rate(item.id).label,
  name: rate(item.id).name,
}));

const Row = styled.tr<{ $color: string }>`
  button {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 112px;
    margin-bottom: 4px;
    padding: 8px 10px;
    white-space: nowrap;
  }
  button::before {
    content: '';
    flex: none;
    width: 16px;
    height: 4px;
    border-radius: 2px;
    background: ${({ $color }) => $color};
  }
`;

const Table = styled.table`
  && th,
  && td {
    padding: 8px 12px 8px 0;
  }
`;

/** The common growth rates on one chart, with the steps and the time for a size people choose. */
export default function BigOGraph() {
  const [n, setN] = React.useState(20);
  const [text, setText] = React.useState('20');
  const [chosen, setChosen] = React.useState('square');
  const growth = growths.find(({ id }) => id === chosen)!;
  const isValid = /^\d+$/.test(text.trim()) && Number(text) >= 2 && Number(text) <= LARGEST;
  const change = (next: string) => {
    setText(next);
    const value = Number(next);
    if (/^\d+$/.test(next.trim()) && value >= 2 && value <= LARGEST) setN(value);
  };
  return (
    <ToolPanel aria-labelledby="graph">
      <h2 id="graph">Big O graph and chart</h2>
      <p>
        Choose a size for n. The chart shows how many steps each growth rate takes up to that size,
        and the table has the numbers.
      </p>
      <Buttons role="group" aria-label="Sizes">
        {presets.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={n === size}
            onClick={() => change(String(size))}
          >
            {size.toLocaleString('en-US')}
          </button>
        ))}
      </Buttons>
      <label style={{ maxWidth: 220 }}>
        Your own n
        <input inputMode="numeric" value={text} onChange={(event) => change(event.target.value)} />
      </label>
      {!isValid && (
        <ErrorText role="alert">Enter a whole number from 2 to 1,000,000,000.</ErrorText>
      )}
      <Split>
        <div>
          <GrowthChart
            label={`The steps for each growth rate from n = 0 to n = ${n.toLocaleString('en-US')}. The table has the same numbers.`}
            n={n}
            top={roundUp(1.1 * rate('nlogn').steps(n))}
            lines={[...growths.filter((item) => item !== growth), growth].map((item) => ({
              id: item.id,
              steps: (size) => 10 ** item.log10(size),
              color: item.color,
              width: item === growth ? 4 : 2,
              label: item === growth ? item.label : undefined,
            }))}
          />
          <p aria-live="polite" style={{ fontSize: 16 }}>
            <strong>
              {growth.label} ({growth.name}):
            </strong>{' '}
            {plainNumber(growth.log10(n))} {growth.log10(n) === 0 ? 'step' : 'steps'} for n ={' '}
            {n.toLocaleString('en-US')}. {growth.twice}
          </p>
        </div>
        <TableScroll style={{ marginTop: 8 }}>
          <Table>
            <thead>
              <tr>
                <th scope="col">Big O</th>
                <th scope="col">Steps</th>
                <th scope="col">Time</th>
              </tr>
            </thead>
            <tbody>
              {growths.map((item) => (
                <Row key={item.id} $color={item.color}>
                  <td>
                    <button
                      type="button"
                      aria-pressed={item === growth}
                      onClick={() => setChosen(item.id)}
                    >
                      {item.label}
                    </button>
                    {item.example}
                  </td>
                  <td>{plainNumber(item.log10(n))}</td>
                  <td>{plainTime(item.log10(n) - 8)}</td>
                </Row>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      </Split>
      <p>
        The times are for a computer that takes 100 million simple steps a second, which is a rough
        rule of thumb. Lines that go off the top of the chart keep growing.
      </p>
    </ToolPanel>
  );
}
