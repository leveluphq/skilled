import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import {
  Bug,
  bugs,
  codeLines,
  inputHelp,
  plainCode,
  runVersion,
  readInput,
  tryInput,
} from 'utils/shared/findTheBug';
import { readLanguage, LANGUAGE_KEY } from 'utils/client/programmingLanguagePreference';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import { AnswerList } from './AnswerList';
import { highlight, Rich, Snippet } from './Snippet';
import { readIds, useSaved } from './useSaved';
import { useLinkedChoice } from './Visualizer';

type Language = 'python' | 'javascript';
const languageNames = { python: 'Python', javascript: 'JavaScript' };
const bugIds = bugs.map(({ id }) => id);

const Picker = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
  gap: 8px;
  margin: 14px 0 22px;
  && button {
    padding: 0;
  }
  && button[data-solved='true'] {
    border-color: #45b97c;
    background: rgba(69, 185, 124, 0.18);
  }
  && button[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.color.brand};
    background: ${({ theme }) => theme.color.brand};
    color: #17191b;
    font-weight: 700;
  }
`;

const Work = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 8px 28px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  p,
  li {
    font-size: 16px;
    line-height: 1.75;
  }
  h3 {
    margin: 8px 0 4px;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  label + label {
    margin-top: 12px;
  }
  && input,
  && textarea {
    min-height: 44px;
    font-family: Consolas, Monaco, monospace !important;
    font-size: 16px;
  }
  small {
    display: block;
    margin-top: 6px;
    font-size: 13px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

const CodeBox = styled.div`
  margin: 8px 0 12px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  overflow-x: auto;
  background: #15171b;
  padding: 10px 0;
  > code,
  && > button {
    display: block;
    width: 100%;
    min-width: max-content;
    min-height: 0;
    padding: 0 16px;
    border: 0;
    border-left: 3px solid transparent;
    border-radius: 0;
    background: none;
    text-align: left;
    white-space: pre;
    font:
      14px/1.65 Consolas,
      Monaco,
      'Andale Mono',
      'Ubuntu Mono',
      monospace;
  }
  && > button {
    min-height: 30px;
  }
  && > button:hover {
    background: rgba(238, 214, 57, 0.14);
    border-left-color: ${({ theme }) => theme.color.brand};
  }
  > [data-line='bug'] {
    border-left-color: #ff7a6e;
    background: rgba(255, 122, 110, 0.2);
  }
  && > button[data-line='missed'] {
    opacity: 0.5;
  }
`;

const Outcome = styled.div<{ $found: boolean }>`
  margin: 14px 0;
  padding: 4px 16px;
  border: 1px solid ${({ $found }) => ($found ? '#45b97c' : 'rgba(255, 255, 255, 0.2)')};
  border-radius: 8px;
  dl {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 4px 16px;
    margin: 8px 0 12px;
    font-size: 15px;
    line-height: 1.7;
  }
  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
    font-family: Consolas, Monaco, monospace;
  }
