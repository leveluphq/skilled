import * as React from 'react';
import styled from 'styled-components';
import { measureFunction, Measured, Measurement } from 'utils/client/measureFunction';
import { inputKinds, Point } from 'utils/shared/growth';
import {
  fitSentence,
  growthCause,
  growthLabel,
  growthSentence,
  neighbors,
} from 'utils/shared/growthReport';
import { roundUp } from 'utils/shared/plainNumbers';
import { Buttons, ErrorText, TableScroll, ToolPanel } from '../styles';
import { bigOExamples } from './bigOExamples';
import { GrowthChart } from './GrowthChart';
import { Split, tones } from './Visualizer';

const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};
const FAINT = '#9aa3b2';
const number = (value: number) => value.toLocaleString('en-US');

const Form = styled.form`
  && textarea {
    min-height: 0;
    font-size: 14px;
    line-height: 1.6;
    white-space: pre;
    overflow: auto;
  }
  && label {
    margin-top: 16px;
  }
`;

const Result = styled.div`
  min-height: 560px;
  && h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 400;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  && strong[data-answer] {
    display: block;
    margin: 4px 0 8px;
    font-size: 34px;
    line-height: 1.25;
  }
  && p {
    font-size: 16px;
    line-height: 1.7;
    margin: 10px 0;
  }
  && p[data-small] {
    font-size: 14px;
  }
`;

