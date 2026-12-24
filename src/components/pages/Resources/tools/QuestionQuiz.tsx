import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { pickQuestions, QuizQuestion, topicsOf } from 'utils/shared/quiz';
import { Buttons, ToolPanel } from '../styles';
import { AnswerList } from './AnswerList';
import { CodeLanguageProvider, LanguageCode } from './CodeLanguage';
import { Rich } from './Snippet';
import { readIds, useSaved } from './useSaved';
import { useLinkedChoice } from './Visualizer';

type Question = QuizQuestion & {
  /** Why a wrong choice is wrong. */
  whyNot?: Record<string, string>;
};

const slug = (topic: string) => topic.toLowerCase().replace(/[^a-z]+/g, '-');
const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};

const Filters = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
`;

const Board = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 0 28px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  && h2 {
    margin: 0;
    outline: none;
  }
  && p {
    font-size: 16px;
    line-height: 1.75;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

const Heading = styled.div`
  progress {
    display: block;
    width: 100%;
    height: 6px;
    margin-top: 12px;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  && p {
    margin: 4px 0 0;
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

const Choices = styled.div`
  display: grid;
  gap: 10px;
  margin: 14px 0;
  && button {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    width: 100%;
    padding: 11px 14px;
    text-align: left;
    line-height: 1.5;
  }
  && button[aria-disabled] {
    cursor: default;
  }
  && button[data-state='right'] {
    border-color: #45b97c;
    background: rgba(69, 185, 124, 0.16);
  }
  && button[data-state='wrong'] {
    border-color: #ff7a6e;
    background: rgba(255, 122, 110, 0.14);
  }
  small {
    margin-left: auto;
    font-size: 13px;
  }
`;

const Feedback = styled.div`
  outline: none;
`;

const Explanation = ({ question, picked }: { question: Question; picked?: string }) => {
  const others = question.choices.filter(
    (choice) => question.whyNot?.[choice] && (!picked || choice === picked),
  );
  return (
    <>
      {question.explanation.map((text) => (
        <p key={text}>
          <Rich>{text}</Rich>
        </p>
      ))}
      {others.map((choice) => (
        <p key={choice}>
          <strong>Why not {choice[0].toLowerCase() + choice.slice(1)}?</strong>{' '}
          <Rich>{question.whyNot![choice]}</Rich>
        </p>
      ))}
      <p>
        Read more:{' '}
        <Link href={question.link.href}>
          <a>{question.link.title}</a>
        </Link>
      </p>
    </>
  );
};

const Results = ({
  round,
  answers,
  onStart,
}: {
  round: Question[];
  answers: Record<string, string>;
  onStart: (round: Question[]) => void;
}) => {
  const missed = round.filter(({ id, answer }) => answers[id] !== answer);
  return (
    <>
      <div>
        <p>
          You got {round.length - missed.length} of {round.length} right.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Topic</th>
              <th scope="col">Right</th>
            </tr>
          </thead>
          <tbody>
            {topicsOf(round).map((topic) => {
              const asked = round.filter((item) => item.topic === topic);
              const right = asked.filter((item) => !missed.includes(item));
              return (
                <tr key={topic}>
                  <td>{topic}</td>
                  <td>
                    {right.length} of {asked.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <Buttons>
          {missed.length > 0 && (
            <button type="button" style={primary} onClick={() => onStart(missed)}>
              Retry the {missed.length} you missed
            </button>
          )}
          <button type="button" onClick={() => onStart(round)}>
            Start this round again
          </button>
        </Buttons>
      </div>
      {missed.length > 0 && (
        <div>
          <p>Read up on the ones you missed:</p>
          <ul>
            {missed.map(({ id, title, link }) => (
              <li key={id}>
                {title}:{' '}
                <Link href={link.href}>
                  <a>{link.title}</a>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

interface Props {
  questions: Question[];
  /** Where this browser keeps the questions the reader has solved. */
  storageKey: string;
  /** Names the four choices for a screen reader. */
  ask: string;
  /** Shows the title once a question is answered, for a quiz where it gives the answer away. */
  hidesTitle?: boolean;
  list: { title: string; intro: string };
}

export default function QuestionQuiz({ questions, storageKey, ask, hidesTitle, list }: Props) {
  const topics = topicsOf(questions);
  const [topic, setTopic] = useLinkedChoice(['all', ...topics.map(slug)], 'all');
  const [level, setLevel] = React.useState('');
  const [round, setRound] = React.useState(() => pickQuestions(questions, '', '') as Question[]);
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [solved, setSolved] = useSaved<string[]>(
    storageKey,
    [],
    readIds(questions.map(({ id }) => id)),
  );
  const heading = React.useRef<HTMLHeadingElement>(null);
  const feedback = React.useRef<HTMLDivElement>(null);

  const start = (next: Question[]) => {
    setRound(next);
    setIndex(0);
    setAnswers({});
  };
  const showHeading = () => {
    heading.current?.focus({ preventScroll: true });
    if (heading.current && heading.current.getBoundingClientRect().top < 0)
      heading.current.scrollIntoView({ block: 'start' });
  };
  React.useEffect(() => {
    const name = topics.find((item) => slug(item) === topic) || '';
    start(pickQuestions(questions, name, level));
  }, [topic, level]);

  const question: Question | undefined = round[index];
  const picked = question && answers[question.id];
  const right = round.filter(({ id, answer }) => answers[id] === answer).length;
  const unsolved = round.filter(({ id }) => !solved.includes(id));
  const pick = (choice: string) => {
    if (picked) return;
    setAnswers({ ...answers, [question.id]: choice });
    if (choice === question.answer && !solved.includes(question.id))
      setSolved([...solved, question.id]);
  };
  React.useEffect(() => {
    if (!picked) return;
    feedback.current?.focus({ preventScroll: true });
    feedback.current?.scrollIntoView?.({ block: 'nearest' });
  }, [picked]);

  return (
    <CodeLanguageProvider>
      <ToolPanel aria-labelledby="quiz-title">
        <Filters>
          <label>
            Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="all">All topics ({questions.length})</option>
              {topics.map((item) => (
                <option key={item} value={slug(item)}>
                  {item} ({pickQuestions(questions, item, '').length})
                </option>
              ))}
            </select>
          </label>
          <label>
            Level
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="">All levels</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </label>
        </Filters>
        <Heading>
          <h2 id="quiz-title" ref={heading} tabIndex={-1}>
            {!round.length
              ? 'No questions here'
              : question
                ? `Question ${index + 1} of ${round.length}`
                : 'Your score'}
          </h2>
          {question && (
            <p>
              {question.topic} · {question.level} · {right} right so far
            </p>
          )}
          <progress value={index} max={round.length || 1} aria-label="Questions done" />
        </Heading>
        <Board>
          {!round.length && <p>This topic has no questions at this level. Pick another level.</p>}
          {round.length > 0 && !question && (
            <Results
              round={round}
              answers={answers}
              onStart={(next) => {
                start(next);
                showHeading();
              }}
            />
          )}
          {question && (
            <>
              <div>
                <p style={question.code ? undefined : { fontSize: 18 }}>
                  <Rich>{question.prompt}</Rich>
                </p>
                {question.code && <LanguageCode code={question.code} />}
              </div>
              <div>
                <Choices role="group" aria-label={ask}>
                  {question.choices.map((choice) => {
                    const isRight = choice === question.answer;
                    const state =
                      picked && (isRight ? 'right' : choice === picked ? 'wrong' : undefined);
                    return (
                      <button
                        key={`${question.id} ${choice}`}
                        type="button"
                        aria-disabled={picked ? true : undefined}
                        data-state={state}
                        onClick={() => pick(choice)}
                      >
                        <span>{choice}</span>
                        {state && <small>{isRight ? 'Right answer' : 'Your answer'}</small>}
                      </button>
                    );
                  })}
                </Choices>
                {picked && (
                  <Feedback key={question.id} ref={feedback} tabIndex={-1}>
                    <p>
                      <strong>
                        {picked === question.answer
                          ? 'Correct.'
                          : `Not this time. The answer is ${question.answer}.`}
                      </strong>
                      {hidesTitle && ` This is ${question.title}.`}
                    </p>
                    <Explanation question={question} picked={picked} />
                    <Buttons>
                      <button
                        type="button"
                        style={primary}
                        onClick={() => {
                          setIndex(index + 1);
                          showHeading();
                        }}
                      >
                        {index + 1 === round.length ? 'See your score' : 'Next question'}
                      </button>
                    </Buttons>
                  </Feedback>
                )}
              </div>
            </>
          )}
        </Board>
        <Buttons>
          <button
            type="button"
            disabled={round.length < 2}
            onClick={() => start([...round].sort(() => Math.random() - 0.5))}
          >
            Shuffle
          </button>
          {unsolved.length < round.length && (
            <button type="button" disabled={!unsolved.length} onClick={() => start(unsolved)}>
              Skip the {round.length - unsolved.length} you&apos;ve solved
            </button>
          )}
        </Buttons>
      </ToolPanel>
      <AnswerList
        title={list.title}
        intro={list.intro}
        groups={topics.map((name) => ({
          id: `${slug(name)}-questions`,
          name,
          items: pickQuestions(questions, name, '').map((item: Question) => ({
            id: item.id,
            name: item.title,
            label: item.level,
            body: (
              <>
                <p>
                  <Rich>{item.prompt}</Rich>
                </p>
                {item.code && <LanguageCode code={item.code} />}
                <p>Choices: {item.choices.join(', ')}</p>
                <p>
                  <strong>Answer: {item.answer}</strong>
                </p>
                <Explanation question={item} />
              </>
            ),
          })),
        }))}
      />
    </CodeLanguageProvider>
  );
}
