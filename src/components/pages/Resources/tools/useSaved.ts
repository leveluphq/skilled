import * as React from 'react';

/**
 * State that this browser remembers. The first render always shows `initial`,
 * so it matches the server's. `read` checks what was stored, because an older
 * version of the page, or a person, may have written it.
 */
export const useSaved = <T>(key: string, initial: T, read: (stored: unknown) => T) => {
  const [value, setValue] = React.useState(initial);
  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) setValue(read(JSON.parse(stored)));
    } catch {
      // Without storage the tool still works; it just forgets.
    }
  }, []);
  const save = (next: T) => {
    setValue(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // As above.
    }
  };
  return [value, save] as const;
};

/** Reads a stored list of ids and drops any that no longer exist. */
export const readIds = (ids: string[]) => (stored: unknown) =>
  Array.isArray(stored) ? ids.filter((id) => stored.includes(id)) : [];
