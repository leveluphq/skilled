/** The most calls we draw, and how deep they may go before we call it runaway recursion. */
export const MAX_CALLS = 500;
export const MAX_DEPTH = 100;
/** Helper functions are recorded too and dropped later, so the recorder may see more calls. */
const MAX_RECORDED = 5000;

/** One call of a recursive function. Values are text, so later changes can't touch them. */
export interface Call {
  name: string;
  args: string[];
  /** The position of the call that made this one, or -1 for the first call. */
  parent: number;
  /** What it returned. Missing if it never finished. */
  value?: string;
  /** An earlier call with the same arguments has already returned. */
  repeats: boolean;
  /** The memo had the answer, so the function's own work was skipped. */
  fromMemo?: boolean;
}

export interface Trace {
  calls: Call[];
  /** `add` is a value going into the list of answers a backtracking example keeps. */
  events: { type: 'call' | 'add' | 'return'; call: number; line?: string; value?: string }[];
  /** Why the recording ended early. */
  stopped?: 'calls' | 'depth';
  error?: string;
}

/**
 * Records every call. It is JavaScript in a string because the same text runs
 * here for our examples and inside a Web Worker for a reader's own function.
 */
const recorder = `
const __ = (() => {
  const calls = [], events = [], lines = [], stack = [], answers = new Map();
  let list = [], seen = 0, stopped, error;
  const show = (value, outer = []) => {
    if (typeof value === 'string') return JSON.stringify(value);
    if (typeof value === 'function') return 'function';
    if (value === null || typeof value !== 'object') return String(value);
    if (outer.includes(value)) return '...';
    const inner = (item) => show(item, [...outer, value]);
    if (Array.isArray(value)) return '[' + Array.from(value, inner).join(', ') + ']';
    if (value instanceof Set) return 'Set {' + Array.from(value, inner).join(', ') + '}';
    const pairs = value instanceof Map ? Array.from(value) : Object.entries(value);
    const name = value instanceof Map ? inner : String;
    return '{' + pairs.map(([key, item]) => name(key) + ': ' + inner(item)).join(', ') + '}';
  };
  const cut = (text) => (text.length > 200 ? text.slice(0, 200) + '...' : text);
  const log = (type, call, value) => events.push({ type, call, line: lines[call], value });
  const notice = () => {
    while (stack.length && seen < list.length)
      log('add', stack[stack.length - 1], cut(show(list[seen++])));
  };
  const stop = (why) => {
    stopped = why;
    throw new Error(why);
  };
  return {
    memo: false,
    watch(answersSoFar) { list = answersSoFar; },
    line(name) {
      notice();
      lines[stack[stack.length - 1]] = name;
    },
    call(name, run, self, args) {
      notice();
      if (calls.length >= ${MAX_RECORDED}) stop('calls');
      if (stack.length >= ${MAX_DEPTH}) stop('depth');
      const shown = args.map((arg) => show(arg));
      const key = name + '(' + shown.join(', ') + ')';
      const parent = stack.length ? stack[stack.length - 1] : -1;
      const id = calls.push({ name, args: shown.map(cut), parent, repeats: answers.has(key) }) - 1;
      stack.push(id);
      log('call', id);
      try {
        if (this.memo && answers.has(key)) {
          calls[id].fromMemo = true;
        } else {
          answers.set(key, run.apply(self, args));
          notice();
        }
        const value = answers.get(key);
        if (lines[id] === 'memo') calls[id].fromMemo = true;
        calls[id].value = cut(show(value));
        log('return', id);
        return value;
      } finally {
        stack.pop();
      }
    },
    trace(start) {
      try {
        start();
      } catch (failure) {
        if (!stopped) error = String(failure);
      }
      return { calls, events, stopped, error };
    },
  };
})();`;

const withoutExports = (source: string) => source.replace(/^[ \t]*export\s+(default\s+)?/gm, '');

/**
 * Sends every call of a named function through the recorder, functions inside
 * other functions included. `function fib(` becomes a recording `fib` that
 * calls the original, now named `__fib`. The same goes for `const fib = (n) =>`.
 */