`;

const primary = {
  background: '#eed639',
  borderColor: '#eed639',
  color: '#17191b',
  fontWeight: 700,
};

/** One round: break the code with an input, then point at the line to blame. */
const Round = ({
  bug,
  language,
  onSolve,
  onNext,
}: {
  bug: Bug;
  language: Language;
  onSolve: () => void;
  onNext?: () => void;
}) => {
  const [typed, setTyped] = React.useState(bug.example);
  const [result, setResult] = React.useState<ReturnType<typeof tryInput>>();
  const [error, setError] = React.useState('');
  const [hinted, setHinted] = React.useState(false);
  const [missed, setMissed] = React.useState<number[]>([]);
  const [stage, setStage] = React.useState<'break' | 'blame' | 'done'>('break');
  const lines = codeLines(bug[language].broken);
  const code = React.useRef<HTMLDivElement>(null);
  const why = React.useRef<HTMLDivElement>(null);
  // On a phone the next thing to look at can be off the screen.
  React.useEffect(() => {
    const next = { break: null, blame: code.current, done: why.current }[stage];
    next?.scrollIntoView?.({ block: 'nearest' });
  }, [stage]);

  const run = (input: string[]) => {
    try {
      const next = tryInput(bug, input);
      setResult(next);
      setError('');
      if (next.isBroken && stage === 'break') setStage('blame');
    } catch (problem) {
      setError((problem as Error).message);
    }
  };
  const showAnswer = () => {
    setTyped(bug.breaks);
    run(bug.breaks);
    setStage('done');
  };
  const blame = (at: number) => {
    if (!lines[at].isBug) return setMissed([...missed, at]);
    setStage('done');
    onSolve();
  };

  return (
    <Work>
      <div ref={code}>
        <p>
          <Rich>{bug.task}</Rich>
        </p>
        {stage === 'blame' && (
          <div aria-live="polite">
            <h3>2. You broke it. Which line is to blame?</h3>
            {result && (
              <p>
                <Rich>{`It should give \`${result.right}\`, and this code gives \`${result.got}\`.`}</Rich>
              </p>
            )}
            <p>
              {missed.length
                ? 'Not that one. Follow your input through the code and pick another line.'
                : 'Pick the line you would change.'}
            </p>
          </div>
        )}
        <CodeBox
          role={stage === 'blame' ? 'group' : 'region'}
          aria-label={stage === 'blame' ? 'Pick the line with the bug' : 'The code with a bug'}
          tabIndex={stage === 'blame' ? undefined : 0}
        >
          {lines.map(({ text, isBug }, at) =>
            stage === 'blame' && text ? (
              <button
                key={at}
                type="button"
                data-line={missed.includes(at) ? 'missed' : undefined}
                disabled={missed.includes(at)}
                onClick={() => blame(at)}
              >
                {highlight(text, language)}
              </button>
            ) : (
              <code key={at} data-line={stage === 'done' && isBug ? 'bug' : undefined}>
                {text ? highlight(text, language) : ' '}
              </code>
            ),
          )}
        </CodeBox>
      </div>
      <div>
        <h3>1. Find an input that breaks it</h3>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(typed);
          }}
        >
          {bug.inputs.map(({ label, kind }, at) => {
            const field = {
              value: typed[at],
              spellCheck: false,
              autoCapitalize: 'off',
              autoComplete: 'off',
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setTyped(typed.map((value, index) => (index === at ? event.target.value : value))),
            };
            return (
              <label key={label}>
                {label}
                {kind === 'grid' ? <textarea rows={4} {...field} /> : <input {...field} />}
                <small>{inputHelp(kind)}</small>
              </label>
            );
          })}
          <Buttons>
            <button type="submit" style={stage === 'break' ? primary : undefined}>
              Run it
            </button>
            {stage === 'break' && !hinted && (
              <button type="button" onClick={() => setHinted(true)}>
                Hint
              </button>
            )}
            {stage !== 'done' && (
              <button type="button" onClick={showAnswer}>
                Show the answer
              </button>
            )}
          </Buttons>
        </form>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        {hinted && stage === 'break' && (
          <p role="status">
            <Rich>{bug.hint}</Rich>
          </p>
        )}
        <div aria-live="polite">
          {result && (
            <Outcome $found={result.isBroken}>
              <p>
                <strong>
                  {result.isBroken
                    ? 'The answers are different.'
                    : 'It got that one right. Try another input.'}
                </strong>
              </p>
              <dl>
                <dt>Input</dt>
                <dd>{result.input}</dd>
                <dt>Right answer</dt>
                <dd>{result.right}</dd>
                <dt>This code gives</dt>
                <dd>{result.got}</dd>
              </dl>
            </Outcome>
          )}
          {stage === 'done' && (
            <div ref={why}>
              <h3>What went wrong</h3>
              <p>
                <Rich>{bug.why}</Rich>
              </p>
            </div>
          )}
        </div>
        {stage === 'done' && (
          <>
            <h3>Fixed</h3>
            <Snippet code={plainCode(bug[language].fixed)} language={language} label="Fixed code" />
            <p>
              Read more: <Link href={bug.read.path}>{bug.read.title}</Link>
            </p>
            {onNext && (
              <Buttons>
                <button type="button" style={primary} onClick={onNext}>
                  Next bug
                </button>
              </Buttons>
            )}
          </>
        )}
      </div>
    </Work>
  );
};

