import catalog from 'content/resources/catalog.json';
import sections from 'content/resources/sections.json';
import { lessonWalkthroughs, walkthroughPath } from 'content/lesson-walkthroughs';
import videos from 'content/videos/catalog.json';
export {};

const original = { ROOT_URL: process.env.ROOT_URL, SITE_NAME: process.env.SITE_NAME };
afterEach(() => {
  for (const [key, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  jest.resetModules();
});

it('lists the complete public resource inventory with the configured publisher and origin', () => {
  jest.resetModules();
  process.env.ROOT_URL = 'https://school.example';
  process.env.SITE_NAME = 'School [Code]';
  const { buildLlms } = require('../llms');
  const text = buildLlms();
  expect(text.startsWith('# School \\[Code\\]\n\n> ')).toBe(true);
  expect(text).not.toContain('skilled.dev');
  // Only the site's own published pages: scripts/check-public-seo.py checks the same inventory
  const links = Array.from(
    text.matchAll(/\]\((https:[^)]+)\)/g),
    (match: RegExpMatchArray) => match[1],
  );
  const expected = new Set([
    '/learn',
    '/course',
    '/docs',
    ...Object.keys(sections).map((section) => `/${section}`),
    ...catalog.map((r) => `/${r.section}/${r.slug}`),
    ...lessonWalkthroughs.map((page) => walkthroughPath(page)),
    ...videos.map((video) => `/watch/${video.slug}`),
  ]);
  expect(new Set(links.map((url) => new URL(url).pathname))).toEqual(expected);
  for (const url of links) expect(new URL(url).origin).toBe('https://school.example');
  for (const disallowed of [
    '/api/',
    '/my/',
    '/internal-docs/',
    '/course/knapsack',
    '/course/system-design',
  ])
    expect(text).not.toContain(disallowed);
});

it('keeps configuration and titles from creating extra Markdown headings or broken labels', () => {
  const { inlineText } = require('../llms');
  expect(inlineText('School\n\n## Hidden [link] \\ path')).toBe(
    'School ## Hidden \\[link\\] \\\\ path',
  );
});
