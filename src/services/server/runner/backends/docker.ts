import { spawn } from 'child_process';
import { LanguageRuntime, Limits } from '../runtimes/types';
import { RunOutcome } from '../verdict';
import {
  RunnerResponse,
  containerMemoryKb,
  internalError,
  outcomeFromResponse,
  runnerRequest,
  runnerSeconds,
} from './runner';

// Runs a program in a throwaway container of the code runner's image for the
// language: its agent reads the program on stdin, compiles and runs it, and
// says what happened (docs/runner-service.md), reported the way Judge0 would.
// This is how the open-source app runs code with no Judge0 account, and how
// the conformance suite checks every lesson in every language.
//
// It's a sandbox for a person running their own code on their own machine.
// It is not hardened for running strangers' code on a public server; a hosted
// code runner is (docs/runner-service.md).

interface ProcessResult {
  code: number | null;
  stdout: string;
  stderr: string;
}

const run = (
  command: string,
  args: string[],
  timeoutMs: number,
  input?: string,
): Promise<ProcessResult> =>
  new Promise((resolve) => {
    const child = spawn(command, args);
    // A container that dies early closes stdin; its exit says why
    child.stdin.on('error', () => undefined);
    child.stdin.end(input);
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ code: null, stdout, stderr: stderr + error.message });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });

// What to tell whoever runs this app when Docker can't start a run. The
// editor shows it in place of a generic error.
const dockerProblem = (stderr: string, image: string) => {
  if (/ENOENT/.test(stderr)) {
    return "Docker isn't installed. Lessons run code in Docker, or JavaScript, TypeScript and Python with this machine's own Node.js and Python (CODE_RUNNER=system): see Run Lesson Code in docs/README.md.";
  }

  if (
    /Cannot connect to the Docker daemon|docker daemon is not running|error during connect|failed to connect to the docker API/i.test(
      stderr,
    )
  ) {
    return "Docker isn't running. Start it, then run your code again (or, for JavaScript, TypeScript and Python, set CODE_RUNNER=system to run code without Docker).";
  }

  if (/Unable to find image|pull access denied|manifest unknown|No such image/i.test(stderr)) {
    return `The Docker image ${image} isn't available. Run \`npm run runner:images\` to build it.`;
  }

  return `Docker could not run the code: ${stderr.trim().slice(0, 500)}`;
};

export const isDockerAvailable = async () =>
  (await run('docker', ['info', '--format', '{{.ServerVersion}}'], 15000)).code === 0;

export const runInDocker = async (
  runtime: LanguageRuntime,
  source: string,
  stdin: string,
  limits: Limits = runtime.limits,
): Promise<RunOutcome> => {
  const { docker } = runtime;
  const name = `skilled-run-${Math.random().toString(36).slice(2, 12)}`;
  const memory = `${containerMemoryKb(runtime, limits)}k`;
  // A compiler gets a second CPU, as the separate compile container had;
  // the CPU limit counts every thread's time, so a program gains nothing
  const compiles = !!docker.compile;
  const args = [
    'run',
    '--rm',
    '-i',
    // Images come from `npm run runner:images`, never from a pull mid-run
    '--pull',
    'never',
    '--name',
    name,
    '--network',
    'none',
    '--cpus',
    compiles ? '2' : '1',
    '--memory',
    memory,
    '--memory-swap',
    memory,
    '--pids-limit',
    compiles ? '512' : '256',
    '--read-only',
    '--tmpfs',
    '/tmp:rw,exec,size=512m',
    '--user',
    '65534:65534',
    '--cap-drop',
    'ALL',
    '--security-opt',
    'no-new-privileges',
    '--entrypoint',
    '/usr/local/bin/runner-agent',
    docker.image,
    'once',
  ];

  const finished = await run(
    'docker',
    args,
    (runnerSeconds(limits) + 30) * 1000,
    JSON.stringify(runnerRequest(runtime, source, stdin, limits)),
  );

  let response: RunnerResponse | null = null;
  try {
    response = JSON.parse(finished.stdout) as RunnerResponse;
  } catch (error) {
    // Docker itself failed: the container didn't run, or was killed
  }

  if (!response) {
    await run('docker', ['rm', '--force', name], 15000);
    return internalError(dockerProblem(finished.stderr, docker.image));
  }

  return outcomeFromResponse(response, limits);
};
