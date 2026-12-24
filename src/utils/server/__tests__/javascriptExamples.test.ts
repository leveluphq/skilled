import { spawnSync } from 'child_process';

const { readBlocks } = require('../../../scripts/checkJavaScriptExamples');

it('prints what the pages say it prints', () => {
  // In its own process, because the examples need real timers and Node's own globals.
  const { status, stdout } = spawnSync(
    process.execPath,
    ['src/scripts/checkJavaScriptExamples.js'],
    { encoding: 'utf8' },
  );
  expect(stdout).toMatch(/(\d+) of \1 pages print what they say/);
  expect(status).toBe(0);
}, 180000);

it('reads the output a page promises, and leaves code tabs to the solution checker', () => {
  const page = [
    '```javascript',
    'console.log(1 + 1); // 2',
    "console.log('a\\nb');",
    '// a',
    '// b',
    '```',
    '',
    'It prints:',
    '',
    '```text',
    '2',
    'a',
    'b',
    '```',
    '',
    '<CodeTabs name="sum">',
    '',
    '```javascript',
    'const add = 1;',
    '```',
    '',
    '</CodeTabs>',
  ].join('\n');
  const { blocks } = readBlocks(page);
  expect(blocks).toHaveLength(1);
  expect([...blocks[0].comments.values()]).toEqual(['2', 'a\nb']);
  expect(blocks[0].output).toBe('2\na\nb');
});
