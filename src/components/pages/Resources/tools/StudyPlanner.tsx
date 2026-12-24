import * as React from 'react';
import Link from 'next/link';
import styled, { createGlobalStyle } from 'styled-components';
import { site } from 'utils/shared/site';
import {
  PlanDay,
  PlanLevel,
  PlanOptions,
  PlanProblem,
  PlanTask,
  StudyPlan,
  addDays,
  buildStudyPlan,
  defaultPlanOptions,
  isDate,
  daysBetween,
  planLanguages,
  planLevels,
  planLimits,
  planTopics,
} from 'utils/shared/studyPlan';
import {
  SavedPlan,
  changePlan,
  leetcodeUrl,
  planCalendar,
  planStorageKey,
  readSavedPlan,
} from 'utils/shared/studyPlanFiles';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import { AnswerList } from './AnswerList';

const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const kindNames = { read: 'Read: ', solve: 'Solve: ', redo: 'Redo: ', mock: '', rest: '' };
const taskName = ({ kind, title }: PlanTask) => `${kindNames[kind]}${title}`;

const showDate = (date: string) => {
  const day = new Date(`${date}T00:00:00Z`);
  return `${weekdayNames[day.getUTCDay()]}, ${monthNames[day.getUTCMonth()]} ${day.getUTCDate()}`;
};
/** Today where the reader is, not in Greenwich. */
const localToday = () => {
  const now = new Date();
  return addDays(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
    now.getDate() - 1,
  );
};
const count = (many: number, thing: string) => `${many} ${thing}${many === 1 ? '' : 's'}`;

/** On paper there is only the plan. */
const PrintOnlyThePlan = createGlobalStyle`
  @media print {
    main article,
    main aside {
      display: none !important;
    }
  }
`;

const Form = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: 18px 24px;
  align-items: start;
  @media print {
    display: none;
  }
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }
  fieldset.wide {
    grid-column: 1 / -1;
  }
  legend {
    padding: 0;
    margin-bottom: 6px;
  }
  small {
    display: block;
    font-size: 13px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  && button {
    padding: 8px 14px;
    font-size: 14px;
  }
  && button[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.color.brand};
    background: rgba(238, 214, 57, 0.14);
    color: ${({ theme }) => theme.color.textPrimary};
  }
  && button[aria-pressed='false'] {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media print {
    display: none;
  }
`;

const Summary = styled.div`
  margin: 24px 0 18px;
  padding-top: 18px;
  border-top: 1px solid ${({ theme }) => theme.color.border};
  p {
    font-size: 16px;
  }
  progress {
    display: block;
    width: 100%;
    height: 10px;
    accent-color: ${({ theme }) => theme.color.brand};
  }
  @media print {
    progress {
      display: none;
    }
  }
`;

const Day = styled.section`
  margin: 14px 0;
  padding: 4px 18px 10px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  &[data-today='true'] {
    border-color: ${({ theme }) => theme.color.brand};
  }
  h4 {
    margin: 10px 0 6px;
    font-size: 17px;
    line-height: 1.6;
  }
  h4 span {
    display: block;
    font-size: 13px;
    font-weight: 400;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: start;
    margin: 0;
    padding: 6px 0;
    border-top: 1px solid ${({ theme }) => theme.color.border};
    font-size: 15px;
    line-height: 1.6;
  }
  li > label {
    display: flex;
    align-items: center;
    width: 44px;
    height: 44px;
    cursor: pointer;
  }
  li > div {
    padding: 10px 0 6px;
  }
  li > span {
    padding: 11px 0 0 12px;
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  li[data-done='true'] a,
  li[data-done='true'] strong {
    text-decoration: line-through;
    opacity: 0.65;
  }
  input {
    width: 20px;
    height: 20px;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  small {
    display: block;
    font-size: 14px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media print {
    /* Twice, to beat the page's own print rule for sections. */
    && {
      break-inside: avoid;
    }
    margin: 0 0 8px;
    padding: 0 10px;
    border-color: #999;
    li {
      padding: 0;
      border-color: #ccc;
    }
    li > label {
      height: 32px;
    }
    li > div,
    li > span {
      padding-top: 4px;
      padding-bottom: 2px;
    }
    a {
      text-decoration: none;
    }
    small a {
      display: none;
    }
  }
`;

const Week = styled.div`
  &[data-shown='false'] {
    display: none;
  }
  @media print {
    && {
      display: block;
    }
  }
`;

const TaskLinks = ({ task, language }: { task: PlanTask; language: string }) => {
  const { problem, path } = task;
  const number = problem && /^\d+$/.test(problem.id);
  const name = taskName(task);
  return (
    <div>
      {path ? (
        <Link href={path}>{name}</Link>
      ) : problem ? (
        <a href={leetcodeUrl(problem.name)}>{name}</a>
      ) : (
        <strong>{name}</strong>
      )}
      {problem && (
        <small>
          {number && `LeetCode ${problem.id}. `}
          {problem.level}.{' '}
          {number && problem.lesson && (
            <Link href={`/course/${problem.lesson}/walkthrough#${language}`}>Solution</Link>
          )}
        </small>
      )}
      <small>{task.note}</small>
    </div>
  );
};

