import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import {
  MockQuestion,
  MockResult,
  mockAreas,
  mockQuestions,
  mockStages,
  mockStorageKey,
  mockTopics,
  readMockResults,
  scoreAfterHints,
  showCase,
} from 'utils/shared/mockInterviews';
import { learningEvent } from 'utils/client/learningEvents';
import { Buttons, Controls, ToolPanel } from '../styles';
import { AnswerList } from './AnswerList';
import { Rich } from './Snippet';
import { useSaved } from './useSaved';
import { useLinkedChoice } from './Visualizer';

const PATH = '/tools/mock-coding-interview';
const RANDOM = 'random-question';
const choices = [RANDOM, ...mockQuestions.map(({ id }) => id)];
const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};
const showTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const label = ({ name, leetcode, level }: MockQuestion) =>
  `${name} (${leetcode ? `LeetCode ${leetcode}, ` : ''}${level})`;

const Stages = styled.ol`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  && li {
    margin: 0;
    padding: 8px 0 0;
    border-top: 4px solid rgba(255, 255, 255, 0.18);
    font-size: 14px;
    line-height: 1.5;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  && li[data-state='done'] {
    border-color: #45b97c;
  }
  && li[data-state='now'] {
    border-color: ${({ theme }) => theme.color.brand};
    color: ${({ theme }) => theme.color.textPrimary};
    font-weight: 700;
  }
  @media (max-width: 500px) {
    && li {
      font-size: 12px;
    }
  }
`;

const Clock = styled.div`
  position: sticky;
  z-index: 1;
  top: 0;
  margin: 0 -14px 18px;
  padding: 14px;
  border-bottom: 1px solid ${({ theme }) => theme.color.border};
  background: ${({ theme }) => theme.color.backgroundSecondary};
  > div {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 16px;
    margin-bottom: 12px;
    font-size: 15px;
  }
  output {
    font-size: 26px;
    font-weight: 700;
  }
  button {
    margin-left: auto;
  }
`;

const Body = styled.div`
  max-width: 800px;
  p,
  li {
    font-size: 16px;
    line-height: 1.75;
  }
  blockquote {
    /* Room for the clock, which stays at the top. */
    scroll-margin-top: 130px;
    margin: 0 0 18px;
    padding: 6px 18px;
    border-left: 4px solid ${({ theme }) => theme.color.brand};
    background: ${({ theme }) => theme.color.backgroundPrimary};
  }
  blockquote p {
    font-size: 18px;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  fieldset {
    margin: 22px 0;
    padding: 0;
    border: 0;
  }
  legend {
    padding: 0;
    font-size: 17px;
    font-weight: 700;
  }
  table {
    border-collapse: collapse;
    font-size: 15px;
  }
  th,
  td {
    padding: 6px 20px 6px 0;
    border-bottom: 1px solid ${({ theme }) => theme.color.border};
    text-align: left;
  }
`;

const Choice = styled.label`
  && {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr);
    gap: 10px;
    align-items: start;
    min-height: 44px;
    margin: 8px 0;
    padding: 10px 12px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 8px;
    font-size: 15px;
    line-height: 1.6;
    cursor: pointer;
  }
  &&[data-off='true'] {
    opacity: 0.5;
    cursor: default;
  }
  input {
    width: 20px;
    height: 20px;
    margin: 2px 0 0;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  small {
    display: block;
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

const Shown = styled.div`
  margin: 14px 0;
  padding: 2px 16px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