const answers = (['Easy', 'Medium', 'Hard'] as const).map((level) => ({
  id: `${level.toLowerCase()}-bugs`,
  name: `${level} bugs`,
  items: bugs
    .filter((bug) => bug.level === level)
    .map((bug) => {
      const input = readInput(bug, bug.breaks);
      return {
        id: bug.id,
        name: bug.name,
        label: level,
        body: (
          <>
            <p>
              <Rich>{bug.task}</Rich>
            </p>
            {(['python', 'javascript'] as const).map((language) => (
              <React.Fragment key={language}>
                <p>{languageNames[language]}, with the bug:</p>
                <Snippet code={plainCode(bug[language].broken)} language={language} />
              </React.Fragment>
            ))}
            <p>
              Breaks on <Rich>{`\`${tryInput(bug, bug.breaks).input}\``}</Rich>. It should give{' '}
              <Rich>{`\`${runVersion(bug, 'fixed', input)}\``}</Rich>.
            </p>
            <p>
              <Rich>{bug.why}</Rich>
            </p>
            {(['python', 'javascript'] as const).map((language) => (
              <React.Fragment key={language}>
                <p>{languageNames[language]}, fixed:</p>
                <Snippet code={plainCode(bug[language].fixed)} language={language} />
              </React.Fragment>
            ))}
          </>
        ),
      };
    }),
}));

export default function EdgeCasePractice() {
  const [id, setId] = useLinkedChoice(bugIds, bugIds[0]);
  const [language, setLanguage] = React.useState<Language>('python');
  const [solved, setSolved] = useSaved('skilled.find-the-bug.v1', [], readIds(bugIds));
  const title = React.useRef<HTMLHeadingElement>(null);
  const at = bugIds.indexOf(id);
  const bug = bugs[at];

  React.useEffect(() => {
    const saved = readLanguage('localStorage', LANGUAGE_KEY)?.toLowerCase();
    if (saved === 'javascript' || saved === 'typescript') setLanguage('javascript');
  }, []);

  return (
    <>
      <ToolPanel aria-labelledby="bug-title">
        <h2 id="bug-title" ref={title} tabIndex={-1} style={{ outline: 'none' }}>
          {at + 1}. {bug.name}
        </h2>
        <p>
          {bug.level}. {solved.length} of {bugs.length} solved.
        </p>
        <Picker role="group" aria-label="Bugs">
          {bugs.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === id}
              aria-label={`${index + 1}. ${item.name}${solved.includes(item.id) ? ', solved' : ''}`}
              data-solved={solved.includes(item.id)}
              onClick={() => setId(item.id)}
            >
              {index + 1}
            </button>
          ))}
        </Picker>
        <Buttons role="group" aria-label="Code language">
          {(['python', 'javascript'] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === language}
              onClick={() => setLanguage(item)}
            >
              {languageNames[item]}
            </button>
          ))}
        </Buttons>
        <Round
          key={id}
          bug={bug}
          language={language}
          onSolve={() => !solved.includes(id) && setSolved([...solved, id])}
          onNext={
            at + 1 < bugs.length
              ? () => {
                  setId(bugIds[at + 1]);
                  title.current?.focus({ preventScroll: true });
                  title.current?.scrollIntoView?.({ block: 'start' });
                }
              : undefined
          }
        />
      </ToolPanel>
      <AnswerList
        title={`All ${bugs.length} bugs and their fixes`}
        intro="Every function here looks right and passes an ordinary example. Read the code, guess the input that breaks it, then check."
        groups={answers}
      />
    </>
  );
}
