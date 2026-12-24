/**
 * Runs the JavaScript examples on the written pages and compares what they print
 * with what the page says they print.
 *
 *   node src/scripts/checkJavaScriptExamples.js [page ...]
 *
 * A page can show output in two ways, and both are checked:
 *
 *   console.log(add(1, 2)); // 3
 *
 * or a ```text block after the code. Several lines of output can go in comments
 * on the lines under console.log. The blocks of a page share their variables. A
 * block that declares a name again starts over. Code tabs aren't run here, because
 * check-solution-approaches.py runs them. Mark code that needs a browser or React
 * with ```js or ```jsx, and code that reads standard input with ```javascript stdin.
 * Those are left alone.
 */
const fs = require('fs');
const path = require('path');
const util = require('util');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '../..');
const AsyncFunction = (async () => {}).constructor;
const WAIT = 3000;

/** The page's ```javascript blocks, with the output each one promises. */
function readBlocks(source) {
  const lines = source.split('\n');
  const blocks = [];
  let fence = null;
  let inTabs = false;
  lines.forEach((line, at) => {
    if (/^<CodeTabs/.test(line)) inTabs = true;
    if (/^<\/CodeTabs/.test(line)) inTabs = false;
    const open = /^```(.*)/.exec(line);
    if (!open) return;
    if (!fence) {
      fence = { language: open[1], start: at + 1 };
      return;
    }
    const body = lines.slice(fence.start, at);
    const previous = blocks[blocks.length - 1];
    if (fence.language === 'javascript' && !inTabs)
      blocks.push({ line: fence.start + 1, end: at, body, comments: expectedComments(body) });
    else if (fence.language === 'text' && previous && !previous.output) {
      // Only an output block that directly follows the code belongs to it.
      const between = lines
        .slice(previous.end + 1, fence.start - 1)
        .join('\n')
        .trim();
      if (/^[^\n]{0,80}$/.test(between) && /print|output|^$/i.test(between))
        previous.output = body.join('\n').trim();
    }
    fence = null;
  });
  const html = [...source.matchAll(/^```html\n([\s\S]*?)^```/gm)].map((match) => match[1]).join('');
  return { blocks, html };
}

/** Line number in the block → the comment that says what console.log prints there. */
function expectedComments(body) {
  const expected = new Map();
  body.forEach((line, at) => {
    if (!line.includes('console.log(')) return;
    const beside = /\);?\s*\/\/ (.+)$/.exec(line);
    if (beside) expected.set(at, beside[1].trim());
    else if (line.trimStart().startsWith('console.log(') && /\);?$/.test(line)) {
      const under = [];
      for (let next = at + 1; /^\s*\/\/ /.test(body[next] || ''); next++)
        under.push(body[next].trim().slice(3));
      if (under.length) expected.set(at, under.join('\n'));
    }
  });
  return expected;
}

// Node prints `[ 1, 2 ]` for what a page writes as `[1, 2]`, and a timer is rarely exact.
const squash = (text) =>
  text
    .replace(/\s+/g, ' ')
    .replace(/([[{]) /g, '$1')
    .replace(/ ([\]}])/g, '$1')
    .replace(/\b\d+ ms\b/g, (time) => `${Math.round(parseInt(time, 10) / 50) * 50} ms`)
    .trim();
// A comment can explain the output after it: `// 3 (not 2)`.
const matches = (printed, expected) =>
  squash(expected) === squash(printed) || squash(expected).startsWith(`${squash(printed)} (`);

function browserNames(html) {
  if (!html) return {};
  const { JSDOM } = require('jsdom');
  const { window } = new JSDOM(`<!doctype html><body>${html}</body>`);
  const { document, Event, MouseEvent, FocusEvent, AbortController } = window;
  return { window, document, Event, MouseEvent, FocusEvent, AbortController };
}

async function checkPage(file) {
  const { blocks, html } = readBlocks(fs.readFileSync(file, 'utf8'));
  const problems = [];
  let checked = 0;
  let shared = [];
  for (const block of blocks) {
    const printed = [];
    const run = async (code) => {
      const names = {
        ...browserNames(html),
        require,
        __log: (at, ...values) => printed.push({ at, text: util.format(...values) }),
        __quiet: () => {},
      };
      const example = new AsyncFunction(...Object.keys(names), code);
      // Start from a timer, as a real script does. Inside a promise callback,
      // process.nextTick would come after the other promises.
      await new Promise((resolve, reject) =>
        setTimeout(() => example(...Object.values(names)).then(resolve, reject), 0),
      );
    };
    const own = block.body
      .map((line, at) => line.replaceAll('console.log(', `__log(${at}, `))
      .join('\n');
    const compile = (code) => new AsyncFunction('__log', '__quiet', code);
    try {
      compile([...shared, own].join('\n'));
    } catch (error) {
      if (!/already been declared/.test(error.message)) {
        problems.push(`line ${block.line}: ${error.message}`);
        continue;
      }
      shared = [];
    }
    const results = () => {
      const wrong = [];
      for (const [at, expected] of block.comments) {
        const text = printed.filter((entry) => entry.at === at).map((entry) => entry.text);
        if (!matches(text.join('\n'), expected))
          wrong.push(
            `line ${block.line + at}: the page says "${expected}", but it printed "${text.join('\n')}"`,
          );
      }
      const all = printed.map(({ text }) => text).join('\n');
      if (block.output !== undefined && squash(all) !== squash(block.output))
        wrong.push(`line ${block.line}: the page says\n${block.output}\nbut it printed\n${all}`);
      return wrong;
    };
    try {
      await run([...shared, own].join('\n'));
      const deadline = Date.now() + WAIT;
      while (results().length && Date.now() < deadline)
        await new Promise((resolve) => setTimeout(resolve, 20));
    } catch (error) {
      problems.push(`line ${block.line}: threw ${error.stack.split('\n')[0]}`);
    }
    problems.push(...results());
    checked += block.comments.size + (block.output === undefined ? 0 : 1);
    shared.push(block.body.join('\n').replaceAll('console.log(', '__quiet('));
  }
  return { checked, problems };
}

/** Every page with a JavaScript block outside code tabs. */
function pagesWithExamples() {
  const folders = [
    'src/content/resources',
    'src/content/lesson-walkthroughs/curriculum',
    'src/content/lesson-walkthroughs/foundations/chapters',
  ];
  return folders
    .flatMap((folder) =>
      fs
        .readdirSync(path.join(root, folder), { recursive: true })
        .filter((name) => /\.mdx?$/.test(name))
        .map((name) => path.join(folder, name)),
    )
    .filter((file) => readBlocks(fs.readFileSync(path.join(root, file), 'utf8')).blocks.length)
    .sort();
}

module.exports = { readBlocks, pagesWithExamples };

if (require.main === module) {
  if (process.argv[2] === '--one') {
    process.on('unhandledRejection', () => {});
    checkPage(process.argv[3]).then(({ checked, problems }) => {
      for (const problem of problems) console.log(`  ${problem}`);
      console.log(`${problems.length ? 'FAIL' : 'ok  '} ${checked} outputs  ${process.argv[3]}`);
      process.exit(problems.length ? 1 : 0);
    });
  } else {
    const files = process.argv.length > 2 ? process.argv.slice(2) : pagesWithExamples();
    let failed = 0;
    for (const file of files) {
      // Each page gets its own process, so a stray timer or an endless loop stays inside it.
      const { status } = spawnSync(process.execPath, [__filename, '--one', file], {
        cwd: root,
        stdio: 'inherit',
        timeout: 60000,
      });
      if (status !== 0) failed += 1;
    }
    console.log(`${files.length - failed} of ${files.length} pages print what they say.`);
    process.exit(failed ? 1 : 0);
  }
}
