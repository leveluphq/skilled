const { site, absoluteUrl } = require('../shared/site');
const { walkthroughPath } = require('../shared/walkthroughPath');
const catalog = require('../../content/resources/catalog.json');
const sections = require('../../content/resources/sections.json');
const walkthroughs = require('../../content/lesson-walkthroughs/catalog.json');
const videos = require('../../content/videos/catalog.json');

const inlineText = (value) =>
  value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/([\\[\]])/g, '\\$1');
const entry = (title, path, description) =>
  `- [${inlineText(title)}](${absoluteUrl(path)}): ${inlineText(description)}`;

/** A map of the published pages for programs that read the site. */
const buildLlms = () => {
  const lines = [
    `# ${inlineText(site.name)}`,
    '',
    '> A free, open-source coding interview course: visualizers, LeetCode patterns, worked solutions in ten programming languages, video lessons, cheat sheets and study plans.',
    '',
    'Every page listed here can be read without an account. The tools need JavaScript, and their explanations are in the HTML.',
    '',
    '## Start here',
    '',
    entry('Course', '/course', 'Every lesson and practice problem, in order.'),
    entry('All resources', '/learn', 'Every guide, pattern, tool, cheat sheet and study plan.'),
    entry(
      'Developer docs',
      '/docs',
      'How to run the site, its lessons and its code runner on your own computer.',
    ),
    '',
    '## Lessons and worked solutions',
    '',
    ...walkthroughs.map((page) => entry(page.title, walkthroughPath(page), page.description)),
    '',
    '## Video lessons',
    '',
    ...videos.map((video) => entry(video.title, `/watch/${video.slug}`, video.description)),
    '',
  ];
  for (const [section, { title, description }] of Object.entries(sections)) {
    lines.push(`## ${inlineText(title)}`, '', entry('Overview', `/${section}`, description));
    for (const resource of catalog.filter((item) => item.section === section))
      lines.push(entry(resource.title, `/${section}/${resource.slug}`, resource.description));
    lines.push('');
  }
  return lines.join('\n');
};

module.exports = { buildLlms, inlineText };
