import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import course from 'content/resources/course.json';
import list from 'content/resources/problems.json';
import { Controls, PrintActions } from './styles';
import { readIds, useSaved } from './tools/useSaved';

interface Problem {
  title: string;
  leetcode?: number;
  /** Needs a paid LeetCode account. */
  premium?: boolean;
  level: string;
  topics: string[];
  /** Our page that solves it. */
  solution?: string;
  idea: string;
}
const problems: Problem[] = list;
/** How many to show before someone picks a topic or asks for all of them. */
const START = 20;
const levels = ['Easy', 'Medium', 'Hard'];
const topics = Array.from(new Set(problems.flatMap((problem) => problem.topics)));
const topicName = (slug: string) => course.categories.find((item) => item.slug === slug)!.title;

const idOf = ({ leetcode, title }: Problem) => String(leetcode || title);
const readDone = readIds(problems.map(idOf));
/** LeetCode's own address for a problem: "Pow(x, n)" is at powx-n. */
export const leetcodeUrl = (title: string) =>
  `https://leetcode.com/problems/${title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/[ -]+/g, '-')}/`;

const withCode = (text: string) =>
  text.split('`').map((part, at) => (at % 2 ? <code key={at}>{part}</code> : part));

const Filters = styled(Controls)`
  label {
    font-size: 14px;
  }
  select {
    display: block;
    width: 100%;
    min-height: 44px;
    margin-top: 6px;
    padding: 10px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
    background: ${({ theme }) => theme.color.backgroundPrimary};
    color: ${({ theme }) => theme.color.textPrimary};
    font: inherit;
  }
`;
const Problems = styled.ol`
  && {
    margin: 20px 0 32px;
    padding: 0;
    list-style: none;
  }
  && li {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    margin: 0;
    padding: 10px 0 6px;
    border-top: 1px solid ${({ theme }) => theme.color.border};
  }
  && li[hidden] {
    display: none;
  }
  li > label {
    display: flex;
    width: 44px;
    height: 32px;
    align-items: center;
    cursor: pointer;
  }
  input {
    width: 20px;
    height: 20px;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  && p,
  && details {
    margin: 0;
    padding: 0;
    border: 0;
    font-size: 14px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  && summary {
    display: inline-block;
    min-height: 0;
    padding: 6px 12px 6px 0;
    font-weight: 400;
    cursor: pointer;
  }
  summary::before {
    content: '+ ';
  }
  details[open] summary::before {
    content: '– ';
  }
  li[data-done] a {
    opacity: 0.6;
  }
`;

/** Every problem in the topic pages, with a tick for the ones this reader has done. */
const ProblemList = () => {
  const [done, setDone] = useSaved<string[]>('skilled-problems-done', [], readDone);
  const [topic, setTopic] = React.useState('');
  const [level, setLevel] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const shown = problems.filter(
    (problem) =>
      (!topic || problem.topics.includes(topic)) &&
      (!level || problem.level === level) &&
      (!status || done.includes(idOf(problem)) === (status === 'done')),
  );
  const isShort = !isOpen && !topic && !level && !status;
  const toggle = (id: string) =>
    setDone(done.includes(id) ? done.filter((item) => item !== id) : [...done, id]);
  return (
    <>
      <Filters>
        <label>
          Topic
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">All topics</option>
            {topics.map((slug) => (
              <option key={slug} value={slug}>
                {topicName(slug)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Level
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="">Any level</option>
            {levels.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Show
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Done and not done</option>
            <option value="open">Not done yet</option>
            <option value="done">Done</option>
          </select>
        </label>
      </Filters>
      <p role="status">
        {shown.length} {shown.length === 1 ? 'problem' : 'problems'}. You have done {done.length} of{' '}
        {problems.length}.
      </p>
      <Problems>
        {shown.map((problem, at) => {
          const id = idOf(problem);
          const isDone = done.includes(id);
          const onLeetCode = problem.leetcode && `LeetCode ${problem.leetcode}`;
          return (
            <li key={id} data-done={isDone || undefined} hidden={isShort && at >= START}>
              <label>
                <input
                  type="checkbox"
                  checked={isDone}
                  aria-label={`Done: ${problem.title}`}
                  onChange={() => toggle(id)}
                />
              </label>
              <div>
                {problem.solution ? (
                  <Link href={problem.solution}>
                    <a>{problem.title}</a>
                  </Link>
                ) : (
                  <a href={leetcodeUrl(problem.title)}>{problem.title}</a>
                )}
                <p>
                  {[
                    problem.level,
                    onLeetCode && problem.solution ? (
                      <a key="leetcode" href={leetcodeUrl(problem.title)}>
                        {onLeetCode}
                      </a>
                    ) : (
                      onLeetCode
                    ),
                    problem.premium && 'needs a paid LeetCode account',
                    problem.solution && 'solved here step by step',
                    !topic && problem.topics.map(topicName).join(', '),
                  ]
                    .filter(Boolean)
                    .map((part, at) => (
                      <React.Fragment key={at}>
                        {at > 0 && ' · '}
                        {part}
                      </React.Fragment>
                    ))}
                </p>
                <details>
                  <summary>Hint</summary>
                  {withCode(problem.idea)}
                </details>
              </div>
            </li>
          );
        })}
      </Problems>
      {isShort && (
        <PrintActions>
          <button onClick={() => setIsOpen(true)}>Show all {problems.length} problems</button>
        </PrintActions>
      )}
    </>
  );
};

export default ProblemList;
