import { Judge0Status } from 'utils/constants/codeRunner';
import { LanguageRuntime, Limits } from '../runtimes/types';
import { RunOutcome } from '../verdict';

// What the backends share. The Docker backend and the runner service run
// programs on the code runner, Isobox (github.com/dynamismlabs/isobox): its images,
// with its agent inside, compile and run a program and say what happened. The
// system backend runs programs itself. All three report the outcome the way
// Judge0 would.

// How long a compile may take; the code runner uses the same
export const COMPILE_SECONDS = 30;

// What the code runner's agent takes (POST /v1/run, or on stdin in its "once"
// mode). Lesson programs need their own compile flags and file names, so every
// request says how to compile and run.
export interface RunnerRequest {
  language: string;
  source: string;
  stdin: string;
  limits: { cpuSeconds: number; wallSeconds: number; memoryKb: number; outputKb: number };
  sourceFile: string;
  compileCommand?: string;
  runCommand: string;
  env?: Record<string, string>;
}

// What it answers: what became of the program
export interface RunnerResult {
  status: string;
  stdout: string;
  stderr: string;
  // Null when the program never ran
  exitCode: number | null;
  wallSeconds: number;
  compileOutput: string;
}

// Or, when the runner itself failed or refused the request, why
export interface RunnerError {
  error: { code: string; message: string };
}

export type RunnerResponse = RunnerResult | RunnerError;

export const runnerRequest = (
  runtime: LanguageRuntime,
  source: string,
  stdin: string,
  limits: Limits,
): RunnerRequest => ({
  language: runtime.language.toLowerCase(),
  source,
  stdin,
  limits: {
    cpuSeconds: limits.cpuSeconds,
    wallSeconds: limits.wallSeconds,
    memoryKb: limits.memoryKb,
    outputKb: limits.maxFileSizeKb,
  },
  sourceFile: runtime.docker.sourceFile,
  ...(runtime.docker.compile ? { compileCommand: runtime.docker.compile } : {}),
  runCommand: runtime.docker.run,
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

// Judge0's name for how a program ended on the code runner
const endingFor = (
  status: string,
  exitCode: number | null,
): { id: number; description: string; message?: string } => {
  switch (status) {
    case 'ok':
      return { id: Judge0Status.Accepted, description: 'Accepted' };
    case 'compile_error':
      return { id: Judge0Status.CompilationError, description: 'Compilation Error' };
    case 'timed_out':
      return { id: Judge0Status.TimeLimitExceeded, description: 'Time Limit Exceeded' };
    case 'output_limit':
      return {
        id: Judge0Status.RuntimeErrorSigxfsz,
        description: 'Runtime Error (SIGXFSZ)',
        message: 'Exited with error status 153',
      };
    case 'out_of_memory':
      return {
        id: Judge0Status.RuntimeErrorOther,
        description: 'Runtime Error (Other)',
        message: 'Exited with error status 137',
      };
    default:
      return {
        ...statusForExit(exitCode ?? 1),
        message: `Exited with error status ${exitCode ?? 1}`,
      };
  }
};

// The outcome of a run on the code runner, from its answer
export const outcomeFromResponse = (response: RunnerResponse): RunOutcome => {
  if ('error' in response) {
    return internalError(`The code runner couldn't run the code: ${response.error.message}`);
  }

  const { status, stdout, stderr, exitCode, wallSeconds, compileOutput } = response;
  const ended = endingFor(status, exitCode);

  return {
    statusId: ended.id,
    statusDescription: ended.description,
    stdout: Buffer.from(stdout, 'utf8'),
    stderr,
    compileOutput,
    message: ended.message || '',
    timeSeconds: status === 'compile_error' ? null : wallSeconds,
    memoryKb: null,
  };
};
