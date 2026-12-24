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
const headings = {
  exercise: 'Solution code',
  concept: 'Example code',
  implementation: 'Full implementation',
  javascript: 'Example code',
};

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
  const body = chapter.indexOf('\n## ');
  return {
    intro: chapter.slice(0, body).trim(),
    after: [chapter.slice(body)],
    languages: Object.keys(languages),
    code: (language) =>
      codeFrom(
        path.join(lessonsRoot, entry.lesson, 'Solution/code', entry.variant, `${language}.mdx`),
      ),
  };
}

function foundationPage(entry, { content, root }) {
  if (!['concept', 'implementation', 'javascript'].includes(entry.kind))
    throw new Error(`Invalid foundation kind: ${entry.lesson}`);
  const folder = path.join(root, 'foundations');
  const notesFile = path.join(folder, 'notes', `${entry.lesson}.md`);
  const chapter = read(folder, 'chapters', `${entry.lesson}.md`);
  let notes = fs.existsSync(notesFile) ? read(notesFile) : '';
  if (notes && !notes.startsWith('## ')) notes = `## The exercise in the course\n\n${notes}`;
  return {
    intro: '',
    after: [chapter, notes],
    languages: Object.keys(languages).filter((language) => entry.languages.includes(language)),
    code: (language) => {
      const relative = entry.source.replace('{language}', language);
      if (!/^[a-zA-Z0-9/._-]+$/.test(relative) || relative.split('/').includes('..'))
        throw new Error(`Unsafe foundation source: ${relative}`);
      return codeFrom(path.join(content, relative));
    },
  };
}

/** One page per lesson: the problem, the answer, the code in every language, then the explanation. */
function compose(options = {}) {
  const content = options.content || defaultRoot;
  const root = path.join(content, 'lesson-walkthroughs');
  const lessonsRoot = path.join(content, 'lessons');
  const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const curriculum = options.curriculum || json('curriculum/manifest.json');
  const foundations = options.foundations || json('foundations/manifest.json');
  const answers = options.answers || json('answers.json');
  const course = options.course || require('../content/resources/course.json');
  // Pages written separately for each language are edited by hand and kept as they are.
  const catalog = json('catalog.json').filter((entry) => entry.language);
  const written = new Set(catalog.map((entry) => entry.lesson));
  const destinations = new Set();
  const pages = [
    ...curriculum.map((entry) => [entry, curriculumPage]),
    ...foundations.map((entry) => [entry, foundationPage]),
  ];
  for (const [entry, build] of pages) {
    const { lesson } = entry;
    if (!isSlug(lesson) || written.has(lesson)) throw new Error(`Invalid walkthrough: ${lesson}`);
    if (!course.lessons.some((item) => item.slug === lesson))
      throw new Error(`Unpublished walkthrough lesson: ${lesson}`);
    const words = answers[lesson];
    if (!words?.title || !words.description || !words.answer)
      throw new Error(`Write a title, description and short answer: ${lesson}`);
    const page = build(entry, { content, root, lessonsRoot });
    const panels = page.languages.map((language) => {
      const note = entry.notes[language];
      if (!Object.prototype.hasOwnProperty.call(languages, language) || !note)
        throw new Error(`Write a language note: ${lesson}/${language}`);
      return `<LanguagePanel language="${language}">\n\n\`\`\`${language}\n${page.code(
        language,
      )}\n\`\`\`\n\n${note}\n\n</LanguagePanel>`;
    });
    const text = [
      marker,
      page.intro,
      `## Short answer\n\n${words.answer}\n\n<NextSteps />`,
      `## ${headings[entry.kind || 'exercise']}\n\n<LanguageTabs>\n\n${panels.join(
        '\n\n',
      )}\n\n</LanguageTabs>`,
      ...page.after,
    ];
    const destination = path.join(root, lesson, 'walkthrough.mdx');
    if (fs.existsSync(destination) && !fs.readFileSync(destination, 'utf8').startsWith(marker))
      throw new Error(`Refusing to replace an edited walkthrough: ${destination}`);
    destinations.add(destination);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(
      destination,
      `${text
        .map((part) => part.trim())
        .filter(Boolean)
        .join('\n\n')}\n`,
    );
    catalog.push({
      lesson,
      ...(entry.kind ? { kind: entry.kind } : {}),
      title: words.title,
      description: words.description,
      languages: page.languages,
    });
  }
  for (const folder of fs.readdirSync(root)) {
    const file = path.join(root, folder, 'walkthrough.mdx');
    if (
      !destinations.has(file) &&
      fs.existsSync(file) &&
      fs.readFileSync(file, 'utf8').startsWith(marker)
    )
      fs.unlinkSync(file);
  }
  const catalogFile = path.join(root, 'catalog.json');
  fs.writeFileSync(catalogFile, `${JSON.stringify(catalog, null, 2)}\n`);
  // Discovery also reads this JSON in the generator process.
  if (content === defaultRoot) delete require.cache[require.resolve(catalogFile)];
}

module.exports = { compose, languages, marker };
if (require.main === module) compose();
