const fs = require('fs');
const path = require('path');
const { publicPaths } = require('../utils/server/discovery');
const { contentInfo, resourceLinks } = require('./generateResources');
const { articleIssues } = require('./checkArticle');
const catalog = require('../content/resources/catalog.json');
const course = require('../content/resources/course.json');
const metadata = require('../content/resources/lesson-metadata.json');
const routes = new Set(publicPaths().map((entry) => entry.path));
const lessonSlugs = new Set(course.lessons.map((lesson) => lesson.slug));
const errors = [];
const lessonImages = require('./checkLessonImages').validateLessonImages();
errors.push(...lessonImages.issues);
try {
  require('./generateWalkthroughs').validateWalkthroughs();
  require('./checkVideos').validateVideos();
} catch (error) {
  errors.push(error.message);
}
// Examples may use await outside a function, as they can in a module.
const AsyncFunction = (async () => {}).constructor;
let words = 0;
let examples = 0;
// A section's own page can carry an article too, and it's checked like the others.
const sectionArticles = Object.keys(require('../content/resources/sections.json'))
  .filter((section) =>
    fs.existsSync(path.resolve(__dirname, '../content/resources', section, 'index.mdx')),
  )
  .map((section) => ({ section, slug: 'index', lessons: [] }));
for (const resource of [...catalog, ...sectionArticles]) {
  const id = `${resource.section}/${resource.slug}`;
  const source = fs.readFileSync(
    path.resolve(__dirname, '../content/resources', `${id}.mdx`),
    'utf8',
  );
  const info = contentInfo(source);
  words += info.words;
  if (!fs.existsSync(path.resolve(__dirname, '../pages', `${id}.tsx`)))
    errors.push(`${id}: missing generated page`);
  for (const issue of articleIssues(source)) errors.push(`${id}: ${issue}`);
  const prose = source.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  if (/^# /m.test(prose))
    errors.push(`${id}: put the page title in catalog metadata, not a second H1`);
  if (/\b(TODO|TBD|[Ll]orem ipsum)\b/.test(prose)) errors.push(`${id}: unfinished draft text`);
  if (/^\|.+\|\n\|[\s|:-]+\|$/m.test(prose))
    errors.push(`${id}: Markdown tables are unsupported by this MDX pipeline; use an HTML table`);
  for (const slug of resource.lessons)
    if (!lessonSlugs.has(slug)) errors.push(`${id}: unpublished practice lesson ${slug}`);
  for (const target of resourceLinks(source)) {
    if (target.startsWith('/')) {
      const [address, anchor] = target.split('#');
      const [pathname] = address.split('?');
      if (!routes.has(pathname)) errors.push(`${id}: broken internal link ${target}`);
      if (
        anchor &&
        address === `/${id.replace(/\/index$/, '')}` &&
        !info.headings.some((heading) => heading.id === anchor)
      )
        errors.push(`${id}: missing anchor ${target}`);
    } else if (!target.startsWith('#')) {
      try {
        const url = new URL(target);
        if (!['http:', 'https:'].includes(url.protocol))
          errors.push(`${id}: unsupported link ${target}`);
      } catch {
        errors.push(`${id}: invalid link ${target}`);
      }
    }
  }
  for (const match of source.matchAll(/```javascript\n([\s\S]*?)```/g)) {
    examples += 1;
    try {
      new AsyncFunction(match[1]);
    } catch (error) {
      errors.push(`${id}: invalid JavaScript example: ${error.message}`);
    }
  }
}
for (const lesson of course.lessons) {
  const entry = metadata[lesson.slug];
  if (!entry?.title || !entry?.description)
    errors.push(`${lesson.slug}: missing editorial metadata`);
  if (!fs.existsSync(path.resolve(__dirname, '../pages/course', `${lesson.slug}.tsx`)))
    errors.push(`${lesson.slug}: missing course route`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Checked ${catalog.length} resources, ${
      course.lessons.length
    } lessons, ${examples} JavaScript examples, and ${words.toLocaleString(
      'en-US',
    )} prose words. ${lessonImages.images} lesson image descriptions and dimensions are valid. Internal links and metadata are valid.`,
  );
