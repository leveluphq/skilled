/**
 * A small JavaScript interpreter for the event loop visualizer, which has to stop
 * after every call, promise and timer. It covers the part of the language that
 * interview questions use. Anything else throws `Unsupported`, so that it never
 * shows a wrong answer. Code can only reach the names and methods listed here.
 */

/** A syntax tree node from acorn. */
export interface Node {
  type: string;
  start: number;
  end: number;
  loc: { start: { line: number } };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}
export type Value = unknown;
/** Running code. It stops at every `await` and hands over the awaited value. */
export type Run<T = Value> = Generator<{ value: Value; line: number }, T, Value>;

export class Unsupported extends Error {
  constructor(line: number, what: string) {
    super(`Line ${line}: ${what}`);
  }
}
/** An error or other value thrown by the code being shown. */
export class Thrown {
  constructor(public value: Value) {}
}
export class ErrorValue {
  constructor(
    public name: string,
    public message: string,
  ) {}
}
export class PromiseValue {
  state: 'pending' | 'fulfilled' | 'rejected' = 'pending';
  value: Value = undefined;
}
export class FunctionValue {
  line: number;
  label: string;
  title: string;
  constructor(
    public node: Node,
    public scope: Scope,
    public name: string,
    public source: string,
    /** What a queue shows: `load()`, or the code inside when it has no name. */
    public brief: string,
  ) {
    this.line = node.loc.start.line;
    /** What the call stack shows. */
    this.label = name ? `${name}()` : `callback, line ${this.line}`;
    /** What a sentence says. */
    this.title = name ? this.label : 'this function';
  }
}
/** A function that the browser provides. */
export class NativeFunction {
  label: string;
  brief: string;
  constructor(
    public name: string,
    public run: (args: Value[], line: number) => Value | Run,
    public members: Record<string, Value> = {},
    public construct?: (args: Value[], line: number) => Run,
  ) {
    this.label = `${name}()`;
    this.brief = this.label;
  }
}
/** An object that the browser provides, such as console. */
export class NativeObject {
  constructor(
    public name: string,
    public members: Record<string, Value>,
  ) {}
}

const notReady = Symbol('declared further down');
export class Scope {
  names = new Map<string, { value: Value; constant?: boolean }>();
  constructor(private parent?: Scope) {}
  find(name: string): { value: Value; constant?: boolean } | undefined {
    return this.names.get(name) || this.parent?.find(name);
  }
  copy() {
    const next = new Scope(this.parent);
    this.names.forEach((entry, name) => next.names.set(name, { ...entry }));
    return next;
  }
}

/** What the event loop does while code runs. */
export interface Hooks {
  record: (text: string, line: number) => void;
  enter: (label: string) => void;
  leave: () => void;
  /** Runs an async function up to its first await and returns its promise. */
  startAsync: (run: Run, fn: FunctionValue) => PromiseValue;
  promiseMethod: (promise: PromiseValue, name: string) => Value;
  /** Called for every expression, to stop code that never ends. */
  tick: () => void;
  /** Called after each turn of a loop. */
  looped: (line: number) => void;
}

/** Reads a table by a name from the code, and never finds what every object inherits. */
export const lookIn = <T>(table: Record<string, T>, name: string): T | undefined =>
  Object.prototype.hasOwnProperty.call(table, name) ? table[name] : undefined;
export const fail = (name: string, message: string) => new Thrown(new ErrorValue(name, message));
export const isCallable = (value: Value): value is FunctionValue | NativeFunction =>
  value instanceof FunctionValue || value instanceof NativeFunction;
const isRun = (value: Value): value is Run =>
  typeof (value as { next?: unknown } | undefined)?.next === 'function';
const isPlain = (value: Value): value is Record<string, Value> =>
  typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === null;

const supported =
  'It runs functions, loops, promises, async and await, timers, animation frames and clicks on one button.';
