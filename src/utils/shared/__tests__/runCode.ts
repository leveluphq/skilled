import { execFileSync, spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

/** A code panel's source without the `#@name` markers. */
export const plain = (code: string) => code.replace(/\s*(?:\/\/)?#@[\w-]+$/gm, '').trim();
export const lineNames = (code: string) =>
  Array.from(code.matchAll(/#@([\w-]+)$/gm), (match) => match[1]);

const java = process.env.WALKTHROUGH_JAVA_HOME
  ? path.join(process.env.WALKTHROUGH_JAVA_HOME, 'bin/')
  : '';
const has = (command: string) => spawnSync(command, ['--version']).status === 0;
/** Java and C++ only run where there is a compiler. */
export const itWithJava = has(`${java}javac`) ? it : it.skip;
export const itWithCpp = has('c++') ? it : it.skip;

const inFolder = (file: string, source: string, run: (cwd: string) => Buffer) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-code-'));
  try {
    fs.writeFileSync(path.join(dir, file), source);
    return String(run(dir));
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
};
/** Each runs a whole program and returns what it prints. */
export const runPython = (source: string) => String(execFileSync('python3', ['-c', source]));
/** The program reads `input` as JSON. It comes from a file, since a pipe can hang on macOS. */
export const runPythonOn = (source: string, input: unknown) =>
  inFolder('input.json', JSON.stringify(input), (cwd) => {
    const file = fs.openSync(path.join(cwd, 'input.json'), 'r');
    try {
      const options = { stdio: [file, 'pipe', 'inherit'] as any, maxBuffer: 1e8 };
      return execFileSync('python3', ['-I', '-c', source], options);
    } finally {
      fs.closeSync(file);
    }
  });
export const runJava = (source: string) =>
  inFolder('Main.java', source, (cwd) => {
    execFileSync(`${java}javac`, ['Main.java'], { cwd });
    return execFileSync(`${java}java`, ['-cp', cwd, 'Main'], { cwd });
  });
export const runCpp = (source: string) =>
  inFolder('main.cpp', source, (cwd) => {
    // This catches memory used after it is freed. The tests never free their own nodes.
    const env = { ...process.env, ASAN_OPTIONS: 'detect_leaks=0' };
    execFileSync('c++', ['-std=c++17', '-fsanitize=address', '-o', 'main', 'main.cpp'], { cwd });
    return execFileSync(path.join(cwd, 'main'), { cwd, env });
  });
