/**
 * The runner service backend: what it sends to POST /run/{language} and how
 * it reads the answer. The real thing is checked end to end by the conformance
 * suite with CONFORMANCE_RUNNER=service (docs/runner-service.md).
 */
jest.mock('isomorphic-unfetch', () => jest.fn());

import fetch from 'isomorphic-unfetch';
import { runnerRequest } from 'services/server/runner/backends/runner';
import { runOnService } from 'services/server/runner/backends/service';
import { javaRuntime } from 'services/server/runner/runtimes/java';
import { pythonRuntime } from 'services/server/runner/runtimes/python';
import { Judge0Status } from 'utils/constants/codeRunner';

const mockFetch = fetch as unknown as jest.Mock;
const ENV = process.env;

const respond = (status: number, body: unknown) =>
  mockFetch.mockResolvedValue({ status, json: async () => body });

beforeEach(() => {
  jest.clearAllMocks();
  process.env = {
    ...ENV,
    RUNNER_SERVICE_URL: 'https://runner.example/',
    RUNNER_SERVICE_SECRET: 's3cret',
  };
});

afterAll(() => {
  process.env = ENV;
});

describe('runnerRequest', () => {
  it("sends the program, its input, its limits and the harness's own compile and run commands", () => {
    const request = runnerRequest(javaRuntime, 'class Solution {}', 'nonce\n{}', javaRuntime.limits);

    expect(request).toEqual({
      source: 'class Solution {}',
      stdin: 'nonce\n{}',
      limits: { cpuSeconds: 5, wallSeconds: 10, memoryKb: 512000, outputKb: 1024 },
      sourceFile: 'Main.java',
      compile: javaRuntime.docker.compile,
      run: javaRuntime.docker.run,
    });
  });

  it('leaves out what a language doesn’t have', () => {
    const request = runnerRequest(pythonRuntime, 'print(1)', '', pythonRuntime.limits);

    expect(request).not.toHaveProperty('compile');
    expect(request).not.toHaveProperty('env');
  });
});

describe('runOnService', () => {
  it('posts to the language with the secret, and reads the outcome', async () => {
    respond(200, { run: { exitCode: 0, stdout: 'hello', stderr: '', wallSeconds: 0.25 } });

    const outcome = await runOnService(pythonRuntime, 'print(1)', '', pythonRuntime.limits);

    expect(mockFetch).toHaveBeenCalledWith(
      'https://runner.example/run/python',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ authorization: 'Bearer s3cret' }),
      }),
    );
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toMatchObject({
      source: 'print(1)',
      run: 'python3 script.py',
    });
    expect(outcome).toMatchObject({
      statusId: Judge0Status.Accepted,
      stderr: '',
      message: '',
      timeSeconds: 0.25,
    });
    expect(outcome.stdout.toString()).toBe('hello');
  });

  it('reads a compile error', async () => {
    respond(200, { compile: { exitCode: 1, output: 'Main.java:1: error' } });

    const outcome = await runOnService(javaRuntime, 'x', '', javaRuntime.limits);

    expect(outcome.statusId).toBe(Judge0Status.CompilationError);
    expect(outcome.compileOutput).toBe('Main.java:1: error');
  });

  it('reads a time-out', async () => {
    respond(200, {
      compile: { exitCode: 0, output: '' },
      run: { exitCode: 124, stdout: '', stderr: '', wallSeconds: 10.01 },
    });

    const outcome = await runOnService(javaRuntime, 'x', '', javaRuntime.limits);

    expect(outcome.statusId).toBe(Judge0Status.TimeLimitExceeded);
  });

  it("reports the service's own error as a runner error", async () => {
    respond(502, { error: "The run's container failed: no capacity" });

    const outcome = await runOnService(pythonRuntime, 'x', '', pythonRuntime.limits);

    expect(outcome.statusId).toBe(Judge0Status.InternalError);
    expect(outcome.message).toBe(
      "The runner service couldn't run the code: The run's container failed: no capacity",
    );
  });

  it('reports a service that can’t be reached', async () => {
    mockFetch.mockRejectedValue(new Error('ECONNREFUSED'));

    const outcome = await runOnService(pythonRuntime, 'x', '', pythonRuntime.limits);

    expect(outcome.statusId).toBe(Judge0Status.InternalError);
    expect(outcome.message).toBe("The runner service couldn't be reached: ECONNREFUSED");
  });

  it('says what to set when it isn’t configured', async () => {
    delete process.env.RUNNER_SERVICE_URL;

    const outcome = await runOnService(pythonRuntime, 'x', '', pythonRuntime.limits);

    expect(outcome.message).toMatch(/Set RUNNER_SERVICE_URL and RUNNER_SERVICE_SECRET/);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