`;

/** Something to say out loud first, and a button that shows the answer. */
const Reveal = ({ button, children }: { button: string; children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return isOpen ? (
    <Shown role="status">{children}</Shown>
  ) : (
    <Buttons>
      <button type="button" onClick={() => setIsOpen(true)}>
        {button}
      </button>
    </Buttons>
  );
};

const toggle = (list: number[], item: number) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

const instructions = [
  'Read the question out loud, then say it back in your own words. Some details are missing on purpose. Ask for them out loud before you look.',
  "Say the slow way first, and what it costs. Then look for something better. Don't write code until you can explain why your plan works.",
  'Write the code, and keep saying what you are doing. When you stop talking for a while, say what you are thinking about.',
  "Follow one small example through your code, line by line. Then say which other inputs you'd try, and what should come out.",
  'Say what your solution costs in time and in space, with the reason. Then take the follow-up questions.',
];
const nextButtons = [
  "I've asked my questions",
  'My plan is ready',
  'My code is done',
  "I've tested it",
  'Finish and score myself',
];
const hintButtons = [
  'Ask for a nudge (free)',
  'Ask for a direction (problem solving is 3 at most)',
  'Ask for the idea (2 at most)',
  'Show me the solution (1)',
];

interface Notes {
  hints: number;
  /** Which questions you asked, and which test cases you had. */
  asked: number[];
  tested: number[];
  /** Seconds spent in each stage. */
  took: number[];
}

/** The five stages, with a clock that keeps running unless you pause it. */
const Interview = ({
  question,
  minutes,
  onEnd,
}: {
  question: MockQuestion;
  minutes: number;
  onEnd: (notes: Notes) => void;
}) => {
  const [stage, setStage] = React.useState(0);
  const [notes, setNotes] = React.useState<Notes>({ hints: 0, asked: [], tested: [], took: [] });
  // Time before the last pause, and when the clock started again.
  const [clock, setClock] = React.useState({ before: 0, since: Date.now() as number | null });
  const [now, setNow] = React.useState(Date.now);
  const title = React.useRef<HTMLHeadingElement>(null);
  const prompt = React.useRef<HTMLQuoteElement>(null);

  React.useEffect(() => {
    if (clock.since === null) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [clock.since]);
  React.useEffect(() => {
    title.current?.focus({ preventScroll: true });
    prompt.current?.scrollIntoView?.({ block: 'nearest' });
  }, [stage]);

  const secondsAt = (time: number) =>
    (clock.before + (clock.since === null ? 0 : Math.max(0, time - clock.since))) / 1000;
  const elapsed = secondsAt(now);
  const planned = mockStages.map((item) => (item.minutes / 45) * minutes * 60);
  const stageLeft = planned[stage] - (elapsed - notes.took.reduce((sum, took) => sum + took, 0));
  const left = Math.max(0, minutes * 60 - elapsed);

  const pause = () => {
    const time = Date.now();
    setNow(time);
    setClock(
      clock.since === null
        ? { ...clock, since: time }
        : { before: clock.before + time - clock.since, since: null },
    );
  };
  const next = () => {
    const before = notes.took.reduce((sum, took) => sum + took, 0);
    const nextNotes = { ...notes, took: [...notes.took, secondsAt(Date.now()) - before] };
    if (stage === mockStages.length - 1) return onEnd(nextNotes);
    setNotes(nextNotes);
    setStage(stage + 1);
  };

  return (
    <>
      <Clock>
        <div>
          <output aria-label="Time left">{showTime(Math.ceil(left))}</output>
          <span>
            {stageLeft >= 0
              ? `${showTime(Math.ceil(stageLeft))} for this stage`
              : `${showTime(-stageLeft)} over for this stage`}
          </span>
          <button type="button" onClick={pause}>
            {clock.since === null ? 'Go on' : 'Pause'}
          </button>
        </div>
        <Stages aria-label="Stages">
          {mockStages.map(({ id, name }, at) => (
            <li
              key={id}
              data-state={at < stage ? 'done' : at === stage ? 'now' : undefined}
              aria-current={at === stage ? 'step' : undefined}
            >
              {name}
            </li>
          ))}
        </Stages>
      </Clock>
      <Body>
        <p role="status">
          {left === 0
            ? "Time's up. Say how you would finish, then go on to your score."
            : stageLeft < 0
              ? "You're over the time for this stage. Go on with what you have."
              : ''}
        </p>
        <blockquote ref={prompt}>
          <p>{question.prompt}</p>
        </blockquote>
        <h3 ref={title} tabIndex={-1} style={{ outline: 'none' }}>
          {stage + 1}. {mockStages[stage].name}
        </h3>
        <p>{instructions[stage]}</p>

        {stage === 0 && (
          <Reveal key="questions" button="Hear the interviewer's replies">
            <p>Tick the questions you asked. The replies count for all of them.</p>
            {question.questions.map(({ ask, answer }, at) => (
              <Choice key={ask}>
                <input
                  type="checkbox"
                  checked={notes.asked.includes(at)}
                  onChange={() => setNotes({ ...notes, asked: toggle(notes.asked, at) })}
                />
                <span>
                  {ask}
                  <small>
                    <Rich>{answer}</Rich>
                  </small>
                </span>
              </Choice>
            ))}
          </Reveal>
        )}

        {stage === 2 && (
          <p>
            Use{' '}
            <a href={`/course/${question.id}`} target="_blank" rel="noopener noreferrer">
              our editor in a new tab
            </a>
            , your own editor with autocomplete off, or paper. The clock keeps running here.
          </p>
        )}

        {(stage === 1 || stage === 2) && (
          <>
            {notes.hints > 0 && (
              <Shown role="status">
                {question.hints.slice(0, notes.hints).map((hint) => (
                  <p key={hint}>{hint}</p>
                ))}
                {notes.hints === 4 && (
                  <p>
                    {question.fast.how} {question.fast.cost}.
                  </p>
                )}
              </Shown>
            )}
            {notes.hints < hintButtons.length && (
              <Buttons>
                <button
                  type="button"
                  onClick={() => setNotes({ ...notes, hints: notes.hints + 1 })}
                >
                  {hintButtons[notes.hints]}
                </button>
              </Buttons>
            )}
          </>
        )}

        {stage === 3 && (
          <Reveal key="cases" button="Show the interviewer's test cases">
            <p>Tick the ones you had, or one that tests the same thing.</p>
            {question.cases.map((_, at) => {
              const { input, output, why } = showCase(question, at);
              return (
                <Choice key={at}>
                  <input
                    type="checkbox"
                    checked={notes.tested.includes(at)}
                    onChange={() => setNotes({ ...notes, tested: toggle(notes.tested, at) })}
                  />
                  <span>
                    <Rich>{`\`${input}\` gives \`${output}\``}</Rich>
                    <small>{why}</small>
                  </span>
                </Choice>
              );
            })}
          </Reveal>
        )}

        {stage === 4 && (
          <>
            <Reveal key="cost" button="Check the cost">
              <p>
                The better way: {question.fast.how} {question.fast.cost}.
              </p>
              <p>
                The slow way: {question.slow.how} {question.slow.cost}.
              </p>
            </Reveal>
            {question.followUps.map(({ ask, answer }, at) => (
              <React.Fragment key={ask}>
                <h4>
                  Follow-up {at + 1}: {ask}
                </h4>
                <Reveal button={`Check follow-up ${at + 1}`}>
                  <p>{answer}</p>
                </Reveal>
              </React.Fragment>
            ))}
          </>
        )}

        <Buttons style={{ marginTop: 28 }}>
          <button type="button" style={primary} onClick={next}>
            {nextButtons[stage]}
          </button>
        </Buttons>
      </Body>
    </>
  );
};