const Legend = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 10px 0 16px;
  padding: 0;
  list-style: none;
  && li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }
  span {
    width: 18px;
    height: 3px;
  }
  span[data-dot] {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
`;

/** Says what to do about an error, when the code shows why it happened. */
const explainError = (code: string, message: string) => {
  const isOtherLanguage =
    /^\s*(def |class \w+:|class Solution|from \w+ import|#include|public |private |(int|bool|void|string|vector<.*>) \w+\()/m;
  if (isOtherLanguage.test(code))
    return 'This looks like Python, Java or C++, and only JavaScript runs in a browser. Rewrite the function in JavaScript, or look for its pieces under “Big O of common Python, Java and C++ code” below.';
  if (/\w\??:\s*(number|string|boolean|any)\b/.test(code))
    return 'This looks like TypeScript. Take out the types and try again.';
  return message.replace(/^Error: /, '');
};

/** Why a measurement ended before the largest size. */
const stopSentence = ({ points, stopped }: Measured) => {
  const last = points[points.length - 1];
  if (stopped === 'stack')
    return last
      ? `Above n = ${number(last.n)} the recursion was too deep for your browser, so we stopped there.`
      : 'The function kept calling itself until your browser ran out of stack memory. Check that it stops for small inputs.';
  if (stopped === 'steps')
    return last
      ? `We stop at 3 million steps, and the next size after n = ${number(last.n)} needed more.`
      : 'The function took more than 3 million steps for the smallest input. It may have a loop that never ends.';
  if (stopped === 'time')
    return last
      ? `Time was up after n = ${number(last.n)}.`
      : 'Time was up before the smallest input was done.';
  return '';
};

const Points = ({ points }: { points: Point[] }) => {
  const before = (n: number) => points.find((point) => point.n === n / 2);
  // With prime numbers for n, half of a size is never a size.
  const hasHalves = points.some(({ n }) => n > 12 && before(n));
  return (
    <details>
      <summary>See the {points.length} sizes we measured</summary>
      <TableScroll>
        <table>
          <thead>
            <tr>
              <th scope="col">n</th>
              <th scope="col">Steps</th>
              {hasHalves && <th scope="col">Compared with half of n</th>}
            </tr>
          </thead>
          <tbody>
            {points.map(({ n, steps }) => {
              const half = before(n);
              return (
                <tr key={n}>
                  <td>{number(n)}</td>
                  <td>{number(steps)}</td>
                  {hasHalves && <td>{half ? `${(steps / half.steps).toFixed(2)} times` : ''}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScroll>
    </details>
  );
};

const Report = ({ measured, args }: { measured: Measurement; args: string }) => {
  const { orders, extraArguments } = measured;
  const [chosen, setChosen] = React.useState(0);
  React.useEffect(() => setChosen(0), [measured]);
  const order = orders[chosen] || orders[0];
  const { fit, points, label } = order;
  const stop = stopSentence(order);
  if (!fit)
    return (
      <>
        <h3>We couldn’t find a growth rate</h3>
        <p>{stop || 'There were too few sizes to compare.'}</p>
        {points.length > 0 && <Points points={points} />}
      </>
    );
  const answer = growthLabel(fit, points);
  const last = points[points.length - 1];
  const scale = last.steps / fit.rate.steps(last.n);
  const others = neighbors(fit);
  const isSame = orders.every((item) => item.fit && growthLabel(item.fit, item.points) === answer);
  const kind = inputKinds.find(({ id }) => id === measured.kind)!;
  return (
    <>
      <h3>
        {orders.length === 1 || isSame
          ? 'Best match for the time complexity'
          : `Best match for this input: ${label.toLowerCase()}`}
      </h3>
      <strong data-answer>{answer}</strong>
      {orders.length > 1 && (
        <Buttons role="group" aria-label="Order of the input">
          {orders.map((item, at) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={item === order}
              onClick={() => setChosen(at)}
            >
              {item.label}: {item.fit ? growthLabel(item.fit, item.points) : 'no result'}
            </button>
          ))}
        </Buttons>
      )}
      <p>
        {growthSentence(fit, points)} {growthCause(fit)}
      </p>
      <GrowthChart
        label={`The measured steps for ${label.toLowerCase()} input up to n = ${number(last.n)}, on a curve for ${answer}.`}
        n={last.n}
        top={roundUp(1.05 * Math.max(...points.map(({ steps }) => steps)))}
        points={points}
        lines={[
          ...others.map((other) => ({
            id: other.id,
            // Scaled to pass through the last point, so that only the shape differs.
            steps: (n: number) => (last.steps / other.steps(last.n)) * other.steps(n),
            color: FAINT,
            isFaint: true,
          })),
          {
            id: 'fit',
            steps: scale > 0 ? fit.curve : () => last.steps,
            color: tones.active,
            width: 3,
          },
        ]}
      />
      <Legend aria-label="What the lines and dots mean">
        <li>
          <span data-dot style={{ background: tones.special }} />
          What we counted
        </li>
        <li>
          <span style={{ background: tones.active }} />
          {fit.rate.label} curve
        </li>
        <li>
          <span style={{ background: FAINT }} />
          {others.map((other) => other.label).join(' and ')}, to compare
        </li>
      </Legend>
      <p data-small>
        {fitSentence(fit)} {stop}{' '}
        {extraArguments > 0 &&
          !args &&
          (kind.extra === 'input'
            ? 'Your function takes more than one argument, and we passed the same input for each.'
            : 'Your function takes more than one argument. After the array we passed -1, which is not in it.')}
      </p>
      {order.threw && <p data-small>The function ended with an error of its own: {order.threw}</p>}
      <p data-small>
        This is a measurement of {kind.about}. Another input can take longer, so read the code
        before you call it the worst case.
      </p>
      <Points points={points} />
    </>
  );
};

/** Runs a pasted JavaScript function on growing inputs and says which Big O fits its steps. */
export default function BigOCalculator() {
  const [code, setCode] = React.useState(bigOExamples[0].code);
  const [kind, setKind] = React.useState(bigOExamples[0].kind);
  const [args, setArgs] = React.useState('');
  const [measured, setMeasured] = React.useState<Measurement | null>(null);
  const [usedArgs, setUsedArgs] = React.useState('');
  const [error, setError] = React.useState('');
  const [isRunning, setIsRunning] = React.useState(false);
  const stop = React.useRef(() => {});
  const result = React.useRef<HTMLDivElement>(null);

  const run = async (nextCode: string, nextKind: string, nextArgs: string) => {
    stop.current();
    setIsRunning(true);
    setError('');
    const measuring = measureFunction(nextCode, nextKind, nextArgs);
    let isStale = false;
    stop.current = () => {
      isStale = true;
      measuring.stop();
    };
    try {
      const next = await measuring.result;
      if (isStale) return;
      setMeasured(next);
      setUsedArgs(nextArgs);
    } catch (failure) {
      if (isStale) return;
      setError(explainError(nextCode, String(failure)));
    }
    setIsRunning(false);
  };
  React.useEffect(() => {
    run(code, kind, args);
    return () => stop.current();
  }, []);

  const open = (example: (typeof bigOExamples)[number]) => {
    setCode(example.code);
    setKind(example.kind);
    setArgs('');
    run(example.code, example.kind, '');
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await run(code, kind, args.trim());
    result.current?.scrollIntoView?.({ block: 'nearest' });
  };

  return (
    <ToolPanel aria-labelledby="calculator">
      <h2 id="calculator">Find the Big O of a JavaScript function</h2>
      <Buttons role="group" aria-label="Examples">
        {bigOExamples.map((example) => (
          <button
            key={example.name}
            type="button"
            aria-pressed={code === example.code}
            onClick={() => open(example)}
          >
            {example.name}
          </button>
        ))}
      </Buttons>
      <Split>
        <Form onSubmit={submit}>
          <label>
            Your function
            <textarea
              value={code}
              rows={Math.max(8, Math.min(20, code.split('\n').length + 1))}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              onChange={(event) => setCode(event.target.value)}
            />
          </label>
          <label>
            Its first argument
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              {inputKinds.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <details>
            <summary>It needs other arguments</summary>
            <label>
              All the arguments
              <input
                value={args}
                placeholder="input, 5"
                spellCheck={false}
                autoCapitalize="off"
                onChange={(event) => setArgs(event.target.value)}
              />
            </label>
            <p>
              Write them as JavaScript. input is the array, string or number that we make, and n is
              its size: input, n / 2
            </p>
          </details>
          {error && <ErrorText role="alert">{error}</ErrorText>}
          <Buttons>
            <button type="submit" style={primary}>
              {isRunning ? 'Counting the steps...' : 'Find its Big O'}
            </button>
          </Buttons>
          <p>Your code runs in your own browser. We never send it anywhere.</p>
        </Form>
        <Result ref={result} aria-live="polite" aria-busy={isRunning}>
          {measured ? <Report measured={measured} args={usedArgs} /> : <p>Counting the steps...</p>}
        </Result>
      </Split>
    </ToolPanel>
  );
}
