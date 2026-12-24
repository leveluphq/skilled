/**
 * Prints values the way Node does. It is text because it runs in a worker,
 * where the site's own code isn't loaded. The braces keep its names away from
 * the snippet, which may well have a `show` of its own.
 */
export const consoleSource = `{
  const list = (parts, open, close) =>
    parts.length ? open + ' ' + parts.join(', ') + ' ' + close : open + close;
  const show = (value, depth = 0) => {
    if (typeof value === 'string') return depth ? "'" + value + "'" : value;
    if (typeof value === 'bigint') return value + 'n';
    if (Object.is(value, -0)) return '-0';
    if (typeof value === 'function')
      return (/^class/.test(value) ? '[class ' : '[Function: ') + (value.name || '(anonymous)') + ']';
    if (value === null || typeof value !== 'object') return String(value);
    if (value instanceof Error) return value.name + ': ' + value.message;
    if (value instanceof Promise) return 'Promise {}';
    if (depth > 2) return Array.isArray(value) ? '[Array]' : '[Object]';
    const inner = (item) => show(item, depth + 1);
    if (Array.isArray(value))
      return list(Array.from(value, (item, at) => (at in value ? inner(item) : '<empty>')), '[', ']');
    if (value instanceof Map)
      return 'Map(' + value.size + ') ' +
        list(Array.from(value, ([key, item]) => inner(key) + ' => ' + inner(item)), '{', '}');
    if (value instanceof Set)
      return 'Set(' + value.size + ') ' + list(Array.from(value, inner), '{', '}');
    const name = value.constructor && value.constructor.name;
    return (name && name !== 'Object' ? name + ' ' : '') +
      list(Object.keys(value).map((key) => key + ': ' + inner(value[key])), '{', '}');
  };
  let lines = 0;
  const print = (...values) => {
    lines += 1;
    if (lines > 200) throw new Error('Stopped after 200 lines');
    postMessage(values.map((value) => show(value)).join(' '));
  };
  Object.assign(console, { log: print, info: print, warn: print, error: print });
}
`;

const workerSource = `${consoleSource}
addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  console.log('Uncaught (in promise)', event.reason);
});
onmessage = (event) => importScripts(event.data);
`;

/**
 * Runs JavaScript the reader typed in a worker, away from the page, and stops
 * it after two seconds, so an endless loop does no harm. Returns a function
 * that stops it early.
 */
export const runSnippet = (
  code: string,
  { onLine, onEnd }: { onLine: (line: string) => void; onEnd: () => void },
) => {
  const urls = [workerSource, code].map((source) =>
    URL.createObjectURL(new Blob([source], { type: 'text/javascript' })),
  );
  const worker = new Worker(urls[0]);
  const stop = () => {
    clearTimeout(timer);
    worker.terminate();
    urls.forEach((url) => URL.revokeObjectURL(url));
  };
  const timer = setTimeout(() => {
    stop();
    onEnd();
  }, 2000);
  worker.onmessage = (event) => onLine(String(event.data));
  worker.onerror = (event) => {
    event.preventDefault();
    onLine(event.message);
  };
  // A script of its own, so a 'use strict' on its first line counts.
  worker.postMessage(urls[1]);
  return stop;
};