const DayCard = ({
  day,
  at,
  today,
  language,
  done,
  onTick,
}: {
  day: PlanDay;
  at: number;
  today: string;
  language: string;
  done: string[];
  onTick: (id: string) => void;
}) => (
  <Day data-today={day.date === today} aria-labelledby={`day-${at + 1}`}>
    <h4 id={`day-${at + 1}`}>
      <span>
        {/* Before the browser says what today is, the days only have numbers. */}
        {today
          ? `${day.date === today ? 'Today, ' : ''}${showDate(day.date)}`
          : `Day ${at + 1}`}, {day.minutes} minutes
      </span>
      {day.title}
    </h4>
    <ul>
      {day.tasks.map((task) => (
        <li key={task.id} data-done={done.includes(task.id)}>
          <label>
            <input
              type="checkbox"
              aria-label={`${taskName(task)}, done`}
              checked={done.includes(task.id)}
              onChange={() => onTick(task.id)}
            />
          </label>
          <TaskLinks task={task} language={language} />
          <span>{task.minutes} min</span>
        </li>
      ))}
    </ul>
  </Day>
);

const problemList = (problems: PlanProblem[]) => (
  <ul>
    {problems.map((problem) => (
      <li key={problem.id}>
        {problem.lesson || problem.path ? (
          <Link href={problem.lesson ? `/course/${problem.lesson}` : problem.path!}>
            {problem.name}
          </Link>
        ) : (
          <a href={leetcodeUrl(problem.name)}>{problem.name}</a>
        )}
        {/^\d+$/.test(problem.id) && `, LeetCode ${problem.id}`}, {problem.level}. {problem.why}
      </li>
    ))}
  </ul>
);
const allProblems = [
  {
    id: 'problems-by-topic',
    name: 'In the order to learn them',
    items: planTopics.map(({ id, name, problems, more }) => ({
      id,
      name,
      label: `${problems.length} problems`,
      body: (
        <>
          {problemList(problems)}
          <p>
            <Link href={more}>{`More on ${name.toLowerCase()}`}</Link>
          </p>
        </>
      ),
    })),
  },
];
const problemCount = planTopics.reduce((sum, { problems }) => sum + problems.length, 0);

const start: { saved: SavedPlan; plan: StudyPlan } = {
  saved: { options: defaultPlanOptions, done: [] },
  plan: buildStudyPlan(defaultPlanOptions),
};

