import fs from 'fs';
import path from 'path';
import { publicPaths } from 'utils/server/discovery';
import { headingId } from '../headings';
import {
  PlanLevel,
  PlanOptions,
  addDays,
  buildStudyPlan,
  daysBetween,
  defaultPlanOptions,
  planLanguages,
  planLevels,
  planTopics,
} from '../studyPlan';
import { changePlan, planCalendar, planStorageKey, readSavedPlan } from '../studyPlanFiles';

const plan = (options: Partial<PlanOptions> = {}) =>
  buildStudyPlan({ ...defaultPlanOptions, ...options });
const levels = Object.keys(planLevels) as PlanLevel[];
const everyDay = [0, 1, 2, 3, 4, 5, 6];

describe('the plan', () => {
  it('fits the days, reads before solving, and solves before redoing', () => {
    for (const level of levels)
      for (const days of [1, 3, 7, 14, 21, 30, 60, 90, 180])
        for (const hoursPerWeek of [2, 5, 10, 20, 40])
          for (const weekdays of [[1, 2, 3, 4, 5, 6], [6], [0, 6], everyDay]) {
            if (days < 7 && weekdays.length < 7) continue;
            const built = plan({ level, days, hoursPerWeek, weekdays });
            const daily = (hoursPerWeek * 60) / weekdays.length;
            const seen = new Set<string>();
            expect(built.days.length).toBeGreaterThan(0);
            for (const day of built.days) {
              expect(daysBetween(defaultPlanOptions.start, day.date)).toBeLessThan(days);
              expect(day.tasks.length).toBeGreaterThan(0);
              expect(day.minutes).toBe(day.tasks.reduce((sum, { minutes }) => sum + minutes, 0));
              // A day never runs over by more than one task, and only a very short day does.
              expect(day.minutes).toBeLessThanOrEqual(Math.max(daily + 15, 60));
              for (const task of day.tasks) {
                expect(seen.has(task.id)).toBe(false);
                if (task.kind === 'redo') expect(seen).toContain(`solve:${task.problem!.id}`);
                seen.add(task.id);
              }
            }
            const topics = planTopics.filter(({ id }) => !built.options.skip.includes(id));
            const solved = topics.filter(({ problems }) =>
              problems.some(({ id }) => seen.has(`solve:${id}`)),
            );
            expect([...solved, ...built.missing]).toHaveLength(topics.length);
            expect(built.problems.every(({ id }) => seen.has(`solve:${id}`))).toBe(true);
          }
  });

  it('gives someone with three weeks a full plan', () => {
    const { days, problems, missing } = plan();
    const tasks = days.flatMap((day) => day.tasks);
    expect(days).toHaveLength(18);
    expect(problems).toHaveLength(30);
    expect(missing.map(({ id }) => id)).toEqual(['prefix', 'tries']);
    expect(tasks.filter(({ kind }) => kind === 'mock')).toHaveLength(3);
    // Every problem but the last few comes back at least once.
    const redone = new Set(tasks.filter(({ kind }) => kind === 'redo').map((t) => t.problem!.id));
    expect(redone.size).toBeGreaterThanOrEqual(25);
    expect(days[17].title).toBe('Last study day');
    expect(days[17].minutes).toBe(45);
  });

  it('leaves out skipped topics, and hard problems for beginners', () => {
    const skip = planTopics.map(({ id }) => id).filter((id) => id !== 'trees');
    expect(
      plan({ skip, days: 60 }).problems.every((item) => planTopics[7].problems.includes(item)),
    ).toBe(true);
    expect(planTopics[7].id).toBe('trees');
    expect(
      plan({ level: 'new', days: 180, hoursPerWeek: 40 }).problems.map((p) => p.level),
    ).not.toContain('Hard');
  });

  it('says what to change when a plan is impossible', () => {
    expect(() => plan({ days: 0 })).toThrow('after today');
    expect(() => plan({ days: 181 })).toThrow('six months');
    expect(() => plan({ start: '2026-02-30' })).toThrow('date');
    expect(() => plan({ hoursPerWeek: 0 })).toThrow('1 to 40');
    expect(() => plan({ hoursPerWeek: NaN })).toThrow('1 to 40');
    expect(() => plan({ weekdays: [] })).toThrow('at least one day');
    expect(() => plan({ days: 2, weekdays: [6] })).toThrow('before the interview');
    expect(() => plan({ skip: planTopics.map(({ id }) => id) })).toThrow('at least one topic');
  });

  it('links to pages and headings that exist', () => {
    const paths = publicPaths().map((item: { path: string }) => item.path);
    const links = new Set(
      planTopics.flatMap(({ lessons, refresher, more, problems }) => [
        more,
        ...lessons.map((item) => item.path),
        ...(refresher ? [refresher.path] : []),
        ...problems.flatMap((item) => [
          ...(item.path ? [item.path] : []),
          ...(item.lesson ? [`/course/${item.lesson}`] : []),
          // The numbered ones also link to a written solution.
          ...(item.lesson && Number(item.id) ? [`/course/${item.lesson}/walkthrough`] : []),
        ]),
      ]),
    );
    for (const language of planLanguages)
      for (const level of levels)
        plan({ language, level }).days.forEach((day) =>
          day.tasks.forEach((task) => task.path && links.add(task.path)),
        );
    for (const link of links) {
      const [page, anchor] = link.split('#');
      expect(paths).toContain(page);
      if (!anchor) continue;
      const source = fs.readFileSync(path.resolve(`src/content/resources${page}.mdx`), 'utf8');
      expect(
        Array.from(source.matchAll(/^#{2,6} (.+)$/gm), (match) => headingId(match[1])),
      ).toContain(anchor);
    }
  });

  it('uses every problem number and task once', () => {
    const ids = planTopics.flatMap(({ problems }) => problems.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('a saved plan', () => {
  const today = '2026-03-02';
  const read = (key: string, value: unknown) =>
    readSavedPlan(
      (name) => (name === key ? (typeof value === 'string' ? value : JSON.stringify(value)) : null),
      today,
    );

  it('comes back as it was, or not at all', () => {
    const saved = { options: { ...defaultPlanOptions, days: 30 }, done: ['solve:1'] };
    expect(read(planStorageKey, saved)).toEqual(saved);
    for (const broken of ['bad JSON', 'null', '{}x', { options: { days: -4 } }])
      expect(read(planStorageKey, broken)).toBeNull();
    expect(readSavedPlan(() => null, today)).toBeNull();
  });

  it('reads a plan saved by the first version of the planner', () => {
    const saved = read('skilled.study-plan.v1', {
      version: 1,
      options: { days: 14, minutes: 60, track: 'balanced' },
      completed: [
        'balanced-14-60-0-complexity-learn',
        'balanced-14-60-1-complexity-practice',
        'balanced-14-60-3-arrays-practice',
        'balanced-14-60-5-arrays-review',
        'nonsense',
        7,
      ],
    })!;
    expect(saved.done).toEqual(['read:big-o', 'solve:1']);
    expect(saved.options).toMatchObject({ start: today, days: 17, hoursPerWeek: 6 });
    expect(saved.options.skip).toEqual(['javascript']);
    const ids = buildStudyPlan(saved.options).days.flatMap((day) => day.tasks.map(({ id }) => id));
    expect(ids).toEqual(expect.arrayContaining(saved.done));

    const old = (track: string, days = 60, minutes = 120) =>
      read('skilled.study-plan.v1', { version: 1, options: { days, minutes, track } });
    for (const minutes of [30, 60, 90, 120])
      for (const days of [3, 14, 60])
        for (const track of ['balanced', 'foundations', 'javascript'])
          expect(buildStudyPlan(old(track, days, minutes)!.options).days.length).toBeGreaterThan(1);
    expect(old('javascript')!.options.language).toBe('javascript');
    expect(old('something else')).toBeNull();
  });

  it('starts again from today, without what is done', () => {
    const start = addDays(today, -7);
    const saved = {
      options: { ...defaultPlanOptions, start, days: 21 },
      done: ['solve:1', 'read:big-o', 'mock:1'],
    };
    const moved = changePlan(saved, { hoursPerWeek: 5 }, today);
    expect(moved).toMatchObject({
      options: { start: today, days: 14, hoursPerWeek: 5, finished: ['solve:1', 'read:big-o'] },
      done: [],
    });
    const next = buildStudyPlan(moved.options);
    const ids = next.days.flatMap((day) => day.tasks.map(({ id }) => id));
    expect(ids).not.toContain('solve:1');
    expect(ids).not.toContain('read:big-o');
    // What was solved before is still worth another try.
    expect(ids).toContain('redo:1:1');
    // On the first day nothing is lost.
    const fresh = { options: { ...defaultPlanOptions, start: today }, done: ['solve:1'] };
    expect(changePlan(fresh, { days: 30 }, today).done).toEqual(['solve:1']);
  });
});

it('writes a calendar file that calendar apps can read', () => {
  const built = plan();
  const file = planCalendar(
    built,
    '07:30',
    'https://skilled.dev',
    new Date('2026-01-04T10:11:12Z'),
  );
  expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(file.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  for (const line of file.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  const lines = file.replace(/\r\n /g, '').split('\r\n');
  const count = (text: string) => lines.filter((line) => line === text).length;
  expect(count('BEGIN:VEVENT')).toBe(built.days.length + 1);
  expect(count('END:VEVENT')).toBe(built.days.length + 1);
  expect(new Set(lines.filter((line) => line.startsWith('UID:'))).size).toBe(19);
  expect(lines).toContain('DTSTAMP:20260104T101112Z');
  expect(lines).toContain('DTSTART:20260105T073000');
  expect(lines).toContain('DURATION:PT95M');
  expect(lines).toContain('DTSTART;VALUE=DATE:20260126');
  const [first] = lines.filter((line) => line.startsWith('DESCRIPTION:'));
  expect(first).toContain(
    'Two Sum (LeetCode 1)\\, 25 min\\nhttps://skilled.dev/course/target-two-sum',
  );
});
