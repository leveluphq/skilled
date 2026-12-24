import { lessonWalkthroughs as catalog } from 'content/lesson-walkthroughs';
import policy from 'content/lesson-walkthroughs/coverage.json';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

it('validates every edited walkthrough and keeps its generated public route current', () => {
  const { validateWalkthroughs } = require('../../../scripts/generateWalkthroughs');
  const entries = validateWalkthroughs();
  expect(entries).toHaveLength(catalog.length);
  expect(catalog.length).toBeGreaterThan(0);
  for (const page of catalog)
    expect([...page.languages].sort()).toEqual(
      [...policy.find((entry) => entry.lesson === page.lesson)!.languages].sort(),
    );
  for (const { page, info } of entries) {
    const pages = join(process.cwd(), 'src/pages/course');
    const solution = join(pages, page.lesson, 'walkthrough.tsx');
    if (page.kind) {
      // A concept is explained on its lesson page, so a second page would compete with it.
      const lesson = readFileSync(join(pages, `${page.lesson}.tsx`), 'utf8');
      for (const part of ['answer', 'code', 'chapter'])
        expect(lesson).toContain(`content/lesson-walkthroughs/${page.lesson}/${part}.mdx`);
      expect(lesson).toContain(JSON.stringify(page.languages));
      expect(existsSync(solution)).toBe(false);
      continue;
    }
    const route = readFileSync(solution, 'utf8');
    expect(route).toContain(JSON.stringify(page));
    expect(route).toContain(`headings={${JSON.stringify(info.headings)}}`);
    expect(route).toContain(`minutes={${info.minutes}}`);
    expect(route).not.toContain('withApollo');
  }
});
