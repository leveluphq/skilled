import fetch from 'isomorphic-unfetch';
import { LanguageRuntime, Limits } from '../runtimes/types';
import { RunOutcome } from '../verdict';
import {
  RunnerResponse,
  internalError,
  outcomeFromResponse,
  runnerRequest,
  runnerSeconds,
} from './runner';

// Runs a program on a hosted code runner (docs/runner-service.md): the
// language images with the runner's agent, behind POST /run/{language}.
// Cloudflare Containers hosts it, and a Docker host can, with the agent's
// dispatcher; the app only knows RUNNER_SERVICE_URL and RUNNER_SERVICE_SECRET,
// so moving hosts changes nothing here.

// A new container can take a while to start (Cloudflare's cold starts)
const START_ALLOWANCE_SECONDS = 45;

export const runOnService = async (
  runtime: LanguageRuntime,
  source: string,
  stdin: string,
  limits: Limits = runtime.limits,
): Promise<RunOutcome> => {
  const url = process.env.RUNNER_SERVICE_URL;
  const secret = process.env.RUNNER_SERVICE_SECRET;

  if (!url || !secret) {
    return internalError(
      'Set RUNNER_SERVICE_URL and RUNNER_SERVICE_SECRET to run code on the runner service',
    );
  }

  const request = runnerRequest(runtime, source, stdin, limits);
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    (runnerSeconds(limits) + START_ALLOWANCE_SECONDS) * 1000,
  );

  let status: number;
  let body: RunnerResponse | null = null;

  try {
    const response = await fetch(
      `${url.replace(/\/+$/, '')}/run/${runtime.language.toLowerCase()}`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      } as RequestInit,
    );
    status = response.status;
    body = (await response.json().catch(() => null)) as RunnerResponse | null;
  } catch (error) {
    return internalError(
      `The runner service couldn't be reached: ${error instanceof Error ? error.message : error}`,
    );
  } finally {
    clearTimeout(timer);
  }

  if (status !== 200 || !body || body.error || !(body.compile || body.run)) {
    return internalError(
      `The runner service couldn't run the code: ${(body && body.error) || `HTTP ${status}`}`,
    );
  }

  return outcomeFromResponse(body, limits);
};
