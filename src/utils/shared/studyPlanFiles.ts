import {
  addDays,
  checkPlanOptions,
  daysBetween,
  defaultPlanOptions,
  planTopics,
  PlanOptions,
  PlanTask,
  StudyPlan,
} from './studyPlan';

export const planStorageKey = 'skilled.study-plan.v2';
const oldStorageKey = 'skilled.study-plan.v1';

export interface SavedPlan {
  options: PlanOptions;
  /** The ids of the tasks that are ticked. */
  done: string[];
}

/** What a topic in the first version of the planner is called now. */
const oldTopics: Record<string, { learn?: string; practice?: string }> = {
  complexity: { learn: 'read:big-o', practice: 'read:big-o' },
  arrays: { learn: 'read:/topics/arrays', practice: 'solve:1' },
  pointers: { learn: 'read:/patterns/two-pointers', practice: 'solve:121' },
  windows: { learn: 'read:/patterns/sliding-window' },
  prefix: { learn: 'read:/patterns/prefix-sums' },
  search: { learn: 'read:/patterns/binary-search', practice: 'solve:278' },
  lists: { learn: 'read:/topics/linked-lists', practice: 'solve:206' },
  stacks: { learn: 'read:/topics/stacks-and-queues', practice: 'solve:20' },
  trees: { learn: 'read:/topics/trees', practice: 'solve:104' },
  graphs: { learn: 'read:/guides/bfs-vs-dfs', practice: 'solve:200' },
  backtracking: { learn: 'read:/patterns/backtracking', practice: 'solve:46' },
  dp: { learn: 'read:/patterns/dynamic-programming', practice: 'solve:198' },
  heaps: { learn: 'read:/patterns/heaps-and-priority-queues' },
  'js-language': { learn: 'read:/interview-prep/javascript', practice: 'solve:array-methods' },
  promises: { practice: 'solve:promise' },
  events: { practice: 'solve:event-emitter' },
  this: { practice: 'solve:this' },
};
const oldTracks: Record<string, string[]> = {
  balanced: planTopics.map(({ id }) => id).filter((id) => id !== 'javascript'),
  foundations: ['arrays', 'pointers', 'stacks', 'search', 'lists', 'trees', 'graphs'],
  javascript: ['arrays', 'javascript'],
};

/** Turns a plan from the first version into one we can show, ticks included. */
const readOldPlan = (raw: string, today: string): SavedPlan | null => {
  const { options, completed } = JSON.parse(raw);
  const keep = oldTracks[options.track];
  if (!keep || !Number.isInteger(options.days)) return null;
  const done = (Array.isArray(completed) ? completed : []).flatMap((id) => {
    // Such as balanced-14-60-3-arrays-learn.
    const [, topic, kind] = /^\w+-\d+-\d+-\d+-(.+)-(learn|practice)$/.exec(String(id)) || [];
    return oldTopics[topic]?.[kind as 'learn' | 'practice'] || [];
  });
  return {
    options: checkPlanOptions({
      ...defaultPlanOptions,
      start: today,
      // It counted study days, and we study six days a week by default.
      days: Math.ceil((options.days * 7) / 6),
      hoursPerWeek: (options.minutes * 6) / 60,
      language: options.track === 'javascript' ? 'javascript' : 'python',
      skip: planTopics.map(({ id }) => id).filter((id) => !keep.includes(id)),
    }),
    done: Array.from(new Set(done)),
  };
};

/** What this browser saved, or null. A broken entry counts as nothing saved. */
export const readSavedPlan = (
  read: (key: string) => string | null,
  today: string,
): SavedPlan | null => {
  try {
    const raw = read(planStorageKey);
    if (raw) {
      const { options, done } = JSON.parse(raw);
      return {
        options: checkPlanOptions(options),
        done: Array.isArray(done) ? done.filter((id) => typeof id === 'string') : [],
      };
    }
    const old = read(oldStorageKey);
    return old ? readOldPlan(old, today) : null;
  } catch {
    return null;
  }
};

/**
 * Changes a plan. Once it has been running for a day, it starts again from
 * today and leaves out what is done, so nothing is planned in the past.
 */
export const changePlan = (
  { options, done }: SavedPlan,
  changes: Partial<PlanOptions>,
  today: string,
): SavedPlan => {
  const interview = addDays(options.start, options.days);
  if (options.start >= today) return { options: { ...options, ...changes }, done };
  return {
    options: {
      ...options,
      days: daysBetween(today, interview),
      ...changes,
      start: today,
      finished: [...options.finished, ...done.filter((id) => /^(read|solve):/.test(id))],
    },
    done: [],
  };
};

export const taskLabel = ({ kind, title, problem }: PlanTask) =>
  [
    kind === 'redo' ? `Redo ${title}` : title,
    problem && /^\d+$/.test(problem.id) ? `(LeetCode ${problem.id})` : '',
  ]
    .filter(Boolean)
    .join(' ');

export const leetcodeUrl = (name: string) =>
  `https://leetcode.com/problems/${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}/`;

export const taskUrl = ({ path, problem }: PlanTask, origin = '') =>
  path ? `${origin}${path}` : problem && leetcodeUrl(problem.name);

const escapeText = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
/** A calendar line can hold 75 bytes. Longer ones carry on after a space. */
const fold = (line: string) => line.replace(/(.{72})(?=.)/g, '$1\r\n ');

/** One event for each study day, in the reader's own time zone, wherever that is. */
export const planCalendar = (plan: StudyPlan, time: string, origin: string, now: Date) => {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const compact = (date: string) => date.replace(/-/g, '');
  const interview = addDays(plan.options.start, plan.options.days);
  const events = plan.days.map((day) => [
    'BEGIN:VEVENT',
    `UID:study-${day.date}@skilled.dev`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${compact(day.date)}T${time.replace(':', '')}00`,
    `DURATION:PT${day.minutes}M`,
    `SUMMARY:${escapeText(`Interview prep: ${day.title}`)}`,
    `DESCRIPTION:${escapeText(
      day.tasks
        .map((task) =>
          [`${taskLabel(task)}, ${task.minutes} min`, taskUrl(task, origin)]
            .filter(Boolean)
            .join('\n'),
        )
        .join('\n\n'),
    )}`,
    'END:VEVENT',
  ]);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Skilled.dev//Study plan//EN',
    ...events.flat(),
    'BEGIN:VEVENT',
    `UID:interview-${interview}@skilled.dev`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(interview)}`,
    'SUMMARY:Coding interview',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
};
