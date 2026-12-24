import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import {
  outputChoices,
  outputLevels,
  outputQuestions,
  outputTopics,
} from 'utils/shared/javascriptOutputQuiz';
import { runSnippet } from 'utils/client/runSnippet';
import { Buttons, Controls, ToolPanel } from '../styles';
import { AnswerList } from './AnswerList';
import { Rich, Snippet } from './Snippet';
import { readIds, useSaved } from './useSaved';
import { useLinkedChoice } from './Visualizer';

const allIds = outputQuestions.map(({ id }) => id);
const topicIds = ['all', ...outputTopics.map(({ id }) => id)];
const byId = (id: string) => outputQuestions.find((question) => question.id === id)!;

const Board = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 8px 28px;
  align-items: start;
  margin-top: 8px;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  progress {
    display: block;
    width: 100%;
    height: 6px;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  h2 {
    margin: 0;
    outline: none;
  }
  @media (max-width: 900px) {
    p {
      margin: 6px 0;
    }
  }
`;

const Choices = styled.div`
  display: grid;
  gap: 10px;
  margin: 12px 0;
  && button {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    width: 100%;
    padding: 11px 14px;
    text-align: left;
    opacity: 1;
  }
  && button[data-state='right'] {
    border-color: #45b97c;
    background: rgba(69, 185, 124, 0.16);
  }
  && button[data-state='wrong'] {
    border-color: #ff7a6e;
    background: rgba(255, 122, 110, 0.14);
  }
  code {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 14px;
    line-height: 1.55;
  }
  small {
    margin-left: auto;
    font-size: 13px;
    white-space: nowrap;
  }
`;

const Feedback = styled.div`
  min-height: 24px;
  p {
    font-size: 16px;
    line-height: 1.75;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};

/** The snippet in an editor, so a reader can change one thing and see what happens. */
const Playground = ({ code }: { code: string }) => {
  const [source, setSource] = React.useState(code);
  const [lines, setLines] = React.useState<string[]>([]);
  const [status, setStatus] = React.useState<'ready' | 'running' | 'done'>('ready');
  const stop = React.useRef(() => {});
  React.useEffect(() => () => stop.current(), []);
  const run = () => {
    stop.current();
    setLines([]);
    setStatus('running');
    stop.current = runSnippet(source, {
      onLine: (line) => setLines((shown) => [...shown, line]),
      onEnd: () => setStatus('done'),
    });
  };
  return (
    <div>
      <label>
        Your version
        <textarea
          value={source}
          rows={source.split('\n').length + 1}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(event) => setSource(event.target.value)}
        />
      </label>
      <Buttons>
        <button type="button" onClick={run}>
          Run it
        </button>
        <button type="button" onClick={() => setSource(code)} disabled={source === code}>
          Undo my changes
        </button>
      </Buttons>
      <div role="status">
        {status !== 'ready' && (
          <Snippet
            code={
              lines.join('\n') ||
              (status === 'running' ? 'Running...' : 'It printed nothing in two seconds.')
            }
          />
        )}
      </div>
    </div>
  );
};