const unsupported: Record<string, string> = {
  ChainExpression: 'optional chaining (?.)',
  ClassDeclaration: 'classes',
  ClassExpression: 'classes',
  ForInStatement: 'for...in loops',
  ImportExpression: 'imports',
  LabeledStatement: 'labels',
  SwitchStatement: 'switch. Use if instead',
  TaggedTemplateExpression: 'tagged templates',
  ThisExpression: 'this',
  YieldExpression: 'generators',
};
const missing: Record<string, string> = {
  fetch: 'fetch needs a real server. Use a promise with setTimeout to stand in for it.',
  process: 'process only exists in Node.js, and this tool shows a browser.',
  setImmediate: 'setImmediate only exists in Node.js, and this tool shows a browser.',
  require: 'require only exists in Node.js, and this tool shows a browser.',
};

/** A value as text, for `+`, template strings and join. */
export const toText = (value: Value): string => {
  if (Array.isArray(value)) return value.map((item) => (item == null ? '' : toText(item))).join();
  if (value instanceof ErrorValue)
    return value.message ? `${value.name}: ${value.message}` : value.name;
  if (value instanceof PromiseValue) return '[object Promise]';
  if (value instanceof FunctionValue) return value.source;
  if (value instanceof NativeFunction) return `function ${value.name}() { [native code] }`;
  if (typeof value === 'object' && value !== null) return '[object Object]';
  return String(value);
};

/** A value the way the browser's console prints it. */
export const display = (value: Value, isInside = false): string => {
  if (typeof value === 'string') return isInside ? `'${value}'` : value;
  if (Array.isArray(value)) return `[${value.map((item) => display(item, true)).join(', ')}]`;
  if (value instanceof PromiseValue)
    return `Promise {<${value.state}>${
      value.state === 'pending' ? '' : `: ${display(value.value, true)}`
    }}`;
  if (isPlain(value))
    return `{${Object.keys(value)
      .map((key) => `${key}: ${display(value[key], true)}`)
      .join(', ')}}`;
  if (Object.is(value, -0)) return '-0';
  return toText(value);
};

const simple = (value: Value) =>
  (typeof value === 'object' && value !== null ? toText(value) : value) as never;
const operators: Record<string, (a: never, b: never) => Value> = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a % b,
  '**': (a, b) => a ** b,
  '<': (a, b) => a < b,
  '<=': (a, b) => a <= b,
  '>': (a, b) => a > b,
  '>=': (a, b) => a >= b,
};
const isObject = (value: Value) => typeof value === 'object' && value !== null;
const operate = (operator: string, a: Value, b: Value, line: number): Value => {
  if (operator === '===') return a === b;
  if (operator === '!==') return a !== b;
  if (operator === '==' || operator === '!=') {
    const areEqual =
      isObject(a) === isObject(b) || a == null || b == null
        ? a == b // eslint-disable-line eqeqeq
        : simple(a) == simple(b); // eslint-disable-line eqeqeq
    return areEqual === (operator === '==');
  }
  if (!operators[operator]) throw new Unsupported(line, `this tool can't run ${operator}.`);
  return operators[operator](simple(a), simple(b));
};

// Methods that only read or change their own value and never call back into the code.
const plainMethods: Record<string, string[]> = {
  array: 'push pop shift unshift slice concat includes indexOf reverse fill at'.split(' '),
  string:
    'toUpperCase toLowerCase slice includes indexOf repeat padStart padEnd trim split startsWith endsWith charAt at'.split(
      ' ',
    ),
  number: ['toFixed'],
};

