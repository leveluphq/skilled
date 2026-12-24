/** Why a worker stopped. `line` is the line of the code it was given. */
export interface WorkerFailure {
  message: string;
  line?: number;
}

/**
 * Runs JavaScript away from the page and gives back what it returns. A loop
 * that never ends can't freeze the tab: the worker is stopped when time is up.
 */
export const runInWorker = <T>(body: string, timeout = 2000) =>
  new Promise<T>((resolve, reject) => {
    const url = URL.createObjectURL(
      new Blob([`postMessage((() => {${body}\n})());`], { type: 'text/javascript' }),
    );
    const worker = new Worker(url);
    const stop = () => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
    };
    const fail = (failure: WorkerFailure) => {
      stop();
      reject(failure);
    };
    const timer = setTimeout(
      () => fail({ message: `It was still running after ${timeout / 1000} seconds.` }),
      timeout,
    );
    worker.onmessage = ({ data }) => {
      stop();
      resolve(data);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fail({ message: event.message.replace(/^Uncaught /, ''), line: event.lineno });
    };
  });