const instrument = (source: string) =>
  withoutExports(source)
    .replace(/^([ \t]*)(.*?)\s*\/\/#@([\w-]+)$/gm, (_, indent, code, name) =>
      name === 'call' ? indent + code : `${indent}__.line("${name}"); ${code}`,
    )
    .replace(
      /(^|[;{}])([ \t]*)function\s+([\w$]+)\s*\(/gm,
      '$1$2function $3(...a) { return __.call("$3", __$3, this, a); } function __$3(',
    )
    .replace(
      /\b(const|let|var)\s+([\w$]+)\s*=\s*(?=function\b|\((?:[^()]|\([^()]*\))*\)\s*=>|[\w$]+\s*=>)/g,
      '$1 $2 = (...a) => __.call("$2", __$2, null, a), __$2 = ',
    );

/** The body of a function that runs `source`, makes `call` and returns its Trace. */
export const recursionProgram = (source: string, call: string, memo = false, list = '') =>
  `${recorder}
__.memo = ${memo};
${instrument(source)}
${list && `__.watch(${list});`}
return __.trace(() => (${call}
));`;

/** Runs a reader's function twice, without a memo and with one. */
export const bothPrograms = (source: string, call: string) =>
  `return [(() => {${recursionProgram(source, call)}})(),
(() => {${recursionProgram(source, call, true)}})()];`;

/** Leaves out helpers that never recurse, and cuts the trace at the most calls we draw. */
export const tidyTrace = ({ calls, events, stopped, error }: Trace): Trace => {
  const recursive = new Set(calls.slice(0, 1).map(({ name }) => name));
  for (const { name, parent } of calls)
    for (let at = parent; at >= 0 && !recursive.has(name); at = calls[at].parent)
      if (calls[at].name === name) recursive.add(name);

  // Where each recorded call ends up. A dropped call counts as the one that made it.
  const place: number[] = [];
  const kept: Call[] = [];
  calls.forEach((call, at) => {
    const parent = call.parent < 0 ? -1 : place[call.parent];
    place[at] = recursive.has(call.name) ? kept.push({ ...call, parent }) - 1 : parent;
  });
  const isKept = (at: number) => recursive.has(calls[at].name);
  const tidy = events
    .filter(({ type, call }) => type === 'add' || isKept(call))
    .map((event) => ({ ...event, call: place[event.call] }));
  const end = tidy.findIndex(({ call }) => call >= MAX_CALLS);
  if (end < 0) return { calls: kept, events: tidy, stopped, error };
  return { calls: kept.slice(0, MAX_CALLS), events: tidy.slice(0, end), stopped: 'calls' };
};

export const fullName = ({ name, args }: Call) => `${name}(${args.join(', ')})`;
const short = (text = '', most = 60) =>
  text.length > most ? `${text.slice(0, most).trimEnd()}...` : text;

/** `1`, `1 and 2`, or `1, 2 and 3`. */
const listed = (values: string[]) =>
  values.length < 2 ? values.join('') : `${values.slice(0, -1).join(', ')} and ${values.slice(-1)}`;

export interface RecursionStep {
  /** The call on top of the stack, or -1 when the stack is empty. */
  call: number;
  line?: string;
  text: string;
  /** What this step added to the list of answers. */
  added?: string;
}
export interface DrawnCall extends Call {
  /** The call in words, and a shorter form for its box in the drawing. */
  label: string;
  box: string;
  /** The steps at which it was made and at which it returned. */
  from: number;
  to: number;
  /** What it added to the list of answers. */
  added: string[];
  /** The second line of its box, once it has returned. */
  result: string;
  /** Neither it nor any call below it found an answer. */
  isBarren?: boolean;
  children: number[];
}
export interface RecursionRun {
  calls: DrawnCall[];
  steps: RecursionStep[];
  /** What the first call returned. */
  answer?: string;
  /** How many calls had the same arguments as one that was already answered. */
  repeated: number;
  deepest: number;
  /** What went wrong, in words. */
  problem?: string;
}

/**
 * Long arguments that never change, such as the list in a binary search, become
 * `…`. Boxes leave out every argument that never changes, and the function's
 * name too when that is still too wide.
 */
const labels = (calls: Call[]) => {
  const rest = calls.slice(1);
  const never = (at: number) =>
    rest.length > 1 &&
    calls.every(({ args }) => args.length <= at || args[at] === rest[0].args[at]);
  const isWide = rest.some((call) => fullName(call).length > 10);
  const isMixed = new Set(rest.map(({ name }) => name)).size > 1;
  return calls.map((call, at) => {
    const { name, args } = call;
    const shown = args.map((arg, k) => (arg.length > 6 && never(k) ? '…' : short(arg, 40)));
    const label = `${name}(${shown.join(', ')})`;
    const changing = args.filter((_, k) => !never(k));
    const box = `${isMixed ? name : ''}(${(changing.length ? changing : args).join(', ')})`;
    return { label, box: short(at && isWide ? box : label, 24) };
  });
};

/** The parts of the words that only an example knows. */
export interface Wording {
  /** How the answers a call got back make its own answer, such as `3 × 2`. */
  work?: (args: string[], got: string[]) => string;
  /** What a call finds out before it calls again or returns. */
  note?: (args: string[]) => string;
  added?: (value: string, label: string) => string;
  deadEnd?: string;
}

/** Turns a recording into the steps on screen. */
export function recursionRun(raw: Trace, wording: Wording = {}): RecursionRun {
  const { calls: traced, events, stopped, error } = tidyTrace(raw);
  const names = labels(traced);
  const calls: DrawnCall[] = traced.map((call, at) => ({
    ...call,
    ...names[at],
    from: Infinity,
    to: Infinity,
    added: [],
    result: '',
    children: [],
  }));
  calls.forEach(({ parent }, at) => parent >= 0 && calls[parent].children.push(at));
  // A function that never returns anything works by what it does, so there is no answer to reuse.
  const answering = new Set(
    calls.filter(({ value = 'undefined' }) => value !== 'undefined').map(({ name }) => name),
  );
  const givesAnswers = answering.size > 0;
  for (const call of calls) call.repeats = call.repeats && answering.has(call.name);

  const steps: RecursionStep[] = [];
  const describe = (type: 'call' | 'add' | 'return', call: DrawnCall, line = '', value = '') => {
    const { label, args } = call;
    const parent = calls[call.parent];
    if (type === 'call') {
      if (!parent) return `Start with ${short(fullName(call))}. It goes on the empty call stack.`;
      const note = wording.note ? `${wording.note(parent.args)} ` : '';
      if (call.repeats)
        return `${note}${parent.label} calls ${label}. An earlier call already worked that out.`;
      return `${note}${parent.label} calls ${label} and waits for it${
        answering.has(call.name) ? 's answer' : ' to finish'
      }.`;
    }
    if (type === 'add') return wording.added?.(value, label) || '';

    if (!answering.has(call.name)) {
      const isDeadEnd = wording.deadEnd && !call.children.length && !call.added.length;
      return `${label} ${isDeadEnd ? wording.deadEnd : 'has nothing left to do.'} ${
        parent ? `Go back to ${parent.label}.` : 'That was the first call.'
      }`;
    }
    const answer = short(call.value);
    const returns = `returns ${answer}${parent ? ` to ${parent.label}` : ''}.`;
    if (call.fromMemo) return `${label} is already in the memo. It calls nothing and ${returns}`;
    const got = call.children
      .filter((child) => answering.has(calls[child].name))
      .map((child) => short(calls[child].value));
    if (got.length) {
      const work = wording.work?.(args, got);
      return `${label} got ${listed(got)} back${
        work ? `. ${work} = ${answer}, so it` : ' and'
      } ${returns}`;
    }
    const note = wording.note ? `${wording.note(args)} ` : '';
    return line.startsWith('base')
      ? `${note}${label} is a base case, so it ${returns}`
      : `${note}${label} is finished. It ${returns}`;
  };
  for (const { type, call: at, line, value } of events) {
    const call = calls[at];
    if (type === 'call') call.from = steps.length;
    if (type === 'add') call.added.push(value!);
    if (type === 'return') {
      call.to = steps.length;
      if (answering.has(call.name)) call.result = short(call.value, 18);
      else if (call.added.length) call.result = short(call.added.join(' '), 18);
      else call.result = wording.deadEnd && !call.children.length ? 'dead end' : 'done';
      call.isBarren =
        Boolean(wording.deadEnd) &&
        !call.added.length &&
        call.children.every((child) => calls[child].isBarren);
    }
    steps.push({
      call: at,
      line: type === 'call' ? 'call' : line,
      text: describe(type, call, line, value),
      added: value,
    });
  }

  const first = calls[0];
  const repeated = calls.filter(({ repeats }) => repeats).length;
  let deepest = 0;
  const depths: number[] = [];
  calls.forEach(({ parent }, at) => {
    depths[at] = parent < 0 ? 1 : depths[parent] + 1;
    deepest = Math.max(deepest, depths[at]);
  });

  let problem: string | undefined;
  if (error) problem = `The code stopped with an error. ${error}`;
  else if (stopped === 'depth')
    problem = `Stopped with ${MAX_DEPTH} calls waiting on the stack. Check that every call gets closer to a base case. Without our limit, this would end in a stack overflow.`;
  else if (stopped)
    problem = `Stopped after ${MAX_CALLS} calls, the most this page draws. Try a smaller input.`;

  const fromMemo = calls.filter((call) => call.fromMemo).length;
  let ending = '';
  if (fromMemo) ending = `, and the memo answered ${fromMemo} of them`;
  else if (repeated) ending = `, and ${repeated} of them repeated an earlier one`;

  if (problem) steps.push({ call: steps[steps.length - 1]?.call ?? -1, text: problem });
  else if (first)
    steps.push({
      call: -1,
      text: `Done, and the call stack is empty again. ${
        givesAnswers ? `${short(fullName(first))} is ${short(first.value)}. ` : ''
      }It took ${calls.length} ${calls.length === 1 ? 'call' : 'calls'}${ending}.`,
    });
  return { calls, steps, answer: first?.value, repeated, deepest, problem };
}

/** Reads the code without running it, and gives the error if it can't be read. */
export const syntaxError = (source: string) => {
  try {
    // eslint-disable-next-line no-new-func
    new Function(withoutExports(source));
    return '';
  } catch (error) {
    return String(error);
  }
};

/** What is wrong with a reader's function or call, before running it. */
export const checkOwn = (source: string, call: string) => {
  if (/^\s*(def|class)\s/m.test(source) && !/function\b|=>/.test(source))
    return 'This runs JavaScript functions, and that looks like another language. Our examples show their code in Python too.';
  if (!/^\s*[\w$]+\s*\([\s\S]*\)\s*$/.test(call))
    return 'Write one call to start with, such as fib(5).';
  return '';
};

/** What is wrong with the recording of a reader's function, if we can't draw it at all. */
export const checkOwnTrace = ({ calls, error }: Trace, call: string) => {
  const name = call.split('(')[0].trim();
  if (!calls.length)
    return error && !error.includes(`${name} is not defined`)
      ? error
      : `Your code has no function called ${name}. Write it as function ${name}(...) { ... }, or change the call.`;
  if (calls.filter(({ parent }) => parent < 0).length > 1)
    return 'Start with a single call, such as fib(5).';
  return '';
};

/** Runs one of our own examples right here. `call` must already be checked. */
export const runExample = (source: string, call: string, list?: string, memo = false): Trace =>
  // eslint-disable-next-line no-new-func
  new Function(recursionProgram(source, call, memo, list))();

/** Checks a call such as `fib(5)` for one of our examples: plain values only, no code. */
export const checkCall = (text: string, name: string): string => {
  const [, called, args] = /^\s*([\w$]+)\s*\((.*)\)\s*;?\s*$/.exec(text) || [];
  if (called !== name) throw new Error(`Write one call of ${name}, with its values in brackets.`);
  try {
    const values: unknown[] = JSON.parse(`[${args.replace(/'/g, '"')}]`);
    return `${name}(${values.map((value) => JSON.stringify(value)).join(', ')})`;
  } catch {
    throw new Error('Use numbers, "text" in quotes and [lists], separated by commas.');
  }
};

/** Where to draw each call: `x` is its middle. Subtrees sit as close as their widths allow. */
export function treeLayout(calls: { parent: number; children: number[] }[], widths: number[]) {
  const gap = 12;
  const depth = calls.map(() => 0);
  calls.forEach(({ parent }, at) => {
    if (parent >= 0) depth[at] = depth[parent] + 1;
  });
  // How far each child is from its parent, and how far each subtree reaches at every level.
  const shift = calls.map(() => 0);
  const left: number[][] = [];
  const right: number[][] = [];
  for (let at = calls.length - 1; at >= 0; at--) {
    const { children } = calls[at];
    const reachLeft: number[] = [];
    const reachRight: number[] = [];
    children.forEach((child, order) => {
      let x = 0;
      if (order)
        left[child].forEach((edge, level) => {
          if (level < reachRight.length) x = Math.max(x, reachRight[level] - edge + gap);
        });
      shift[child] = x;
      left[child].forEach((edge, level) => {
        reachLeft[level] = Math.min(reachLeft[level] ?? Infinity, x + edge);
        reachRight[level] = Math.max(reachRight[level] ?? -Infinity, x + right[child][level]);
      });
    });
    const middle = children.length ? shift[children[children.length - 1]] / 2 : 0;
    children.forEach((child) => (shift[child] -= middle));
    left[at] = [-widths[at] / 2, ...reachLeft.map((edge) => edge - middle)];
    right[at] = [widths[at] / 2, ...reachRight.map((edge) => edge - middle)];
  }
  const start = -Math.min(0, ...(left[0] || []));
  const x: number[] = [];
  calls.forEach(({ parent }, at) => (x[at] = parent < 0 ? start : x[parent] + shift[at]));
  return {
    x,
    depth,
    width: start + Math.max(0, ...(right[0] || [])),
    levels: Math.max(0, ...depth) + 1,
  };
}
