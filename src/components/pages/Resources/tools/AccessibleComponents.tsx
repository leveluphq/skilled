import * as React from 'react';
import styled from 'styled-components';
import { reactQuestions } from 'utils/shared/reactQuestions';
import { headingId } from 'utils/shared/headings';
import { Buttons, ToolPanel } from '../styles';
import { Rich } from './Snippet';
import { readIds, useSaved } from './useSaved';
import { useLinkedChoice } from './Visualizer';
import Accordion from './reactQuestions/Accordion';
import Autocomplete from './reactQuestions/Autocomplete';
import FileExplorer from './reactQuestions/FileExplorer';
import Modal from './reactQuestions/Modal';
import StarRating from './reactQuestions/StarRating';
import Stopwatch from './reactQuestions/Stopwatch';
import Tabs from './reactQuestions/Tabs';
import TicTacToe from './reactQuestions/TicTacToe';
import TodoList from './reactQuestions/TodoList';
import UserTable from './reactQuestions/UserTable';

/** The finished components. The article shows the code of each one. */
const demos: Record<string, React.ComponentType> = {
  stopwatch: Stopwatch,
  'todo-list': TodoList,
  accordion: Accordion,
  'star-rating': StarRating,
  tabs: Tabs,
  modal: Modal,
  'file-explorer': FileExplorer,
  'tic-tac-toe': TicTacToe,
  'sortable-table': UserTable,
  autocomplete: Autocomplete,
};
const ids = reactQuestions.map(({ id }) => id);

const Picker = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
  && button {
    padding: 8px 14px;
    font-size: 14px;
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

const Question = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 32px;
  align-items: start;
  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
  p,
  li {
    font-size: 16px;
    line-height: 1.75;
  }
  summary {
    font-size: 16px;
  }
  details {
    margin-top: 8px;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

/** Plain styles, so the solutions themselves need no CSS. */
const Demo = styled.div`
  min-height: 240px;
  padding: 18px;
  border: 1px dashed rgba(255, 255, 255, 0.35);
  border-radius: 8px;
  background: ${({ theme }) => theme.color.backgroundPrimary};
  overflow-x: auto;
  && button {
    margin: 4px 8px 4px 0;
    background: ${({ theme }) => theme.color.backgroundSecondary};
  }
  && ul {
    margin: 8px 0;
    padding-left: 18px;
    list-style: none;
  }
  h3 {
    margin: 0;
  }
  li label {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-right: 12px;
    font-size: 16px;
  }
  table {
    margin-top: 12px;
    border-collapse: collapse;
  }
  th,
  td {
    padding: 6px 14px 6px 0;
    border-bottom: 1px solid ${({ theme }) => theme.color.border};
    text-align: left;
  }
  [role='timer'] {
    font-size: 28px;
    font-variant-numeric: tabular-nums;
  }
  [aria-label='Rating'] button {
    min-width: 44px;
    margin: 0;
    padding: 0;
    border-color: transparent;
    background: none;
    color: ${({ theme }) => theme.color.brand};
    font-size: 30px;
  }
  && [role='tab'][aria-selected='true'] {
    border-color: ${({ theme }) => theme.color.brand};
    color: ${({ theme }) => theme.color.brand};
  }
  [role='tabpanel'] {
    padding: 14px 0;
  }
  && [role='listbox'] {
    margin: 0;
    padding: 0;
  }
  && [role='option'] {
    min-height: 44px;
    padding: 8px 12px;
    cursor: pointer;
  }
  [role='option'][aria-selected='true'],
  [role='option']:hover {
    background: rgba(238, 214, 57, 0.2);
  }
  dialog {
    max-width: min(420px, calc(100vw - 32px));
    padding: 24px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 8px;
    background: ${({ theme }) => theme.color.backgroundSecondary};
    color: ${({ theme }) => theme.color.textPrimary};
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.65);
  }
`;

const List = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((item) => (
      <li key={item}>
        <Rich>{item}</Rich>
      </li>
    ))}
  </ul>
);

export default function AccessibleComponents() {
  const [id, setId] = useLinkedChoice(ids, ids[0]);
  const [solved, setSolved] = useSaved<string[]>('skilled.react-questions.v1', [], readIds(ids));
  const question = reactQuestions.find((item) => item.id === id)!;
  const Finished = demos[id];
  const isSolved = solved.includes(id);

  return (
    <ToolPanel aria-labelledby="react-title">
      <h2 id="react-title">
        {ids.indexOf(id) + 1}. {question.name}
      </h2>
      <Picker role="group" aria-label="Questions">
        {reactQuestions.map(({ id: itemId, name }) => (
          <button
            key={itemId}
            type="button"
            aria-pressed={itemId === id}
            data-solved={solved.includes(itemId)}
            onClick={() => setId(itemId)}
          >
            {name}
            {solved.includes(itemId) && ' ✓'}
          </button>
        ))}
      </Picker>
      <Question>
        <div>
          <p>
            {question.level}, about {question.minutes} minutes. {question.task}
          </p>
          <h3>What it has to do</h3>
          <List items={question.requirements} />
          <details key={`${id}-checks`}>
            <summary>What the interviewer looks for</summary>
            <List items={question.checks} />
          </details>
          <details key={`${id}-follow-ups`}>
            <summary>Follow-up questions</summary>
            {question.followUps.map(({ ask, answer }) => (
              <p key={ask}>
                <strong>{ask}</strong> <Rich>{answer}</Rich>
              </p>
            ))}
          </details>
        </div>
        <div>
          <h3>The finished component. Try it.</h3>
          <Demo>
            <Finished key={id} />
          </Demo>
          <p>
            Build it yourself first. Then{' '}
            <a href={`#${headingId(`${question.name} in React`)}`}>compare it with our solution</a>.
          </p>
          <Buttons>
            <button
              type="button"
              aria-pressed={isSolved}
              onClick={() =>
                setSolved(isSolved ? solved.filter((item) => item !== id) : [...solved, id])
              }
            >
              {isSolved ? 'Built it ✓' : 'I built this one'}
            </button>
          </Buttons>
          <p>
            {solved.length} of {ids.length} built.
          </p>
        </div>
      </Question>
    </ToolPanel>
  );
}
