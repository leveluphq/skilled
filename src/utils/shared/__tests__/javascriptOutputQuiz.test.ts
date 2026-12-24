import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import vm from 'vm';
import { consoleSource } from 'utils/client/runSnippet';
import { publicPaths } from 'utils/server/discovery';
import {
  outputChoices,
  outputLevels,
  outputQuestions,
  outputTopics,
} from '../javascriptOutputQuiz';

/** What Node prints. A snippet that throws ends with the name of its error. */
const runInNode = (args: string[]) =>
  new Promise<string>((resolve) => {
    execFile(process.execPath, args, (failure, stdout, stderr) => {
      const error = failure && /^(\w*Error)\b/m.exec(stderr)![1];
      resolve([stdout.trimEnd(), error].filter(Boolean).join('\n'));
    });
  });

it('has the output that Node prints, as a module file and as a plain script', async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'output-quiz-'));
  try {
    const results = await Promise.all(
      outputQuestions.map(async ({ id, code }) => {
        const file = path.join(folder, `${id}.cjs`);
        fs.writeFileSync(file, code);
        return { id, file: await runInNode([file]), script: await runInNode(['-e', code]) };
      }),
    );
    expect(results).toEqual(
      outputQuestions.map(({ id, output }) => ({ id, file: output, script: output })),
    );
  } finally {
    fs.rmSync(folder, { recursive: true });
  }
}, 60000);

it('prints the same in the "Change it and run it" box', async () => {
  for (const { id, code, output } of outputQuestions) {
    const lines: string[] = [];
    const context = vm.createContext({
      console: {},
      setTimeout,
      postMessage: (line: string) => lines.push(line),
    });
    vm.runInContext(consoleSource, context);
    try {
      vm.runInContext(code, context);
    } catch (error) {
      lines.push((error as Error).name);
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect({ id, output: lines.join('\n') }).toEqual({ id, output });
  }
});

it('asks clear questions with four different choices and links to real pages', () => {
  const paths = publicPaths().map((item: { path: string }) => item.path);
  expect(new Set(outputQuestions.map(({ id }) => id)).size).toBe(outputQuestions.length);
  for (const question of outputQuestions) {
    expect(new Set(outputChoices(question)).size).toBe(4);
    expect(question.why.split('`').length % 2).toBe(1);
  }
  for (const topic of outputTopics) {
    expect(paths).toContain(topic.read.path);
    // Easy ones first, so a reader warms up.
    const levels = topic.questions.map(({ level }) => outputLevels.indexOf(level));
    expect(levels).toEqual([...levels].sort());
  }
  // The right answer isn't usually in the same place.
  const places = outputQuestions.map((item) => outputChoices(item).indexOf(item.output));
  for (const place of [0, 1, 2, 3])
    expect(places.filter((at) => at === place).length).toBeGreaterThan(outputQuestions.length / 10);
});
