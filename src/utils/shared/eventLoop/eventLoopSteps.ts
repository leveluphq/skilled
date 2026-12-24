import {
  createInterpreter,
  display,
  ErrorValue,
  fail,
  isCallable,
  NativeFunction,
  NativeObject,
  Node,
  Unsupported,
  Value,
} from './interpreter';
import { attempt, briefOf, createPromises, lineOf, method } from './promises';

/** A function on the stack, a callback in a queue or something that waits. */
export interface LoopItem {
  id: number;
  label: string;
  /** What a waiting item waits for, unless that is a promise. */
  until?: string;
}

/** One moment of a program. */
export interface LoopStep {
  text: string;
  /** The line that runs, from 1. */
  line?: number;
  /** What the event loop is busy with. */
  phase: 'task' | 'microtasks' | 'draw' | 'wait';
  /** Milliseconds since the script started. */
  time: number;
  stack: LoopItem[];
  waiting: LoopItem[];
  tasks: LoopItem[];
  microtasks: LoopItem[];
  output: { text: string; isError: boolean }[];
}

/** What the page shows before anything runs. */
export const startStep: LoopStep = {
  text: 'Nothing has run yet. The whole script is the first task.',
  phase: 'task',
  time: 0,
  stack: [],
  waiting: [],
  tasks: [{ id: 0, label: 'the script' }],
  microtasks: [],
  output: [],
};

export const MAX_STEPS = 400;
/** How many expressions can run before the tool decides that a loop never ends. */
const MAX_WORK = 200000;
/** Most screens draw about 60 times a second. */
const FRAME = 16;

/** Ends the run early and keeps the steps so far. */
class Stop extends Error {}

type Job = LoopItem & { run: () => void };
type Timer = Job & { due: number; line: number };
/** An animation frame callback or a click listener. */
type Callback = { id: number; fn: Value; line: number };

type Parse = (
  source: string,
  options: { ecmaVersion: 2022; locations: true; allowAwaitOutsideFunction: true },
) => unknown;

const parseProgram = (source: string, parse: Parse) => {
  try {
    return parse(source, {
      ecmaVersion: 2022,
      locations: true,
      allowAwaitOutsideFunction: true,
    }) as Node;
  } catch (failure) {
    const { message, loc } = failure as Error & { loc?: { line: number } };
    const what = message.includes('sourceType')
      ? "this tool can't load other files, so leave out import and export"
      : message.replace(/ \(\d+:\d+\)$/, '');
    throw new Error(`Line ${loc?.line || 1}: ${what[0].toLowerCase()}${what.slice(1)}.`);
  }
};

/**
 * Runs JavaScript the way a browser does and records every step: one task, then every
 * microtask, then a chance to draw, and around again. Time is simulated, so the result
 * is the same on every run. Throws an Error with a message for the reader when the
 * code has a mistake in it or uses something this tool doesn't know.
 */
