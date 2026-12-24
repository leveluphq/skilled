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

it('unpublishes removed composed walkthroughs while preserving bespoke content and unrelated editorial files', () => {
  const content = temporary();
  const root = path.join(content, 'lesson-walkthroughs');
  const original = {
    lesson: 'existing',
    language: 'python',
    title: 'Original',
    description: 'Original reading page',
  };
  write(path.join(root, 'catalog.json'), JSON.stringify([original]));
  write(path.join(root, 'existing/python.mdx'), 'Bespoke content');
  write(path.join(root, 'new-problem/editor-notes.mdx'), 'Handwritten notes');
  write(
    path.join(root, 'curriculum/new-problem.md'),
    'The problem in one paragraph.\n\n## Reviewed chapter\n\nThe reviewed explanation.',
  );
  write(path.join(content, 'lessons/new-problem/runner.spec.ts'), '');
  for (const language of Object.keys(languages))
    write(
      path.join(content, 'lessons/new-problem/Solution/code/Solution', `${language}.mdx`),
      '```' + language + `\nexample in ${language}\n` + '```',
    );
  const options = {
    content,
    foundations: [],
    answers: {
      'new-problem': { title: 'New Problem', description: 'A tested problem.', answer: 'Use a map.' },
    },
    course: { lessons: [{ slug: 'new-problem', title: 'New problem' }] },
  };
  const notes = Object.fromEntries(
    Object.keys(languages).map((language) => [language, `How ${language} differs.`]),
  );
  const readCatalog = () => JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));
  compose({ ...options, curriculum: [{ lesson: 'new-problem', variant: 'Solution', notes }] });
  expect(readCatalog()).toEqual([
    original,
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
  const order = [
    'The problem in one paragraph.',
    'Use a map.',
    'example in javascript',
    'example in rust',
    'How rust differs.',
    'The reviewed explanation.',
  ].map((part) => text.indexOf(part));
  expect(order).not.toContain(-1);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  compose({ ...options, curriculum: [] });
  expect(readCatalog()).toEqual([original]);
  expect(fs.existsSync(page)).toBe(false);
  expect(fs.readFileSync(path.join(root, 'existing/python.mdx'), 'utf8')).toBe('Bespoke content');
  expect(fs.readFileSync(path.join(root, 'new-problem/editor-notes.mdx'), 'utf8')).toBe(
    'Handwritten notes',
  );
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
