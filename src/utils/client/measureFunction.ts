import { Fit, fitGrowth, inputKinds, Point, rates, sizesFor } from 'utils/shared/growth';
import { countSteps } from 'utils/shared/stepCounter';
import { stepWorker } from 'utils/shared/stepWorker';

/** What we measured for one order of the input, such as sorted numbers. */
export interface Measured {
  label: string;
  points: Point[];
  fit: Fit | null;
  /** Why it didn't reach the largest size: too many steps, too much recursion or too slow. */
  stopped: '' | 'steps' | 'stack' | 'time';
  /** The error that the function ended with, if it threw one of its own. */
  threw: string;
}

export interface Measurement {
  kind: string;
  /** The slowest order first. */
  orders: Measured[];
  /** Second and later parameters that we filled in ourselves. */
  extraArguments: number;
}

const TIME_LIMIT = 8000;

type Message = {
  kind: string;
  n: number;
  steps?: number;
  threw: string;
  stopped?: Measured['stopped'];
  extraArguments: number;
  error?: string;
  done?: boolean;
};

const slowestFirst = (a: Measured, b: Measured) =>
  (b.fit ? rates.indexOf(b.fit.rate) : -1) - (a.fit ? rates.indexOf(a.fit.rate) : -1);

/** Puts the worker's messages together. */
export const readMeasurement = (kindId: string, messages: Message[]): Measurement => {
  const kind = inputKinds.find(({ id }) => id === kindId)!;
  const orders = kind.varieties.map((variety): Measured => {
    const own = messages.filter((message) => message.kind === variety.kind);
    const points = own.filter((message) => message.steps !== undefined);
    const end = own.find((message) => message.stopped !== undefined);
    return {
      label: variety.label,
      points: points.map(({ n, steps }) => ({ n, steps: Math.max(1, steps!) })),
      fit: fitGrowth(points.map(({ n, steps }) => ({ n, steps: Math.max(1, steps!) }))),
      stopped: end ? end.stopped! : 'time',
      threw: points[points.length - 1]?.threw || '',
    };
  });
  return {
    kind: kindId,
    orders: orders.sort(slowestFirst),
    extraArguments: Math.max(0, ...messages.map((message) => message.extraArguments || 0)),
  };
};

/**
 * Runs a pasted function on larger and larger inputs in a worker, and counts its
 * steps. The worker is stopped when time is up, whatever the code is doing.
 */
export const measureFunction = (code: string, kindId: string, args: string) => {
  let stop = () => {};
  const result = new Promise<Measurement>((resolve, reject) => {
    const kind = inputKinds.find(({ id }) => id === kindId)!;
    const request = {
      ...countSteps(code),
      args,
      inputs: kind.varieties.map((variety) => ({
        kind: variety.kind,
        sizes: sizesFor(variety.kind),
        extra: kind.extra,
      })),
    };
    const messages: Message[] = [];
    const worker = new Worker(
      `data:text/javascript;charset=utf-8,${encodeURIComponent(stepWorker)}`,
    );
    const finish = () => {
      stop();
      resolve(readMeasurement(kindId, messages));
    };
    const timer = setTimeout(finish, TIME_LIMIT);
    stop = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    worker.onmessage = ({ data }: { data: Message }) => {
      if (data.error) {
        stop();
        reject(new Error(data.error));
      } else if (data.done) finish();
      else messages.push(data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      stop();
      reject(new Error(event.message || 'Your browser could not start the measurement.'));
    };
    worker.postMessage(request);
  });
  return { result, stop: () => stop() };
};
