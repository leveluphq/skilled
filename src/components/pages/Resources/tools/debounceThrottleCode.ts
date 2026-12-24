/** The code under the timeline. The test checks that it does what the timeline draws. */
export const debounceCode = `
function debounce(fn, wait, options = {}) {
  const { leading = false, trailing = true } = options;
  let timer = null;
  let latest = null;

  return (...args) => {
    if (leading && timer === null) fn(...args);
    else latest = args;

    // Every event starts the wait again.
    clearTimeout(timer);
    timer = setTimeout(() => {
      const last = latest;
      timer = null;
      latest = null;
      if (trailing && last) fn(...last);
    }, wait);
  };
}`;

export const throttleCode = `
function throttle(fn, wait, options = {}) {
  const { leading = true, trailing = true } = options;
  let timer = null;
  let latest = null;

  const endWait = () => {
    const last = latest;
    timer = null;
    latest = null;
    if (!trailing || !last) return;
    timer = setTimeout(endWait, wait);
    fn(...last);
  };

  return (...args) => {
    // Events never touch a timer that is already running.
    if (timer === null) {
      timer = setTimeout(endWait, wait);
      if (leading) return void fn(...args);
    }
    latest = args;
  };
}`;
