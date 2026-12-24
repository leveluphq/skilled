const fs = require('fs');
const path = require('path');

// The order of the tabs. A first-time reader sees the first language.
const languages = {
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  csharp: 'C#',
  go: 'Go',
  kotlin: 'Kotlin',
  swift: 'Swift',
  rust: 'Rust',
};
const marker = '{/* Composed by contentgen:walkthroughs. Edit the walkthrough sources. */}';
const defaultRoot = path.resolve(__dirname, '../content');
const isSlug = (value) => typeof value === 'string' && /^[a-z0-9-]+$/.test(value);
const read = (...parts) => fs.readFileSync(path.join(...parts), 'utf8').trim();

/** The one code block of a source file, which its tests run. */
function codeFrom(file) {
  const blocks = [...fs.readFileSync(file, 'utf8').matchAll(/```[a-zA-Z0-9+#]*\n([\s\S]*?)```/g)];
  if (blocks.length !== 1 || !blocks[0][1].trim()) throw new Error(`Review the code in ${file}`);
  return blocks[0][1].trimEnd();
}

function curriculumPage(entry, { root, lessonsRoot }) {
  if (typeof entry.variant !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(entry.variant))
    throw new Error(`Unsafe variant: ${entry.lesson}`);
  if (!fs.existsSync(path.join(lessonsRoot, entry.lesson, 'runner.spec.ts')))
    throw new Error(`Curriculum requires a runnable lesson: ${entry.lesson}`);
  const chapter = read(root, 'curriculum', `${entry.lesson}.md`);
  const [intro, ...sections] = chapter.split(/\n(?=## )/);
  // Someone who searched for the LeetCode problem wants code they can paste there.
  const leetcode = /^## LeetCode \d+ /.test(sections[0]) ? sections.shift() : '';
  return {
    intro: intro.trim(),
    before: leetcode,
    // An entry names its own heading when the course asks for a variation of the problem.
    heading: entry.heading || (leetcode ? 'Solution in 10 languages' : 'Solution code'),
    after: [sections.join('\n')],
    languages: Object.keys(languages),
    code: (language) =>
      codeFrom(
        path.join(lessonsRoot, entry.lesson, 'Solution/code', entry.variant, `${language}.mdx`),
      ),
  };
}

/** A concept lesson: the answer above its article, then the code and the rest below. */
function foundationPage(entry, { content, root }) {
  if (!['concept', 'implementation', 'javascript'].includes(entry.kind))
    throw new Error(`Invalid foundation kind: ${entry.lesson}`);
  // The article of an implementation lesson has its own place for the full code.
  if (!!entry.heading === (entry.kind === 'implementation'))
    throw new Error(`Only concept and JavaScript lessons need a code heading: ${entry.lesson}`);
  const chapter = read(root, 'foundations/chapters', `${entry.lesson}.md`);
  if (!chapter.startsWith('## '))
    throw new Error(`Start the chapter with a heading: ${entry.lesson}`);
  return {
    chapter,
    languages: Object.keys(languages).filter((language) => entry.languages.includes(language)),
    code: (language) => {
      const relative = entry.source.replace('{language}', language);
      if (!/^[a-zA-Z0-9/._-]+$/.test(relative) || relative.split('/').includes('..'))
        throw new Error(`Unsafe foundation source: ${relative}`);
      return codeFrom(path.join(content, relative));
    },
  };
}

const join = (parts) =>
  `${[marker, ...parts]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n\n')}\n`;

/**
 * One page per search. A problem gets a walkthrough page: the problem, the
 * answer, the code in every language, then the explanation. A concept's parts
 * go into its lesson page, around the article.
 */
function compose(options = {}) {
  const content = options.content || defaultRoot;
  const root = path.join(content, 'lesson-walkthroughs');
  const lessonsRoot = path.join(content, 'lessons');
  const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const curriculum = options.curriculum || json('curriculum/manifest.json');
  const foundations = options.foundations || json('foundations/manifest.json');
  const answers = options.answers || json('answers.json');
  const course = options.course || require('../content/resources/course.json');
  const metadata = options.metadata || require('../content/resources/lesson-metadata.json');
  const seen = new Set();
  const destinations = new Set();
  const catalog = [];
  const write = (lesson, name, parts) => {
    const destination = path.join(root, lesson, `${name}.mdx`);
    if (fs.existsSync(destination) && !fs.readFileSync(destination, 'utf8').startsWith(marker))
      throw new Error(`Refusing to replace an edited walkthrough: ${destination}`);
    destinations.add(destination);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, join(parts));
  };
  for (const entry of [...curriculum, ...foundations]) {
    const { lesson, kind } = entry;
    if (!isSlug(lesson) || seen.has(lesson)) throw new Error(`Invalid walkthrough: ${lesson}`);
    seen.add(lesson);
    if (!course.lessons.some((item) => item.slug === lesson))
      throw new Error(`Unpublished walkthrough lesson: ${lesson}`);
    const { answer } = answers[lesson] || {};
    const { title, description } = (kind ? metadata : answers)[lesson] || {};
    if (!title || !description || !answer)
      throw new Error(`Write a title, description and short answer: ${lesson}`);
    const page = (kind ? foundationPage : curriculumPage)(entry, { content, root, lessonsRoot });
    const panels = page.languages.map((language) => {
      const note = entry.notes[language];
      if (!note) throw new Error(`Write a language note: ${lesson}/${language}`);
      return `<LanguagePanel language="${language}">\n\n\`\`\`${language}\n${page.code(
        language,
      )}\n\`\`\`\n\n${note}\n\n</LanguagePanel>`;
    });
    const code = `<LanguageTabs>\n\n${panels.join('\n\n')}\n\n</LanguageTabs>`;
    if (kind) {
      write(lesson, 'answer', [answer]);
      write(lesson, 'code', [entry.heading ? `## ${entry.heading}` : '', code]);
      write(lesson, 'chapter', [page.chapter]);
    } else {
      write(lesson, 'walkthrough', [
        page.intro,
        `## Short answer\n\n${answer}\n\n<NextSteps />`,
        page.before,
        `## ${page.heading}\n\n${code}`,
        ...page.after,
      ]);
    }
    catalog.push({ lesson, ...(kind ? { kind } : {}), title, description, languages: page.languages });
  }
  for (const folder of fs.readdirSync(root, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const name of fs.readdirSync(path.join(root, folder.name))) {
      const file = path.join(root, folder.name, name);
      if (
        name.endsWith('.mdx') &&
        !destinations.has(file) &&
        fs.readFileSync(file, 'utf8').startsWith(marker)
      )
        fs.unlinkSync(file);
    }
  }
  const catalogFile = path.join(root, 'catalog.json');
  fs.writeFileSync(catalogFile, `${JSON.stringify(catalog, null, 2)}\n`);
  // Discovery also reads this JSON in the generator process.
  if (content === defaultRoot) delete require.cache[require.resolve(catalogFile)];
}

module.exports = { compose, languages, marker };
if (require.main === module) compose();
