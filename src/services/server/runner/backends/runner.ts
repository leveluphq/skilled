import { Judge0Status } from 'utils/constants/codeRunner';
import { LanguageRuntime, Limits } from '../runtimes/types';
import { RunOutcome } from '../verdict';

// What the backends share. The Docker backend and the runner service run
// programs on the code runner (github.com/leveluphq/code-runner): its images,
// with its agent inside, compile and run a program and say what happened. The
// system backend runs programs itself. All three report the outcome the way
// Judge0 would.

// How long a compile may take; the code runner uses the same
export const COMPILE_SECONDS = 30;

// What the code runner's agent takes (POST /run/{language}, or on stdin in
// its "once" mode). Lesson programs need their own compile flags and file
// names, so every request says how to compile and run.
export interface RunnerRequest {
  source: string;
  stdin: string;
  limits: { cpuSeconds: number; wallSeconds: number; memoryKb: number; outputKb: number };
  sourceFile: string;
  compile?: string;
  run: string;
  env?: Record<string, string>;
}

// What it answers. Exit codes are 124 for a time-out and 128 plus the signal
// for a program killed by one, as the run script reports them.
export interface RunnerResponse {
  compile?: { exitCode: number; output: string };
  run?: { exitCode: number; stdout: string; stderr: string; wallSeconds: number };
  error?: string;
}

export const runnerRequest = (
  runtime: LanguageRuntime,
  source: string,
  stdin: string,
  limits: Limits,
): RunnerRequest => ({
  source,
  stdin,
  limits: {
    cpuSeconds: limits.cpuSeconds,
    wallSeconds: limits.wallSeconds,
    memoryKb: limits.memoryKb,
    outputKb: limits.maxFileSizeKb,
  },
  sourceFile: runtime.docker.sourceFile,
  ...(runtime.docker.compile ? { compile: runtime.docker.compile } : {}),
  run: runtime.docker.run,
  ...(runtime.docker.env ? { env: runtime.docker.env } : {}),
});

// The longest a run can take on the code runner: compiling, running and its
// margin (agent/run.go)
export const runnerSeconds = (limits: Limits) => COMPILE_SECONDS + limits.wallSeconds + 15;

// The memory a run's container needs: the program's, or the compiler's when
// that's more, since one container compiles and runs
export const containerMemoryKb = (runtime: LanguageRuntime, limits: Limits) =>
  Math.max(limits.memoryKb, runtime.docker.compileMemoryKb || 0);

export const internalError = (message: string): RunOutcome => ({
  statusId: Judge0Status.InternalError,
  statusDescription: 'Internal Error',
  stdout: Buffer.alloc(0),
  stderr: '',
  compileOutput: '',
  message,
  timeSeconds: null,
  memoryKb: null,
});

// Exit codes from the container, mapped to Judge0's statuses
export const statusForExit = (code: number): { id: number; description: string } => {
  switch (code) {
    case 0:
      return { id: Judge0Status.Accepted, description: 'Accepted' };
    case 124:
    case 152: // SIGXCPU
      return { id: Judge0Status.TimeLimitExceeded, description: 'Time Limit Exceeded' };
    case 139:
      return { id: Judge0Status.RuntimeErrorSigsegv, description: 'Runtime Error (SIGSEGV)' };
    case 153:
      return { id: Judge0Status.RuntimeErrorSigxfsz, description: 'Runtime Error (SIGXFSZ)' };
    case 136:
      return { id: Judge0Status.RuntimeErrorSigfpe, description: 'Runtime Error (SIGFPE)' };
    case 134:
      return { id: Judge0Status.RuntimeErrorSigabrt, description: 'Runtime Error (SIGABRT)' };
    case 137:
      return { id: Judge0Status.RuntimeErrorOther, description: 'Runtime Error (Other)' };
    default:
      return { id: Judge0Status.RuntimeErrorNzec, description: 'Runtime Error (NZEC)' };
  }
};

// The outcome of a run, from what a run left: the files the code runner's
// script writes (.compile_status, .exit_status...), named the same way here.
// `read` returns one's contents, or null when the run didn't leave it.
export const outcomeFromOutputs = (
  read: (name: string) => Buffer | null,
  limits: Limits,
): RunOutcome => {
  const text = (name: string) => (read(name) || Buffer.alloc(0)).toString('utf8');
  const compileStatus = read('.compile_status');

  if (compileStatus) {
    const timedOut = compileStatus.toString().trim() === '124';
    return {
      statusId: Judge0Status.CompilationError,
      statusDescription: 'Compilation Error',
      stdout: Buffer.alloc(0),
      stderr: '',
      compileOutput: timedOut ? 'Compilation time limit exceeded.' : text('.compile_output'),
      message: '',
      timeSeconds: null,
      memoryKb: null,
    };
  }

  const exit = read('.exit_status');

  if (!exit) {
    return internalError('The program did not report how it finished');
  }

  const code = Number(exit.toString().trim());
  const times = text('.times').trim().split(' ');
  const timeSeconds =
    times.length === 2 ? Math.round((Number(times[1]) - Number(times[0])) * 1000) / 1000 : null;
  // A SIGKILL after the CPU limit has passed is the hard CPU limit, or the
  // wall-clock timeout's kill, for a program that ignores SIGXCPU or SIGTERM:
  // a time-out, not running out of memory. (With one CPU, CPU time can't pass
  // wall time.)
  const killedForTime = code === 137 && timeSeconds !== null && timeSeconds >= limits.cpuSeconds;
  const status = killedForTime
    ? { id: Judge0Status.TimeLimitExceeded, description: 'Time Limit Exceeded' }
    : statusForExit(code);

  return {
    statusId: status.id,
    statusDescription: status.description,
    stdout: read('.stdout') || Buffer.alloc(0),
    stderr: text('.stderr'),
    compileOutput: text('.compile_output'),
    message: code === 0 || killedForTime ? '' : `Exited with error status ${code}`,
    timeSeconds: Number.isFinite(timeSeconds as number) ? timeSeconds : null,
    memoryKb: null,
  };
};

// The outcome of a run on the code runner, from its answer
export const outcomeFromResponse = (response: RunnerResponse, limits: Limits): RunOutcome => {
  if (response.error) {
    return internalError(`The code runner couldn't run the code: ${response.error}`);
  }

  const { compile, run } = response;
  const files: Record<string, string | undefined> = {
    '.compile_status': compile && compile.exitCode !== 0 ? String(compile.exitCode) : undefined,
    '.compile_output': compile && compile.output,
    '.exit_status': run && String(run.exitCode),
    '.stdout': run && run.stdout,
    '.stderr': run && run.stderr,
    '.times': run && `0 ${run.wallSeconds}`,
  };

  return outcomeFromOutputs((name) => {
    const text = files[name];
    return text === undefined ? null : Buffer.from(text, 'utf8');
  }, limits);
};
