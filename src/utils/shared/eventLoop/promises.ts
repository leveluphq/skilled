import {
  display,
  ErrorValue,
  fail,
  FunctionValue,
  isCallable,
  lookIn,
  NativeFunction,
  PromiseValue,
  Run,
  Thrown,
  Value,
} from './interpreter';

type Settled = 'fulfilled' | 'rejected';

/** What promises need from the event loop. */
export interface Loop {
  record: (text: string, line?: number) => void;
  /** Records a step with a built-in function on top of the stack. */
  recordIn: (label: string, text: string, line?: number) => void;
  enter: (label: string) => void;
  leave: () => void;
  /** Whether some code is still on the call stack. */
  isBusy: () => boolean;
  queueMicrotask: (label: string, run: () => void) => void;
  /** Shows something that waits for a promise. Returns a function that removes it. */
  park: (label: string) => () => void;
  call: (fn: Value, args: Value[], line: number, why: string) => Run;
}

/** Code that runs in a microtask once a promise has settled. */
interface Reaction {
  label: (state: PromiseValue['state']) => string;
  run: (state: Settled, value: Value) => void;
}

export const method = (name: string, run: NativeFunction['run']) => new NativeFunction(name, run);
export const briefOf = (fn: Value) => (fn as FunctionValue | NativeFunction).brief;
/** Where a callback is written, or where it was handed over if the browser made it. */
export const lineOf = (fn: Value, line: number) => (fn instanceof FunctionValue ? fn.line : line);

/** Runs code that can't pause. An error thrown by the code goes to `onError`. */
export const attempt = (
  run: () => Value,
  onDone: (value: Value) => void,
  onError: (error: Value) => void,
) => {
  let value: Value;
  try {
    value = run();
  } catch (error) {
    if (!(error instanceof Thrown)) throw error;
    onError(error.value);
    return;
  }
  onDone(value);
};

/**
 * Promises and async functions. They queue the same microtasks in the same order as
 * the ECMAScript specification does, because that order decides what prints first.
 */
