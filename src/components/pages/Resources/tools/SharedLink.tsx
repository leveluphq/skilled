import * as React from 'react';

/** Opens a tool with the input in its address, such as /tools/binary-tree-visualizer?tree=1,2,3 */
export const useSharedInput = (name: string, open: (value: string) => void) => {
  React.useEffect(() => {
    const value = new URLSearchParams(window.location.search).get(name);
    if (value !== null) open(value);
  }, []);
};

/** Copies an address that opens the tool with this input, for a classmate or a lesson. */
export const CopyLink = ({ name, value }: { name: string; value: string }) => {
  const [isCopied, setIsCopied] = React.useState(false);
  React.useEffect(() => setIsCopied(false), [value]);
  const copy = async () => {
    const { pathname, hash } = window.location;
    const query = encodeURIComponent(value).replace(/%2C/g, ',');
    // The address bar has the link too, in case the browser doesn't allow copying.
    window.history.replaceState(window.history.state, '', `${pathname}?${name}=${query}${hash}`);
    await navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    setIsCopied(true);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite">
      {isCopied ? 'Link copied' : 'Copy a link'}
    </button>
  );
};
