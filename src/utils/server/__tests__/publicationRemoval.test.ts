import fs from 'fs';
import os from 'os';
import path from 'path';

const { compose, languages, marker } = require('../../../scripts/composeWalkthroughs');
const resourceGenerator = require('../../../scripts/generateResources');
const roots: string[] = [];
const temporary = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skilled-publication-'));
  roots.push(root);
  return root;
};
const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

const codeFor = (language: string) => '```' + language + `\nexample in ${language}\n` + '```';
const notes = Object.fromEntries(
  Object.keys(languages).map((language) => [language, `How ${language} differs.`]),
);
const positions = (text: string, parts: string[]) => {
  const found = parts.map((part) => text.indexOf(part));
  expect(found).not.toContain(-1);
  expect(found).toEqual([...found].sort((a, b) => a - b));
};

it('composes a problem as one solution page and removes only its own pages', () => {
  const content = temporary();
  const root = path.join(content, 'lesson-walkthroughs');
  write(path.join(root, 'new-problem/editor-notes.mdx'), 'Handwritten notes');
  write(
    path.join(root, 'curriculum/new-problem.md'),
    'The problem in one paragraph.\n\n## Reviewed chapter\n\nThe reviewed explanation.',
  );
  write(path.join(content, 'lessons/new-problem/runner.spec.ts'), '');
  for (const language of Object.keys(languages))
    write(
      path.join(content, 'lessons/new-problem/Solution/code/Solution', `${language}.mdx`),
      codeFor(language),
    );
  const options = {
    content,
    foundations: [],
    metadata: {},
    answers: {
      'new-problem': {
        title: 'New Problem',
        description: 'A tested problem.',
        answer: 'Use a map.',
      },
    },
    course: { lessons: [{ slug: 'new-problem', title: 'New problem' }] },
  };
  const readCatalog = () => JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));
  compose({ ...options, curriculum: [{ lesson: 'new-problem', variant: 'Solution', notes }] });
  expect(readCatalog()).toEqual([
    {
      lesson: 'new-problem',
      title: 'New Problem',
      description: 'A tested problem.',
      languages: Object.keys(languages),
    },
  ]);
  const page = path.join(root, 'new-problem/walkthrough.mdx');
  const text = fs.readFileSync(page, 'utf8');
  expect(text).toContain(marker);
  positions(text, [
    'The problem in one paragraph.',
    'Use a map.',
    'example in javascript',
    'example in rust',
    'How rust differs.',
    'The reviewed explanation.',
  ]);
  compose({ ...options, curriculum: [] });
  expect(readCatalog()).toEqual([]);
  expect(fs.existsSync(page)).toBe(false);
  expect(fs.readFileSync(path.join(root, 'new-problem/editor-notes.mdx'), 'utf8')).toBe(
    'Handwritten notes',
  );
});

it('composes a concept as parts of its lesson page, titled by the course', () => {
  const content = temporary();
  const root = path.join(content, 'lesson-walkthroughs');
  const chapter = path.join(root, 'foundations/chapters/new-idea.md');
  write(chapter, '## How it works\n\nThe explanation.');
  for (const language of ['python', 'java'])
    write(path.join(root, `foundations/examples/new-idea/${language}.mdx`), codeFor(language));
  const entry = {
    lesson: 'new-idea',
    kind: 'concept',
    languages: ['java', 'python'],
    source: 'lesson-walkthroughs/foundations/examples/new-idea/{language}.mdx',
    heading: 'New idea in 2 languages',
    notes,
  };
  const options = {
    content,
    curriculum: [],
    metadata: { 'new-idea': { title: 'New Idea', description: 'What it is.' } },
    answers: { 'new-idea': { answer: 'It is an idea.' } },
    course: { lessons: [{ slug: 'new-idea', title: 'New idea' }] },
  };
  compose({ ...options, foundations: [entry] });
  const part = (name: string) => fs.readFileSync(path.join(root, `new-idea/${name}.mdx`), 'utf8');
  expect(part('answer')).toContain('It is an idea.');
  positions(part('code'), ['## New idea in 2 languages', 'example in python', 'example in java']);
  expect(part('chapter')).toContain('## How it works');
  expect(fs.existsSync(path.join(root, 'new-idea/walkthrough.mdx'))).toBe(false);
  const { heading: _heading, ...unnamed } = entry;
  expect(() => compose({ ...options, foundations: [unnamed] })).toThrow('code heading');
  write(chapter, 'No heading.');
  expect(() => compose({ ...options, foundations: [entry] })).toThrow('Start the chapter');
});

it('removes only stale routes bearing the resource generator ownership marker', () => {
  const root = temporary();
  const active = path.join(root, 'guides/active.tsx');
  const stale = path.join(root, 'guides/stale.tsx');
  const manual = path.join(root, 'guides/manual.tsx');
  const index = path.join(root, 'guides/index.tsx');
  for (const file of [active, stale])
    write(file, `${resourceGenerator.marker}\nexport default function Page() {}`);
  for (const file of [manual, index]) write(file, 'export default function Page() {}');
  resourceGenerator.removeUnpublishedRoutes(root, new Set([active]));
  expect(fs.existsSync(stale)).toBe(false);
  for (const file of [active, manual, index]) expect(fs.existsSync(file)).toBe(true);
});