export function eventLoopSteps(source: string, parse: Parse): LoopStep[] {
  const program = parseProgram(source, parse);
  const steps: LoopStep[] = [startStep];
  const stack: LoopItem[] = [];
  const tasks: Job[] = [];
  const microtasks: Job[] = [];
  const timers: Timer[] = [];
  const frames: Callback[] = [];
  const listeners: Callback[] = [];
  /** Callbacks and paused functions that wait for a promise. */
  const parked: LoopItem[] = [];
  const output: LoopStep['output'] = [];
  let phase: LoopStep['phase'] = 'task';
  let now = 0;
  let frameAt = Infinity;
  let nextId = 1;

  // ---- Recording ----

  const show = ({ id, label }: LoopItem) => ({ id, label });
  const showCallback =
    (until: string) =>
    ({ id, fn }: Callback) => ({ id, label: briefOf(fn), until });
  const record = (text: string, line?: number) => {
    steps.push({
      text,
      line,
      phase,
      time: now,
      stack: [...stack],
      waiting: [
        ...timers.map((timer) => ({ ...show(timer), until: `${timer.due} ms` })),
        ...frames.map(showCallback('frame')),
        ...listeners.map(showCallback('click')),
        ...parked,
      ],
      tasks: tasks.map(show),
      microtasks: microtasks.map(show),
      output: [...output],
    });
    if (steps.length >= MAX_STEPS)
      throw new Stop(`This code keeps going, so the tool stops after ${MAX_STEPS} steps.`);
  };
  const enter = (label: string) => {
    stack.push({ id: nextId++, label });
  };
  const leave = () => {
    stack.pop();
  };
  const recordIn = (label: string, text: string, line?: number) => {
    enter(label);
    record(text, line);
    leave();
  };
  const remove = (list: { id: number }[], id: Value) => {
    const at = list.findIndex((item) => item.id === id);
    if (at >= 0) list.splice(at, 1);
  };

  // ---- Running callbacks ----

  const queueMicrotask = (label: string, run: () => void) => {
    microtasks.push({ id: nextId++, label, run });
  };
  const { PromiseGlobal, promiseMethod, startAsync, callNow, handled, unhandled } = createPromises({
    record,
    recordIn,
    enter,
    leave,
    queueMicrotask,
    isBusy: () => stack.length > 0,
    park: (label) => {
      const item = { id: nextId++, label };
      parked.push(item);
      return () => remove(parked, item.id);
    },
    call: (...args) => language.call(...args),
  });

  const reportError = (error: Value, line?: number, prefix = 'Uncaught') => {
    output.push({ text: `${prefix} ${display(error)}`, isError: true });
    record('Nothing catches the error, so the browser prints it and moves on.', line);
  };
  /** Calls a function that the browser starts, not the code. */
  const runCallback = (fn: Value, args: Value[], line: number, why: string) =>
    attempt(
      () => callNow(fn, args, line, why),
      () => undefined,
      (error) => reportError(error, line),
    );
  const runMicrotasks = () => {
    const before = phase;
    phase = 'microtasks';
    while (microtasks.length) microtasks.shift()!.run();
    phase = before;
  };

  // ---- Timers ----

  /** How many timers in a row have started each other. */
  let timerDepth = 0;
  const cleared = new Set<Value>();

  /** Moves the timers whose time is up into the task queue. */
  const releaseTimers = (why: (timer: Timer) => string) =>
    timers
      .filter(({ due }) => due <= now)
      .sort((a, b) => a.due - b.due || a.id - b.id)
      .forEach((timer) => {
        remove(timers, timer.id);
        tasks.push(timer);
        record(why(timer), timer.line);
      });

  const timerFunction = (name: string, isRepeating: boolean) =>
    method(name, ([fn, wait, ...args], line) => {
      if (!isCallable(fn)) throw new Unsupported(line, `give ${name} a function to call.`);
      const delay = Math.max(0, Math.trunc(Number(wait)) || 0);
      const id = nextId++;
      const start = (depth: number) => {
        timers.push({
          id,
          label: briefOf(fn),
          line: lineOf(fn, line),
          // Browsers slow down timers that keep starting each other.
          due: now + (depth > 5 ? Math.max(4, delay) : delay),
          run: () => {
            timerDepth = depth;
            runCallback(fn, args, lineOf(fn, line), 'Take one task from the queue: this timer.');
            if (isRepeating && !cleared.has(id)) start(depth + 1);
          },
        });
      };
      start(timerDepth + 1);
      recordIn(
        `${name}()`,
        `${name} hands the function to the browser, which ${
          isRepeating ? `will call it every ${delay} ms` : `holds on to it for ${delay} ms`
        }. The code carries on without waiting.`,
        line,
      );
      releaseTimers(
        () => "That time is up at once, so the function joins the task queue. It can't run yet.",
      );
      return id;
    });
  const clearFunction = (name: string) =>
    method(name, ([id], line) => {
      cleared.add(id);
      remove(timers, id);
      remove(tasks, id);
      recordIn(`${name}()`, `${name} cancels the timer.`, line);
    });

  // ---- The button and animation frames ----

  let isClicked = false;
  const click = () => {
    const isFromCode = stack.length > 0;
    isClicked = true;
    [...listeners].forEach(({ fn, line }, i) => {
      runCallback(
        fn,
        [Object.assign(Object.create(null), { type: 'click' })],
        lineOf(fn, line),
        `${i ? 'Then run the next' : 'Run the first'} click listener.${
          isFromCode ? ' The code that called click() is still on the stack.' : ''
        }`,
      );
      // After a real click the stack is empty here, so microtasks run between two listeners.
      if (!isFromCode) runMicrotasks();
    });
  };
  const button = new NativeObject('button', {
    addEventListener: method('addEventListener', ([type, fn, options], line) => {
      if (type !== 'click' || !isCallable(fn) || options !== undefined)
        throw new Unsupported(line, "write button.addEventListener('click', yourFunction).");
      listeners.push({ id: nextId++, fn, line });
      record('The browser remembers this function and calls it on every click.', line);
    }),
    click: method('click', (_, line) => {
      enter('button.click()');
      record('button.click() runs the listeners now, in the middle of this code.', line);
      click();
      leave();
    }),
  });

  const requestFrame = method('requestAnimationFrame', ([fn], line) => {
    if (!isCallable(fn)) throw fail('TypeError', 'requestAnimationFrame needs a function');
    const id = nextId++;
    if (!frames.length) frameAt = (Math.floor(now / FRAME) + 1) * FRAME;
    frames.push({ id, fn, line });
    recordIn(
      'requestAnimationFrame()',
      'The browser keeps the function until just before it draws the next frame.',
      line,
    );
    return id;
  });
  const drawFrame = () => {
    phase = 'draw';
    frames.splice(0).forEach(({ fn, line }) => {
      runCallback(
        fn,
        [now],
        lineOf(fn, line),
        `A new frame is due at ${now} ms. Run this callback before drawing it.`,
      );
      runMicrotasks();
    });
    record('The browser draws the frame.');
  };

  // ---- Everything the code can use ----

  const members = (names: string, make: (name: string) => Value) =>
    Object.fromEntries(names.split(' ').map((name) => [name, make(name)]));
  const log = (name: string) =>
    method(name, (args, line) => {
      if (args.length > 1 && typeof args[0] === 'string' && /%[sdifoOc]/.test(args[0]))
        throw new Unsupported(line, "this tool can't use % codes in console.log.");
      output.push({ text: args.map((value) => display(value)).join(' '), isError: false });
      const what = args.map((value) => display(value, true)).join(' ') || 'an empty line';
      recordIn(`console.${name}()`, `Print ${what}.`, line);
    });
  const errorType = (name: string) => {
    const make = ([message]: Value[]) =>
      new ErrorValue(name, message === undefined ? '' : display(message));
    return new NativeFunction(name, make, {}, function* (args) {
      return make(args);
    });
  };
  const host = Math as unknown as Record<string, (...args: number[]) => number>;
  let clockWasRead = false;
  const clock = (from: number) => ({
    now: method('now', () => {
      clockWasRead = true;
      return from + now;
    }),
  });

  const globals: Record<string, Value> = {
    button,
    clearInterval: clearFunction('clearInterval'),
    clearTimeout: clearFunction('clearTimeout'),
    console: new NativeObject('console', members('log info warn error', log)),
    Date: new NativeObject('Date', clock(1.8e12)),
    document: new NativeObject(
      'document',
      members('querySelector getElementById', (name) => method(name, () => button)),
    ),
    Math: new NativeObject(
      'Math',
      members('abs ceil floor max min pow round sign sqrt trunc', (name) =>
        method(name, (args) => host[name](...args.map(Number))),
      ),
    ),
    performance: new NativeObject('performance', clock(0)),
    Promise: PromiseGlobal,
    queueMicrotask: method('queueMicrotask', ([fn], line) => {
      if (!isCallable(fn)) throw fail('TypeError', 'queueMicrotask needs a function');
      const at = lineOf(fn, line);
      queueMicrotask(briefOf(fn), () =>
        runCallback(fn, [], at, 'Take the oldest microtask and run it.'),
      );
      recordIn('queueMicrotask()', 'The function goes straight into the microtask queue.', line);
    }),
    requestAnimationFrame: requestFrame,
    setInterval: timerFunction('setInterval', true),
    setTimeout: timerFunction('setTimeout', false),
    ...members('Error TypeError RangeError', errorType),
  };

  let work = 0;
  const language = createInterpreter(source, {
    record,
    enter,
    leave,
    startAsync,
    promiseMethod,
    tick: () => {
      work += 1;
      if (work > MAX_WORK)
        throw new Stop(
          'This code never lets go of the call stack. A real page would freeze, so the tool stops here.',
        );
    },
    looped: () => {
      // Code takes no time in this tool, except a loop that watches the clock.
      if (!clockWasRead) return;
      clockWasRead = false;
      now += 1;
      releaseTimers(
        () =>
          `It is ${now} ms and this timer is up, but the loop is still running. The function can only join the task queue.`,
      );
    },
  });
  Object.keys(globals).forEach((name) =>
    language.globals.names.set(name, { value: globals[name] }),
  );

  // ---- The event loop ----

  const runScript = () => {
    enter('the script');
    record('The script starts. The code that is running now is on the call stack.', 1);
    attempt(
      () => {
        const { done, value } = language.runProgram(program).next();
        if (!done)
          throw new Unsupported(
            (value as { line: number }).line,
            'await outside a function only works in a module. Put it in an async function.',
          );
        return undefined;
      },
      () => undefined,
      (error) => reportError(error),
    );
    leave();
  };

  const afterTask = () => {
    if (microtasks.length) {
      phase = 'microtasks';
      record('The call stack is empty. Before anything else, run every microtask.');
      runMicrotasks();
    }
    // The browser reports these in a task of its own, in case a handler still turns up.
    unhandled.forEach((promise) =>
      tasks.push({
        id: nextId++,
        label: 'report the failed promise',
        run: () => {
          if (!handled.has(promise)) reportError(promise.value, undefined, 'Uncaught (in promise)');
        },
      }),
    );
    unhandled.clear();
    if (frames.length && now >= frameAt) drawFrame();
    else if (tasks.length) {
      phase = 'draw';
      record('No microtasks are left. The browser can draw the page now if something changed.');
    }
  };

  /** Finds the next task when the queue is empty. Returns false when nothing can happen. */
  const waitForTask = () => {
    phase = 'wait';
    const next = Math.min(frames.length ? frameAt : Infinity, ...timers.map(({ due }) => due));
    if (next < Infinity) {
      now = Math.max(now, next);
      releaseTimers(
        (timer) =>
          `Nothing can run, so the browser waits. At ${timer.due} ms this timer is up, and its function joins the task queue.`,
      );
      return true;
    }
    if (isClicked || !listeners.length) return false;
    tasks.push({ id: nextId++, label: 'a click on the button', run: click });
    record('All is quiet, so let us say you click the button now. That adds a task.');
    return true;
  };

  try {
    runScript();
    do {
      afterTask();
      phase = 'task';
      timerDepth = 0;
      tasks.shift()?.run();
    } while (tasks.length || microtasks.length || unhandled.size || waitForTask());
    phase = 'wait';
    record(
      parked.length
        ? 'Nothing is left to run. The code that still waits here never continues, because nothing settles its promise.'
        : 'Everything has run. The event loop waits for something new to happen.',
    );
  } catch (failure) {
    if (!(failure instanceof Stop)) throw failure;
    steps.push({ ...steps[steps.length - 1], text: failure.message });
  }
  return steps;
}