export function createPromises(loop: Loop) {
  const { record, recordIn } = loop;
  const reactions = new Map<PromiseValue, (() => void)[]>();
  const handled = new Set<PromiseValue>();
  /** Failed promises that nothing has looked at yet. */
  const unhandled = new Set<PromiseValue>();

  /** Settles a promise and says what that sets off. */
  const settle = (promise: PromiseValue, state: Settled, value: Value) => {
    promise.state = state;
    promise.value = value;
    if (state === 'rejected' && !handled.has(promise)) unhandled.add(promise);
    const waiting = reactions.get(promise) || [];
    reactions.delete(promise);
    waiting.forEach((queue) => queue());
    if (!waiting.length) return '';
    return waiting.length === 1
      ? ' The code waiting for it joins the microtask queue.'
      : ` The ${waiting.length} callbacks waiting for it join the microtask queue.`;
  };

  /** Runs `reaction` in a microtask as soon as the promise has settled. */
  const react = (promise: PromiseValue, reaction: Reaction) => {
    handled.add(promise);
    unhandled.delete(promise);
    const queue = () =>
      loop.queueMicrotask(reaction.label(promise.state), () =>
        reaction.run(promise.state as Settled, promise.value),
      );
    if (promise.state !== 'pending') {
      queue();
      return;
    }
    const unpark = loop.park(reaction.label('pending'));
    reactions.set(promise, [
      ...(reactions.get(promise) || []),
      () => {
        unpark();
        queue();
      },
    ]);
  };

  /** What `resolve(value)` does. Following another promise costs two extra microtasks. */
  const resolve = (promise: PromiseValue, value: Value): string => {
    if (value === promise)
      return settle(
        promise,
        'rejected',
        new ErrorValue('TypeError', 'Chaining cycle detected for promise #<Promise>'),
      );
    if (!(value instanceof PromiseValue)) return settle(promise, 'fulfilled', value);
    const setUp = 'wait for the inner promise';
    const copy = 'copy the inner result';
    loop.queueMicrotask(setUp, () => {
      react(value, {
        label: () => copy,
        run: (state, result) => {
          const what = settle(promise, state, result);
          recordIn(copy, `The outer promise is now ${state} too.${what}`);
        },
      });
      recordIn(
        setUp,
        `JavaScript calls .then on the inner promise. ${
          value.state === 'pending'
            ? 'It has to wait until that one settles.'
            : 'It is already settled, but passing on its result takes one more microtask.'
        }`,
      );
    });
    return ' It was given another promise, so it has to follow that one. A microtask sets that up.';
  };

  /** `Promise.resolve(value)`, which `await` uses too. */
  const toPromise = (value: Value) => {
    if (value instanceof PromiseValue) return value;
    const promise = new PromiseValue();
    settle(promise, 'fulfilled', value);
    return promise;
  };

  const callNow = (fn: Value, args: Value[], line: number, why: string) =>
    loop.call(fn, args, line, why).next().value;

  const then = (promise: PromiseValue, onDone: Value, onError: Value, line: number) => {
    const derived = new PromiseValue();
    const main = isCallable(onDone) ? onDone : onError;
    const mainLabel = isCallable(main) ? briefOf(main) : '.then';
    const pick = (state: PromiseValue['state']) => (state === 'rejected' ? onError : onDone);
    react(promise, {
      label: (state) => {
        if (state === 'pending') return mainLabel;
        return isCallable(pick(state)) ? briefOf(pick(state)) : `skip ${mainLabel}`;
      },
      run: (state, value) => {
        const fn = pick(state);
        const at = lineOf(isCallable(fn) ? fn : main, line);
        if (!isCallable(fn)) {
          const what = settle(derived, state, value);
          recordIn(
            `skip ${mainLabel}`,
            state === 'rejected'
              ? `The promise failed, and this callback doesn't handle errors. Skip it and pass the error along.${what}`
              : `The promise didn't fail, so skip this error handler and pass the value along.${what}`,
            at,
          );
          return;
        }
        attempt(
          () => callNow(fn, [value], at, 'Take the oldest microtask and run it.'),
          (result) => {
            const what = resolve(derived, result);
            const isPromise = result instanceof PromiseValue;
            if (what)
              record(
                isPromise
                  ? `The callback returned a promise, so the promise from .then can't finish yet.${what}`
                  : `The callback is done, so the promise from .then is fulfilled.${what}`,
                at,
              );
          },
          (error) => {
            const what = settle(derived, 'rejected', error);
            record(
              `The error leaves the callback, so the promise from .then is rejected.${what}`,
              at,
            );
          },
        );
      },
    });
    record(
      promise.state === 'pending'
        ? 'The promise is still pending, so the callback has to wait for it.'
        : `The promise is already ${promise.state}, so the callback goes into the microtask queue. It can't run yet.`,
      line,
    );
    return derived;
  };

  /** `finally` runs its function, then passes on the result from before it. */
  const lastly = (promise: PromiseValue, fn: Value, line: number) => {
    if (!isCallable(fn)) return then(promise, fn, fn, line);
    const label = 'pass on the old result';
    const wrap = (state: Settled) => {
      const callback = method('finally', ([value]) => {
        const passed = new PromiseValue();
        react(toPromise(callNow(fn, [], lineOf(fn, line), 'finally runs either way.')), {
          label: () => label,
          run: (inner, error) => {
            const what =
              inner === 'rejected' ? settle(passed, inner, error) : settle(passed, state, value);
            recordIn(label, `finally is done with its function.${what}`);
          },
        });
        return passed;
      });
      callback.brief = briefOf(fn);
      return callback;
    };
    return then(promise, wrap('fulfilled'), wrap('rejected'), line);
  };

  const promiseMethod = (promise: PromiseValue, name: string) =>
    lookIn(
      {
        then: method('then', ([a, b], line) => then(promise, a, b, line)),
        catch: method('catch', ([b], line) => then(promise, undefined, b, line)),
        finally: method('finally', ([fn], line) => lastly(promise, fn, line)),
      },
      name,
    );

  function* newPromise([fn]: Value[], line: number): Run {
    if (!isCallable(fn))
      throw fail('TypeError', `Promise resolver ${display(fn)} is not a function`);
    const promise = new PromiseValue();
    let isUsed = false;
    const settler = (name: string, state: Settled) =>
      method(name, ([value], at) => {
        const label = `${name}()`;
        if (isUsed) {
          recordIn(label, `This promise already has its result, so ${label} does nothing.`, at);
          return;
        }
        isUsed = true;
        const what =
          state === 'fulfilled' ? resolve(promise, value) : settle(promise, state, value);
        recordIn(
          label,
          promise.state === 'pending'
            ? `${label} is called.${what}`
            : `${label} makes the promise ${state}.${what || ' Nothing waits for it yet.'}`,
          at,
        );
      });
    try {
      yield* loop.call(
        fn,
        [settler('resolve', 'fulfilled'), settler('reject', 'rejected')],
        line,
        'new Promise runs its function right away, before the next line.',
      );
    } catch (error) {
      if (!(error instanceof Thrown)) throw error;
      if (!isUsed) settle(promise, 'rejected', error.value);
    }
    return promise;
  }

  /**
   * Promise.all and its relatives. `onEach` handles one settled item: `finish` settles
   * the combined promise, and `keep` stores a result and says whether it was the last.
   */
  const combine = (
    name: string,
    onEach: (
      state: Settled,
      value: Value,
      finish: (state: Settled, value: Value) => void,
      keep: (value: Value) => Value[] | undefined,
    ) => void,
    whenEmpty?: [Settled, () => Value],
  ) =>
    method(name, ([items]) => {
      if (!Array.isArray(items)) throw fail('TypeError', `${display(items)} is not iterable`);
      const promise = new PromiseValue();
      const results: Value[] = Array(items.length).fill(undefined);
      let left = items.length;
      if (!left && whenEmpty) settle(promise, whenEmpty[0], whenEmpty[1]());
      items.forEach((item, i) => {
        const label = `Promise.${name}: item ${i}`;
        react(toPromise(item), {
          label: () => label,
          run: (state, value) => {
            let what = '';
            onEach(
              state,
              value,
              (end, result) => {
                if (promise.state === 'pending') what = settle(promise, end, result);
              },
              (result) => {
                results[i] = result;
                left -= 1;
                return left ? undefined : results;
              },
            );
            recordIn(
              label,
              `Promise.${name} hears that item ${i} is ${state}. Its own promise is ${promise.state}.${what}`,
            );
          },
        });
      });
      return promise;
    });
  const noneWorked = () => new ErrorValue('AggregateError', 'All promises were rejected');
  const outcome = (status: Settled, value: Value) =>
    Object.assign(
      Object.create(null),
      status === 'rejected' ? { status, reason: value } : { status, value },
    );

  const PromiseGlobal = new NativeFunction(
    'Promise',
    () => {
      throw fail('TypeError', "Promise constructor cannot be invoked without 'new'");
    },
    {
      resolve: method('resolve', ([value]) => toPromise(value)),
      reject: method('reject', ([error]) => {
        const promise = new PromiseValue();
        settle(promise, 'rejected', error);
        return promise;
      }),
      all: combine(
        'all',
        (state, value, finish, keep) => {
          if (state === 'rejected') return finish(state, value);
          const all = keep(value);
          return all && finish('fulfilled', all);
        },
        ['fulfilled', () => []],
      ),
      allSettled: combine(
        'allSettled',
        (state, value, finish, keep) => {
          const all = keep(outcome(state, value));
          if (all) finish('fulfilled', all);
        },
        ['fulfilled', () => []],
      ),
      race: combine('race', (state, value, finish) => finish(state, value)),
      any: combine(
        'any',
        (state, value, finish, keep) => {
          if (state === 'fulfilled') finish(state, value);
          else if (keep(value)) finish('rejected', noneWorked());
        },
        ['rejected', noneWorked],
      ),
    },
    newPromise,
  );

  /** Runs an async function up to its first `await`, which hands control back. */
  const startAsync = (run: Run, fn: FunctionValue) => {
    const promise = new PromiseValue();
    const advance = (next: () => ReturnType<Run['next']>) => {
      let result: ReturnType<Run['next']> | undefined;
      attempt(
        () => {
          result = next();
        },
        () => loop.leave(),
        (error) => {
          loop.leave();
          const what = settle(promise, 'rejected', error);
          record(`The error leaves ${fn.title}, so its promise is rejected.${what}`, fn.line);
        },
      );
      if (!result) return;
      if (result.done) {
        const what = resolve(promise, result.value);
        record(
          result.value instanceof PromiseValue
            ? `${fn.title} returned a promise.${what}`
            : `${fn.title} is done, so its promise is fulfilled.${what}`,
          fn.line,
        );
        return;
      }
      const { value, line } = result.value as { value: Value; line: number };
      const awaited = toPromise(value);
      react(awaited, {
        label: () => `${fn.name ? fn.label : 'async function'} continues`,
        run: (state, settled) => {
          loop.enter(fn.label);
          const isError = state === 'rejected';
          record(
            isError
              ? `${fn.title} picks up at its await. The promise failed, so await throws the error.`
              : `${fn.title} picks up at its await, with everything it had before.`,
            line,
          );
          advance(() => (isError ? run.throw(new Thrown(settled)) : run.next(settled)));
        },
      });
      record(
        `await pauses ${fn.title}. ${
          awaited.state === 'pending'
            ? 'The rest of it waits until the promise settles.'
            : 'There is nothing to wait for, but the rest still goes into the microtask queue.'
        }${loop.isBusy() ? ' The code that called it carries on.' : ''}`,
        line,
      );
    };
    advance(() => run.next());
    return promise;
  };

  return { PromiseGlobal, promiseMethod, startAsync, callNow, handled, unhandled };
}