const Results = ({
  ids,
  answers,
  onStart,
}: {
  ids: string[];
  answers: Record<string, string>;
  onStart: (ids: string[]) => void;
}) => {
  const missed = ids.filter((id) => answers[id] !== byId(id).output);
  const topics = outputTopics.filter(({ questions }) =>
    questions.some(({ id }) => ids.includes(id)),
  );
  return (
    <div>
      <p role="status">
        You got {ids.length - missed.length} of {ids.length} right.
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Topic</th>
            <th scope="col">Right</th>
            <th scope="col">Read more</th>
          </tr>
        </thead>
        <tbody>
          {topics.map(({ id, name, questions, read }) => {
            const asked = questions.filter((question) => ids.includes(question.id));
            const right = asked.filter((question) => !missed.includes(question.id));
            return (
              <tr key={id}>
                <td>{name}</td>
                <td>
                  {right.length} of {asked.length}
                </td>
                <td>
                  <Link href={read.path}>
                    <a>{read.title}</a>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Buttons>
        {missed.length > 0 && (
          <button type="button" style={primary} onClick={() => onStart(missed)}>
            Try the {missed.length} you missed
          </button>
        )}
        <button type="button" onClick={() => onStart(ids)}>
          Start this round again
        </button>
      </Buttons>
    </div>
  );
};

export default function JavaScriptOutputQuiz() {
  const [topic, setTopic] = useLinkedChoice(topicIds, 'all');
  const [level, setLevel] = React.useState('All');
  const [ids, setIds] = React.useState(allIds);
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = React.useState(false);
  const [solved, setSolved] = useSaved('skilled.output-quiz.v1', [], readIds(allIds));
  const title = React.useRef<HTMLHeadingElement>(null);

  const start = (next: string[]) => {
    setIds(next);
    setIndex(0);
    setAnswers({});
    setIsRunning(false);
  };
  React.useEffect(() => {
    start(
      outputQuestions
        .filter((item) => topic === 'all' || item.topic.id === topic)
        .filter((item) => level === 'All' || item.level === level)
        .map(({ id }) => id),
    );
  }, [topic, level]);

  const isFinished = index >= ids.length;
  const question = byId(ids[Math.min(index, ids.length - 1)]);
  const picked = answers[question?.id];
  const next = () => {
    setIndex(index + 1);
    setIsRunning(false);
    title.current?.focus({ preventScroll: true });
    const panel = title.current?.getBoundingClientRect();
    if (panel && panel.top < 0) title.current?.scrollIntoView({ block: 'start' });
  };
  const pick = (choice: string) => {
    setAnswers({ ...answers, [question.id]: choice });
    if (choice === question.output && !solved.includes(question.id))
      setSolved([...solved, question.id]);
  };

  return (
    <>
      <ToolPanel aria-labelledby="output-title">
        <Controls>
          <label>
            Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="all">All topics</option>
              {outputTopics.map(({ id, name, questions }) => (
                <option key={id} value={id}>
                  {name} ({questions.length})
                </option>
              ))}
            </select>
          </label>
          <label>
            Level
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              {['All', ...outputLevels].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </Controls>
        <Board>
          <div>
            <h2 id="output-title" ref={title} tabIndex={-1}>
              {ids.length === 0
                ? 'No questions here'
                : isFinished
                  ? 'Your score'
                  : `Question ${index + 1} of ${ids.length}`}
            </h2>
            {!isFinished && (
              <p>
                {question.topic.name} · {question.level}
              </p>
            )}
          </div>
          <div>
            <progress value={index} max={ids.length || 1} aria-label="Questions done" />
            <p>
              {solved.length
                ? `You have solved ${solved.length} of ${allIds.length} so far.`
                : 'What does the code print?'}
            </p>
          </div>
          {ids.length === 0 ? (
            <p>This topic has no {level.toLowerCase()} questions. Pick another level.</p>
          ) : isFinished ? (
            <Results ids={ids} answers={answers} onStart={start} />
          ) : (
            <>
              <Snippet code={question.code} label="JavaScript code" />
              <div>
                <Choices role="group" aria-label="What does it print?">
                  {outputChoices(question).map((choice, at) => {
                    const isRight = choice === question.output;
                    const state = !picked
                      ? undefined
                      : isRight
                        ? 'right'
                        : choice === picked
                          ? 'wrong'
                          : undefined;
                    return (
                      <button
                        key={choice}
                        type="button"
                        disabled={Boolean(picked)}
                        data-state={state}
                        onClick={() => pick(choice)}
                      >
                        <span aria-hidden>{'ABCD'[at]}</span>
                        <code>{choice}</code>
                        {state && <small>{isRight ? 'Right answer' : 'Your answer'}</small>}
                      </button>
                    );
                  })}
                </Choices>
                <Feedback aria-live="polite">
                  {picked && (
                    <p>
                      <strong>{picked === question.output ? 'Correct.' : 'Not this time.'}</strong>{' '}
                      <Rich>{question.why}</Rich>
                    </p>
                  )}
                </Feedback>
                {picked && (
                  <Buttons>
                    <button type="button" style={primary} onClick={next}>
                      {index + 1 === ids.length ? 'See your score' : 'Next question'}
                    </button>
                    {!isRunning && (
                      <button type="button" onClick={() => setIsRunning(true)}>
                        Change it and run it
                      </button>
                    )}
                  </Buttons>
                )}
                {isRunning && <Playground key={question.id} code={question.code} />}
              </div>
            </>
          )}
        </Board>
        <Buttons>
          <button
            type="button"
            onClick={() => start([...ids].sort(() => Math.random() - 0.5))}
            disabled={ids.length < 2}
          >
            Shuffle
          </button>
          {solved.length > 0 && (
            <button
              type="button"
              onClick={() => start(ids.filter((id) => !solved.includes(id)))}
              disabled={ids.every((id) => solved.includes(id))}
            >
              Skip the ones I&apos;ve solved
            </button>
          )}
        </Buttons>
      </ToolPanel>
      <AnswerList
        title={`All ${allIds.length} JavaScript output questions and answers`}
        intro="Work out each one before you open it. Every answer was checked by running the code in Node."
        groups={outputTopics.map(({ id, name, rule, questions }) => ({
          id: `${id}-questions`,
          name,
          intro: rule,
          items: questions.map(({ id: key, title: name, code, output, why, level: label }) => ({
            id: key,
            name,
            label,
            body: (
              <>
                <Snippet code={code} />
                <p>Output:</p>
                <Snippet code={output} />
                <p>
                  <Rich>{why}</Rich>
                </p>
              </>
            ),
          })),
        }))}
      />
    </>
  );
}