export function createInterpreter(source: string, hooks: Hooks) {
  const lineOf = (node: Node) => node.loc.start.line;
  const refuse = (node: Node, what = unsupported[node.type] || 'this kind of code') => {
    const [name, hint] = what.split('. ');
    return new Unsupported(
      lineOf(node),
      `this tool can't run ${name}. ${hint ? `${hint}.` : supported}`,
    );
  };

  const makeFunction = (node: Node, scope: Scope, name = '') => {
    if (node.generator) throw refuse(node, 'generators');
    const own = node.id?.name || name;
    const first = node.body.type === 'BlockStatement' ? node.body.body[0] : node.body;
    const inside = first
      ? source.slice(first.start, first.end).replace(/\s+/g, ' ').replace(/;$/, '')
      : 'empty function';
    const brief = own ? `${own}()` : inside + (node.body.body?.length > 1 ? '; …' : '');
    return new FunctionValue(node, scope, own, source.slice(node.start, node.end), brief);
  };

  /** Runs a function. `why` replaces the usual step text, for callbacks. */
  function* call(fn: Value, args: Value[], line: number, why?: string): Run {
    if (fn instanceof NativeFunction) {
      if (why) {
        hooks.enter(fn.label);
        hooks.record(why, line);
        hooks.leave();
      }
      const result = fn.run(args, line);
      return isRun(result) ? yield* result : result;
    }
    const target = fn as FunctionValue;
    hooks.enter(target.label);
    hooks.record(why || `Call ${target.title}. It goes on top of the call stack.`, line);
    if (target.node.async) return hooks.startAsync(runBody(target, args), target);
    let result: Value;
    try {
      result = yield* runBody(target, args);
    } finally {
      hooks.leave();
    }
    if (!why) hooks.record(`${target.title} is done, so it leaves the call stack.`, line);
    return result;
  }

  function* runBody(fn: FunctionValue, args: Value[]): Run {
    const { params, body } = fn.node;
    const scope = new Scope(fn.scope);
    for (let i = 0; i < params.length; i++) {
      const isRest = params[i].type === 'RestElement';
      yield* bind(
        isRest ? params[i].argument : params[i],
        isRest ? args.slice(i) : args[i],
        scope,
        'let',
      );
    }
    if (body.type !== 'BlockStatement') return yield* evaluate(body, scope);
    hoistVars(body, scope);
    const end = yield* block(body.body, new Scope(scope), true);
    return end?.type === 'return' ? end.value : undefined;
  }

  // ---- Names ----

  /** `var` belongs to the whole function, however deep it is written. */
  const hoistVars = (node: Node, scope: Scope) => {
    const visit = (item: unknown) => {
      if (Array.isArray(item)) item.forEach(visit);
      else if (item && typeof (item as Node).type === 'string') {
        const child = item as Node;
        if (/Function/.test(child.type)) return;
        if (child.type === 'VariableDeclaration' && child.kind === 'var')
          child.declarations.forEach(({ id }: Node) =>
            namesIn(id).forEach((name) => {
              if (!scope.names.has(name)) scope.names.set(name, { value: undefined });
            }),
          );
        Object.keys(child).forEach((key) => key !== 'loc' && visit(child[key]));
      }
    };
    visit(node.body);
  };
  const namesIn = (pattern: Node | null): string[] => {
    if (!pattern) return [];
    if (pattern.type === 'Identifier') return [pattern.name];
    if (pattern.type === 'ArrayPattern') return pattern.elements.flatMap(namesIn);
    if (pattern.type === 'ObjectPattern') return pattern.properties.flatMap(namesIn);
    return namesIn(pattern.value || pattern.argument || pattern.left);
  };

  const lookUp = (node: Node, scope: Scope) => {
    const entry = scope.find(node.name);
    if (entry) {
      if (entry.value === notReady)
        throw fail('ReferenceError', `Cannot access '${node.name}' before initialization`);
      return entry;
    }
    const hint = lookIn(missing, node.name);
    if (hint) throw new Unsupported(lineOf(node), hint);
    if (node.name === 'arguments' || node.name in globalThis)
      throw refuse(node, `code that uses ${node.name}`);
    return undefined;
  };

  const assign = (node: Node, value: Value, scope: Scope) => {
    const entry = lookUp(node, scope);
    if (entry?.constant) throw fail('TypeError', 'Assignment to constant variable.');
    if (entry) entry.value = value;
    else globals.names.set(node.name, { value });
  };

  /** Where `x += 1` and `list[i]++` read and write. */
  function* placeOf(node: Node, scope: Scope) {
    if (node.type !== 'MemberExpression') {
      const value = yield* evaluate(node, scope);
      return { get: () => value, set: (next: Value) => assign(node, next, scope) };
    }
    const object = yield* evaluate(node.object, scope);
    const key = yield* keyOf(node, scope);
    return {
      get: () => getMember(object, key, node.property),
      set: (next: Value) => setMember(object, key, next, node),
    };
  }

  /** Declares names (with a `kind`) or assigns to them, through any destructuring. */
  function* bind(pattern: Node, value: Value, scope: Scope, kind?: string): Run<void> {
    if (pattern.type === 'Identifier') {
      if (kind === 'let' || kind === 'const')
        scope.names.set(pattern.name, { value, constant: kind === 'const' });
      else assign(pattern, value, scope);
    } else if (pattern.type === 'AssignmentPattern') {
      const actual =
        value === undefined ? yield* named(pattern.right, pattern.left.name, scope) : value;
      yield* bind(pattern.left, actual, scope, kind);
    } else if (pattern.type === 'ArrayPattern') {
      const items = listOf(value, pattern);
      for (let i = 0; i < pattern.elements.length; i++) {
        const element = pattern.elements[i];
        if (element?.type === 'RestElement')
          yield* bind(element.argument, items.slice(i), scope, kind);
        else if (element) yield* bind(element, items[i], scope, kind);
      }
    } else if (pattern.type === 'ObjectPattern') {
      for (const property of pattern.properties) {
        if (property.type !== 'Property') throw refuse(property, '... in an object pattern');
        const key = yield* keyOf(property, scope);
        yield* bind(property.value, getMember(value, key, property), scope, kind);
      }
    } else if (pattern.type === 'MemberExpression') {
      const object = yield* evaluate(pattern.object, scope);
      setMember(object, yield* keyOf(pattern, scope), value, pattern);
    } else throw refuse(pattern);
  }

  // ---- Values and their properties ----

  const listOf = (value: Value, node: Node): Value[] => {
    if (typeof value === 'string') return Array.from(value);
    if (!Array.isArray(value))
      throw fail('TypeError', `${source.slice(node.start, node.end)} is not iterable`);
    return value;
  };

  function* keyOf(node: Node, scope: Scope): Run<string> {
    const key = node.type === 'Property' ? node.key : node.property;
    if (node.computed) return toText(yield* evaluate(key, scope));
    return key.type === 'Identifier' ? key.name : String(key.value);
  }

  const getMember = (object: Value, key: string, node: Node): Value => {
    if (object === null || object === undefined)
      throw fail('TypeError', `Cannot read properties of ${object} (reading '${key}')`);
    if (isPlain(object)) {
      if (!(key in object) && key in Object.prototype) throw refuse(node, `.${key}`);
      return object[key];
    }
    if (object instanceof NativeFunction || object instanceof NativeObject) {
      const member = lookIn(object.members, key);
      if (member !== undefined) return member;
      throw refuse(node, `${object.name}.${key}`);
    }
    if (object instanceof ErrorValue && (key === 'message' || key === 'name')) return object[key];
    if (object instanceof PromiseValue) {
      const method = hooks.promiseMethod(object, key);
      if (method) return method;
    }
    if (object instanceof FunctionValue && key === 'name') return object.name;
    if (Array.isArray(object)) {
      if (key === 'length' || /^\d+$/.test(key)) return object[key as never];
      if (key === 'join')
        return new NativeFunction('join', ([by = ',']) =>
          object.map((item) => (item == null ? '' : toText(item))).join(toText(by)),
        );
      const eachMethod = lookIn(callbackMethods, key);
      if (eachMethod)
        return new NativeFunction(key, ([fn, start], line) => {
          if (!isCallable(fn)) throw fail('TypeError', `${display(fn)} is not a function`);
          return eachMethod(object, fn, line, start);
        });
    }
    if (typeof object === 'string' && (key === 'length' || /^\d+$/.test(key)))
      return object[key as never];
    const kind = Array.isArray(object) ? 'array' : typeof object;
    if (plainMethods[kind]?.includes(key))
      return new NativeFunction(key, (args) => {
        try {
          return (object as Record<string, (...args: Value[]) => Value>)[key](...args);
        } catch (error) {
          throw fail((error as Error).name, (error as Error).message);
        }
      });
    // Real JavaScript has more here, or something else could have added it.
    throw refuse(node, `.${key} on this ${kind === 'object' ? 'value' : kind}`);
  };

  const setMember = (object: Value, key: string, value: Value, node: Node) => {
    if (object === null || object === undefined)
      throw fail('TypeError', `Cannot set properties of ${object} (setting '${key}')`);
    if (isPlain(object) || (Array.isArray(object) && (key === 'length' || /^\d+$/.test(key))))
      (object as Record<string, Value>)[key] = value;
    else throw refuse(node, `code that sets .${key} here`);
  };

  // The array methods that call a function once for each item.
  const eachItem =
    (finish: (results: Value[], items: Value[]) => Value) =>
    (items: Value[], fn: Value, line: number): Run =>
      (function* () {
        const results: Value[] = [];
        for (let i = 0; i < items.length; i++)
          results.push(
            yield* call(
              fn,
              [items[i], i, items],
              line,
              `Call the function for item ${i}, ${display(items[i], true)}.`,
            ),
          );
        return finish(results, items);
      })();
  const callbackMethods: Record<
    string,
    (items: Value[], fn: Value, line: number, start: Value) => Run
  > = {
    forEach: eachItem(() => undefined),
    map: eachItem((results) => results),
    filter: eachItem((results, items) => items.filter((_, i) => results[i])),
    *reduce(items, fn, line, start) {
      let total = start === undefined ? items[0] : start;
      for (let i = start === undefined ? 1 : 0; i < items.length; i++)
        total = yield* call(
          fn,
          [total, items[i], i, items],
          line,
          `Call the function for item ${i}.`,
        );
      return total;
    },
  };

  // ---- Expressions ----

  /** A function gets the name of the variable it is first stored in. */
  function* named(node: Node, name: string | undefined, scope: Scope): Run {
    if (/^(Arrow)?FunctionExpression$/.test(node.type)) return makeFunction(node, scope, name);
    return yield* evaluate(node, scope);
  }

  function* evaluateAll(nodes: (Node | null)[], scope: Scope): Run<Value[]> {
    const values: Value[] = [];
    for (const node of nodes) {
      if (node?.type === 'SpreadElement')
        values.push(...listOf(yield* evaluate(node.argument, scope), node.argument));
      else values.push(node ? yield* evaluate(node, scope) : undefined);
    }
    return values;
  }

  function* evaluate(node: Node, scope: Scope): Run {
    hooks.tick();
    switch (node.type) {
      case 'Literal':
        if (node.regex) throw refuse(node, 'regular expressions');
        if (node.bigint) throw refuse(node, 'BigInt');
        return node.value;
      case 'TemplateLiteral': {
        const values = yield* evaluateAll(node.expressions, scope);
        return node.quasis
          .map(
            (part: Node, i: number) => part.value.cooked + (i in values ? toText(values[i]) : ''),
          )
          .join('');
      }
      case 'Identifier': {
        if (node.name === 'undefined') return undefined;
        if (node.name === 'NaN') return NaN;
        if (node.name === 'Infinity') return Infinity;
        const entry = lookUp(node, scope);
        if (!entry) throw fail('ReferenceError', `${node.name} is not defined`);
        return entry.value;
      }
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        return makeFunction(node, scope);
      case 'ArrayExpression':
        return yield* evaluateAll(node.elements, scope);
      case 'ObjectExpression': {
        const object = Object.create(null);
        for (const property of node.properties) {
          if (property.type === 'SpreadElement') {
            const from = yield* evaluate(property.argument, scope);
            if (!isPlain(from)) throw refuse(property, '... with this value');
            Object.assign(object, from);
          } else {
            if (property.kind !== 'init') throw refuse(property, 'getters and setters');
            const key = yield* keyOf(property, scope);
            if (key === 'then') throw refuse(property, 'objects with their own then method');
            object[key] = yield* named(property.value, key, scope);
          }
        }
        return object;
      }
      case 'MemberExpression': {
        const object = yield* evaluate(node.object, scope);
        return getMember(object, yield* keyOf(node, scope), node.property);
      }
      case 'CallExpression': {
        const { callee } = node;
        if (callee.type === 'Super' || callee.type === 'Import') throw refuse(node);
        const fn = yield* evaluate(callee, scope);
        const args = yield* evaluateAll(node.arguments, scope);
        if (!isCallable(fn))
          throw fail('TypeError', `${source.slice(callee.start, callee.end)} is not a function`);
        return yield* call(fn, args, lineOf(callee.property || callee));
      }
      case 'NewExpression': {
        const fn = yield* evaluate(node.callee, scope);
        const args = yield* evaluateAll(node.arguments, scope);
        if (!(fn instanceof NativeFunction) || !fn.construct)
          throw refuse(node, `new ${source.slice(node.callee.start, node.callee.end)}()`);
        return yield* fn.construct(args, lineOf(node));
      }
      case 'AwaitExpression': {
        const value = yield* evaluate(node.argument, scope);
        return yield { value, line: lineOf(node) };
      }
      case 'UnaryExpression': {
        if (node.operator === 'typeof') {
          const { argument } = node;
          if (argument.type === 'Identifier' && argument.name !== 'undefined') {
            const entry = lookUp(argument, scope);
            if (!entry) return 'undefined';
          }
          const value = yield* evaluate(argument, scope);
          return isCallable(value) ? 'function' : typeof value;
        }
        const value = yield* evaluate(node.argument, scope);
        if (node.operator === '!') return !value;
        if (node.operator === '-') return -simple(value);
        if (node.operator === '+') return +simple(value);
        if (node.operator === 'void') return undefined;
        throw refuse(node, node.operator);
      }
      case 'BinaryExpression': {
        const left = yield* evaluate(node.left, scope);
        return operate(node.operator, left, yield* evaluate(node.right, scope), lineOf(node));
      }
      case 'LogicalExpression': {
        const left = yield* evaluate(node.left, scope);
        const isEnough =
          node.operator === '&&' ? !left : node.operator === '||' ? !!left : left != null;
        return isEnough ? left : yield* evaluate(node.right, scope);
      }
      case 'ConditionalExpression':
        return yield* evaluate(
          (yield* evaluate(node.test, scope)) ? node.consequent : node.alternate,
          scope,
        );
      case 'SequenceExpression':
        return (yield* evaluateAll(node.expressions, scope)).pop();
      case 'AssignmentExpression': {
        const { left, right, operator } = node;
        if (/^(&&|\|\||\?\?)=$/.test(operator)) throw refuse(node, operator);
        if (operator === '=') {
          const value = yield* named(right, left.name, scope);
          yield* bind(left, value, scope);
          return value;
        }
        const place = yield* placeOf(left, scope);
        const before = place.get();
        const value = operate(
          operator.slice(0, -1),
          before,
          yield* evaluate(right, scope),
          lineOf(node),
        );
        place.set(value);
        return value;
      }
      case 'UpdateExpression': {
        const place = yield* placeOf(node.argument, scope);
        const before = +simple(place.get());
        const after = node.operator === '++' ? before + 1 : before - 1;
        place.set(after);
        return node.prefix ? after : before;
      }
      default:
        throw refuse(node);
    }
  }

  // ---- Statements ----

  type End = { type: 'return' | 'break' | 'continue'; value?: Value } | undefined;

  function* block(nodes: Node[], scope: Scope, isFunctionBody = false): Run<End> {
    for (const node of nodes) {
      if (node.type === 'FunctionDeclaration') {
        if (!isFunctionBody)
          throw refuse(node, 'functions declared inside a block. Move it out of the block');
        scope.names.set(node.id.name, { value: makeFunction(node, scope) });
      } else if (node.type === 'VariableDeclaration' && node.kind !== 'var')
        node.declarations.forEach(({ id }: Node) =>
          namesIn(id).forEach((name) => scope.names.set(name, { value: notReady })),
        );
    }
    for (const node of nodes) {
      const end = yield* execute(node, scope);
      if (end) return end;
    }
    return undefined;
  }

  /** Runs one turn of a loop and says whether the loop is over. */
  function* turn(node: Node, scope: Scope): Run<{ isOver: boolean; end?: End }> {
    const end = yield* execute(node.body, scope);
    hooks.looped(lineOf(node));
    if (end?.type === 'return') return { isOver: true, end };
    return { isOver: end?.type === 'break' };
  }

  function* execute(node: Node, scope: Scope): Run<End> {
    hooks.tick();
    switch (node.type) {
      case 'EmptyStatement':
      case 'FunctionDeclaration':
        return undefined;
      case 'ExpressionStatement':
        yield* evaluate(node.expression, scope);
        return undefined;
      case 'VariableDeclaration':
        for (const { id, init } of node.declarations) {
          if (!init && node.kind === 'var') continue;
          const value = init ? yield* named(init, id.name, scope) : undefined;
          yield* bind(id, value, scope, node.kind);
        }
        return undefined;
      case 'BlockStatement':
        return yield* block(node.body, new Scope(scope));
      case 'IfStatement': {
        const branch = (yield* evaluate(node.test, scope)) ? node.consequent : node.alternate;
        return branch ? yield* execute(branch, scope) : undefined;
      }
      case 'ReturnStatement':
        return {
          type: 'return',
          value: node.argument ? yield* evaluate(node.argument, scope) : undefined,
        };
      case 'BreakStatement':
        return { type: 'break' };
      case 'ContinueStatement':
        return { type: 'continue' };
      case 'WhileStatement':
      case 'DoWhileStatement': {
        let isFirst = node.type === 'DoWhileStatement';
        while (isFirst || (yield* evaluate(node.test, scope))) {
          isFirst = false;
          const { isOver, end } = yield* turn(node, scope);
          if (isOver) return end;
        }
        return undefined;
      }
      case 'ForStatement': {
        let own = new Scope(scope);
        if (node.init?.type === 'VariableDeclaration') yield* execute(node.init, own);
        else if (node.init) yield* evaluate(node.init, own);
        while (!node.test || (yield* evaluate(node.test, own))) {
          const { isOver, end } = yield* turn(node, own);
          if (isOver) return end;
          // Each turn has its own copy of `let i`, which is what callbacks remember.
          own = own.copy();
          if (node.update) yield* evaluate(node.update, own);
        }
        return undefined;
      }
      case 'ForOfStatement': {
        if (node.await) throw refuse(node, 'for await loops');
        const items = listOf(yield* evaluate(node.right, scope), node.right);
        for (let i = 0; i < items.length; i++) {
          const own = new Scope(scope);
          if (node.left.type === 'VariableDeclaration')
            yield* bind(node.left.declarations[0].id, items[i], own, node.left.kind);
          else yield* bind(node.left, items[i], own);
          const { isOver, end } = yield* turn(node, own);
          if (isOver) return end;
        }
        return undefined;
      }
      case 'ThrowStatement': {
        const value = yield* evaluate(node.argument, scope);
        hooks.record(`Throw ${display(value, true)}.`, lineOf(node));
        throw new Thrown(value);
      }
      case 'TryStatement':
        return yield* executeTry(node, scope);
      default:
        throw refuse(node);
    }
  }

  function* executeTry({ block: body, handler, finalizer }: Node, scope: Scope): Run<End> {
    let end: End;
    let error: Thrown | undefined;
    try {
      end = yield* execute(body, scope);
    } catch (thrown) {
      if (!(thrown instanceof Thrown)) throw thrown;
      error = thrown;
    }
    if (error && handler) {
      const own = new Scope(scope);
      hooks.record(`catch takes the error ${display(error.value, true)}.`, lineOf(handler));
      try {
        if (handler.param) yield* bind(handler.param, error.value, own, 'let');
        error = undefined;
        end = yield* execute(handler.body, own);
      } catch (thrown) {
        if (!(thrown instanceof Thrown)) throw thrown;
        error = thrown;
      }
    }
    if (finalizer) {
      const last = yield* execute(finalizer, scope);
      if (last) return last;
    }
    if (error) throw error;
    return end;
  }

  const globals = new Scope();
  function* runProgram(program: Node): Run<void> {
    hoistVars(program, globals);
    yield* block(program.body, globals, true);
  }

  return { call, runProgram, globals };
}