export default function StudyPlanner() {
  const [{ saved, plan }, setState] = React.useState(start);
  const [today, setToday] = React.useState('');
  const [week, setWeek] = React.useState(1);
  const [hours, setHours] = React.useState(String(defaultPlanOptions.hoursPerWeek));
  const [time, setTime] = React.useState('18:00');
  const [error, setError] = React.useState('');
  const { options, done } = saved;
  const interview = addDays(options.start, options.days);

  /** Shows a plan, opened at the week that today is in. */
  const show = (next: SavedPlan, now: string) => {
    const nextPlan = buildStudyPlan(next.options);
    setState({ saved: next, plan: nextPlan });
    setWeek(
      (nextPlan.days.find(({ date }) => date >= now) || nextPlan.days[nextPlan.days.length - 1])
        .week,
    );
  };
  const save = (next: SavedPlan) => {
    try {
      window.localStorage.setItem(planStorageKey, JSON.stringify(next));
    } catch {
      setError("This browser can't save your ticks. Print the plan or download the calendar.");
    }
  };

  React.useEffect(() => {
    const now = localToday();
    let stored: SavedPlan | null = null;
    try {
      stored = readSavedPlan((key) => window.localStorage.getItem(key), now);
    } catch {
      // Storage is off. The planner works without it.
    }
    setToday(now);
    show(stored || { options: { ...defaultPlanOptions, start: now }, done: [] }, now);
    if (stored) setHours(String(stored.options.hoursPerWeek));
  }, []);

  const change = (changes: Partial<PlanOptions>) => {
    try {
      const next = changePlan(saved, changes, today);
      show(next, today);
      setError('');
      save(next);
    } catch (problem) {
      // The plan on the page stays as it was.
      setError((problem as Error).message);
    }
  };
  const tick = (id: string) => {
    const next = {
      options,
      done: done.includes(id) ? done.filter((item) => item !== id) : [...done, id],
    };
    setState({ saved: next, plan });
    save(next);
  };
  const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

  const download = () => {
    const file = new Blob([planCalendar(plan, time, site.origin, new Date())], {
      type: 'text/calendar;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'coding-interview-study-plan.ics';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const tasks = plan.days.flatMap((day) => day.tasks);
  const doneHere = tasks.filter(({ id }) => done.includes(id)).length;
  const late = today
    ? plan.days
        .filter(({ date }) => date < today)
        .flatMap((day) => day.tasks)
        .filter(({ id, kind }) => !done.includes(id) && (kind === 'read' || kind === 'solve'))
        .length
    : 0;
  const isOver = Boolean(today) && interview <= today;
  const solvedBefore = options.finished.filter((id) => id.startsWith('solve:')).length;
  const mocks = tasks.filter(({ kind }) => kind === 'mock').length;
  const weeks = Array.from(new Set(plan.days.map((day) => day.week)));

  return (
    <>
      <PrintOnlyThePlan />
      <ToolPanel aria-labelledby="planner-title">
        <h2 id="planner-title">Your study plan</h2>
        <Form>
          <fieldset className="wide">
            <legend>How long until your interview?</legend>
            <Chips>
              {[1, 2, 3, 4, 6, 8, 12].map((many) => (
                <button
                  key={many}
                  type="button"
                  aria-pressed={options.days === many * 7}
                  onClick={() => change({ start: today, days: many * 7 })}
                >
                  {count(many, 'week')}
                </button>
              ))}
            </Chips>
          </fieldset>
          <label>
            Or pick the date
            <input
              type="date"
              value={today ? interview : ''}
              min={today && addDays(today, 1)}
              max={today && addDays(today, planLimits.days)}
              onChange={({ target }) => {
                if (isDate(target.value))
                  change({
                    days: daysBetween(options.start < today ? today : options.start, target.value),
                  });
              }}
            />
          </label>
          <label>
            Hours a week
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={planLimits.hours}
              value={hours}
              onChange={({ target }) => {
                setHours(target.value);
                change({ hoursPerWeek: Number(target.value) });
              }}
            />
          </label>
          <label>
            Where you are now
            <select
              value={options.level}
              onChange={({ target }) => change({ level: target.value as PlanLevel })}
            >
              {Object.entries(planLevels).map(([id, { name }]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <small>{planLevels[options.level].help}.</small>
          </label>
          <label>
            Language
            <select
              value={options.language}
              onChange={({ target }) => change({ language: target.value })}
            >
              {planLanguages.map((id) => (
                <option key={id} value={id}>
                  {programmingLanguageLabel(id)}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="wide">
            <legend>Days you can study</legend>
            <Chips>
              {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={options.weekdays.includes(day)}
                  onClick={() => change({ weekdays: toggle(options.weekdays, day) })}
                >
                  {weekdayNames[day]}
                </button>
              ))}
            </Chips>
          </fieldset>
          <fieldset className="wide">
            <legend>Topics. Switch off the ones you know, or won&apos;t be asked.</legend>
            <Chips>
              {planTopics.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={!options.skip.includes(id)}
                  onClick={() => change({ skip: toggle(options.skip, id) })}
                >
                  {name}
                </button>
              ))}
            </Chips>
          </fieldset>
        </Form>
        {error && <ErrorText role="alert">{error}</ErrorText>}

        <Summary>
          <p aria-live="polite">
            <strong>
              {count(plan.days.length, 'study day')}, {count(plan.problems.length, 'problem')},{' '}
              {count(mocks, 'mock interview')}.
            </strong>{' '}
            {today && `Your interview is on ${showDate(interview)}. `}
            {solvedBefore > 0 && `You solved ${count(solvedBefore, 'problem')} before this plan. `}
            {plan.missing.length > 0 &&
              `There isn't time for ${plan.missing
                .map(({ name }) => name.toLowerCase())
                .join(', ')}. Add hours or days, or switch off a topic you know.`}
          </p>
          <progress value={doneHere} max={tasks.length} aria-label="Tasks done" />
          <p>
            {doneHere} of {tasks.length} done. Your ticks are saved in this browser.
          </p>
          {isOver ? (
            <p role="status">Your interview date has passed. Pick a new one to plan again.</p>
          ) : (
            late > 0 && (
              <div className="print-controls">
                <p role="status">
                  {count(late, 'task')} from earlier days {late === 1 ? "isn't" : "aren't"} ticked.
                  Plan again from today, and what you finished is left out.
                </p>
                <Buttons>
                  <button type="button" onClick={() => change({})}>
                    Plan again from today
                  </button>
                </Buttons>
              </div>
            )
          )}
        </Summary>

        <Chips role="group" aria-label="Week to show">
          {weeks.map((number) => (
            <button
              key={number}
              type="button"
              aria-pressed={number === week}
              onClick={() => setWeek(number)}
            >
              Week {number}
            </button>
          ))}
        </Chips>
        {weeks.map((number) => (
          <Week key={number} data-shown={number === week}>
            <h3>Week {number}</h3>
            {plan.days.map(
              (day, at) =>
                day.week === number && (
                  <DayCard
                    key={day.date}
                    day={day}
                    at={at}
                    today={today}
                    language={options.language}
                    done={done}
                    onTick={tick}
                  />
                ),
            )}
          </Week>
        ))}
        <div className="print-controls">
          <h3>Take it with you</h3>
          <label style={{ maxWidth: 260 }}>
            Study starts at
            <input
              type="time"
              value={time}
              onChange={({ target }) => target.value && setTime(target.value)}
            />
          </label>
          <Buttons style={{ marginTop: 14 }}>
            <button type="button" onClick={download}>
              Download the calendar (.ics)
            </button>
            <button type="button" onClick={() => window.print()}>
              Print the plan
            </button>
            <button
              type="button"
              disabled={!done.length}
              onClick={() => {
                const next = { options, done: [] };
                setState({ saved: next, plan });
                save(next);
              }}
            >
              Clear the ticks
            </button>
          </Buttons>
        </div>
      </ToolPanel>
      <AnswerList
        title={`The ${problemCount} problems it picks from`}
        intro="A short plan takes the first few of each topic. A long one takes them all."
        groups={allProblems}
      />
    </>
  );
}