/** Five scores, then what to do about the lowest ones. */
const ScoreSheet = ({
  question,
  minutes,
  notes,
  onSave,
  onAgain,
}: {
  question: MockQuestion;
  minutes: number;
  notes: Notes;
  onSave: (scores: number[]) => void;
  onAgain: () => void;
}) => {
  const [scores, setScores] = React.useState<(number | undefined)[]>(
    mockAreas.map(() => undefined),
  );
  const [isSaved, setIsSaved] = React.useState(false);
  const title = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView?.({ block: 'start' });
  }, [isSaved]);
  const most = scoreAfterHints(notes.hints);
  const facts: Record<string, string> = {
    understanding: `You asked ${notes.asked.length} of the ${question.questions.length} questions.`,
    solving:
      most < 4
        ? `With the hints you took, ${most} is the most you can give yourself.`
        : 'You took no hints that cost points.',
    testing: `You had ${notes.tested.length} of the ${question.cases.length} test cases.`,
  };
  const final = scores as number[];
  const lowest = Math.min(...final);
  const total = final.reduce((sum, score) => sum + score, 0);

  if (isSaved)
    return (
      <Body>
        <h3 ref={title} tabIndex={-1} style={{ outline: 'none' }}>
          You scored {total} out of 20
        </h3>
        {lowest === 4 ? (
          <p>Full marks. Try a harder question next, or a topic you like less.</p>
        ) : (
          <>
            <p>Work on this before your next mock interview:</p>
            <ul>
              {mockAreas
                .filter((_, at) => final[at] === lowest)
                .slice(0, 2)
                .map(({ id, name, practice, links }) => (
                  <li key={id}>
                    <strong>{name}.</strong> {practice}{' '}
                    {links.map((link) => (
                      <React.Fragment key={link.path}>
                        <Link href={link.path}>{link.title}</Link>.{' '}
                      </React.Fragment>
                    ))}
                  </li>
                ))}
            </ul>
          </>
        )}
        <p>
          Now read the{' '}
          <Link href={`/course/${question.id}/walkthrough`}>{`solution to ${question.name}`}</Link>{' '}
          and compare it with yours.
        </p>
        <Buttons>
          <button type="button" style={primary} onClick={onAgain}>
            Do another one
          </button>
        </Buttons>
      </Body>
    );

  return (
    <Body>
      <h3 ref={title} tabIndex={-1} style={{ outline: 'none' }}>
        Score yourself on {question.name}
      </h3>
      <p>Pick the sentence that fits what happened, not how it felt.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Stage</th>
            <th scope="col">Planned</th>
            <th scope="col">You took</th>
          </tr>
        </thead>
        <tbody>
          {mockStages.map(({ id, name, minutes: share }, at) => (
            <tr key={id}>
              <td>{name}</td>
              <td>{showTime((share / 45) * minutes * 60)}</td>
              <td>{showTime(notes.took[at])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {mockAreas.map((area, at) => (
        <fieldset key={area.id}>
          <legend>{area.name}</legend>
          {facts[area.id] && <p>{facts[area.id]}</p>}
          {area.scores.map((text, index) => {
            const score = index + 1;
            const isOff = area.id === 'solving' && score > most;
            return (
              <Choice key={text} data-off={isOff}>
                <input
                  type="radio"
                  name={area.id}
                  disabled={isOff}
                  checked={scores[at] === score}
                  onChange={() =>
                    setScores(scores.map((old, other) => (other === at ? score : old)))
                  }
                />
                <span>
                  <strong>{score}.</strong> {text}
                </span>
              </Choice>
            );
          })}
        </fieldset>
      ))}
      <Buttons>
        <button
          type="button"
          style={primary}
          disabled={scores.includes(undefined)}
          onClick={() => {
            onSave(final);
            setIsSaved(true);
          }}
        >
          See my result
        </button>
      </Buttons>
    </Body>
  );
};

const allQuestions = mockTopics.map((topic) => ({
  id: topic.toLowerCase().replace(/ /g, '-'),
  name: topic,
  items: mockQuestions
    .filter((question) => question.topic === topic)
    .map((question) => ({
      id: question.id,
      name: question.name,
      label: `${question.leetcode ? `LeetCode ${question.leetcode}, ` : ''}${question.level}`,
      body: (
        <>
          <p>
            <strong>The question:</strong> {question.prompt}
          </p>
          <p>
            <strong>What to ask, and the replies:</strong>
          </p>
          <ul>
            {question.questions.map(({ ask, answer }) => (
              <li key={ask}>
                {ask} {answer}
              </li>
            ))}
          </ul>
          <p>
            <strong>Hints:</strong> {question.hints.join(' ')}
          </p>
          <p>
            <strong>Slow way:</strong> {question.slow.how} {question.slow.cost}.
          </p>
          <p>
            <strong>Better way:</strong> {question.fast.how} {question.fast.cost}.
          </p>
          <p>
            <strong>Test cases:</strong>
          </p>
          <ul>
            {question.cases.map((_, at) => {
              const { input, output, why } = showCase(question, at);
              return (
                <li key={at}>
                  <Rich>{`\`${input}\` gives \`${output}\`. ${why}`}</Rich>
                </li>
              );
            })}
          </ul>
          <p>
            <strong>Follow-up questions:</strong>
          </p>
          <ul>
            {question.followUps.map(({ ask, answer }) => (
              <li key={ask}>
                {ask} {answer}
              </li>
            ))}
          </ul>
          <p>
            <Link href={`/course/${question.id}`}>Solve it in the editor</Link>, or{' '}
            <Link href={`/course/${question.id}/walkthrough`}>read the full solution</Link>.
          </p>
        </>
      ),
    })),
}));

export default function InterviewRehearsal() {
  const [wanted, setWanted] = useLinkedChoice(choices, RANDOM);
  const [level, setLevel] = React.useState('');
  const [topic, setTopic] = React.useState('');
  const [minutes, setMinutes] = React.useState(45);
  const [question, setQuestion] = React.useState<MockQuestion>();
  const [notes, setNotes] = React.useState<Notes>();
  const [results, setResults] = useSaved<MockResult[]>(mockStorageKey, [], readMockResults);

  const fitting = mockQuestions.filter(
    (item) => (!level || item.level === level) && (!topic || item.topic === topic),
  );
  const start = () => {
    // A question you haven't had yet, as long as there is one.
    const fresh = fitting.filter(({ id }) => !results.some((result) => result.id === id));
    const from = fresh.length ? fresh : fitting;
    setQuestion(
      mockQuestions.find(({ id }) => id === wanted) ||
        from[Math.floor(Math.random() * from.length)],
    );
    learningEvent('rehearsal_started', PATH);
  };
  const filter =
    (set: (value: string) => void) =>
    ({ target }: { target: HTMLSelectElement }) => {
      set(target.value);
      if (wanted !== RANDOM) setWanted(RANDOM);
    };
  const leave = () => {
    setQuestion(undefined);
    setNotes(undefined);
  };

  return (
    <>
      <ToolPanel aria-labelledby="mock-title">
        <h2 id="mock-title">{question ? 'Your mock interview' : 'Start a mock interview'}</h2>
        {!question && (
          <>
            <Controls>
              <label>
                Level
                <select value={level} onChange={filter(setLevel)}>
                  <option value="">Any level</option>
                  <option>Easy</option>
                  <option>Medium</option>
                </select>
              </label>
              <label>
                Topic
                <select value={topic} onChange={filter(setTopic)}>
                  <option value="">Any topic</option>
                  {mockTopics.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label>
                Question
                <select value={wanted} onChange={({ target }) => setWanted(target.value)}>
                  <option value={RANDOM}>Surprise me</option>
                  {mockQuestions
                    .filter((item) => fitting.includes(item) || item.id === wanted)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {label(item)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Time
                <select value={minutes} onChange={({ target }) => setMinutes(Number(target.value))}>
                  {[30, 45, 60].map((many) => (
                    <option key={many} value={many}>
                      {many} minutes
                    </option>
                  ))}
                </select>
              </label>
            </Controls>
            <Stages aria-label="How the time is split">
              {mockStages.map(({ id, name, minutes: share }) => (
                <li key={id}>
                  {name}
                  <br />
                  {Math.round((share / 45) * minutes)} min
                </li>
              ))}
            </Stages>
            <Buttons>
              <button type="button" style={primary} disabled={!fitting.length} onClick={start}>
                Start the interview
              </button>
            </Buttons>
            {!fitting.length && (
              <p role="status">There is no question like that. Change the level or the topic.</p>
            )}
            {results.length > 0 && (
              <Body>
                <h3>Your last mock interviews</h3>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Question</th>
                      <th scope="col">Score</th>
                      <th scope="col">Lowest in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results
                      .slice(-5)
                      .reverse()
                      .map(({ id, at, scores }) => (
                        <tr key={at}>
                          <td>{mockQuestions.find((item) => item.id === id)!.name}</td>
                          <td>{scores.reduce((sum, score) => sum + score, 0)} of 20</td>
                          <td>{mockAreas[scores.indexOf(Math.min(...scores))].name}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </Body>
            )}
          </>
        )}
        {question && !notes && (
          <Interview
            question={question}
            minutes={minutes}
            onEnd={(ended) => {
              setNotes(ended);
              learningEvent('rehearsal_completed', PATH);
            }}
          />
        )}
        {question && notes && (
          <ScoreSheet
            question={question}
            minutes={minutes}
            notes={notes}
            onSave={(scores) =>
              setResults([...results, { id: question.id, at: Date.now(), scores }].slice(-50))
            }
            onAgain={leave}
          />
        )}
        {question && !notes && (
          <Buttons>
            <button type="button" onClick={leave}>
              Leave this interview
            </button>
          </Buttons>
        )}
      </ToolPanel>
      <AnswerList
        title={`All ${mockQuestions.length} mock interview questions, with answers`}
        intro="Being the interviewer for a friend? Everything you need is here: the question, the replies, both solutions, test cases and follow-ups. If you're practicing alone, look only after you've tried one."
        groups={allQuestions}
      />
    </>
  );
}
