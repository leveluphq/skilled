import * as React from 'react';
import styled from 'styled-components';
import { CodePanel } from './Visualizer';

const Box = styled.div`
  @media (min-width: 901px) {
    pre {
      position: relative;
      max-height: 600px;
      overflow: auto;
    }
  }
`;

/** A CodePanel for code taller than the screen: beside the drawing, it follows the running line. */
export const LongCode = ({ code, line }: React.ComponentProps<typeof CodePanel>) => {
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const current = box.current?.querySelector<HTMLElement>('code[data-current]');
    const pre = current?.parentElement;
    if (!current || !pre || pre.scrollHeight <= pre.clientHeight) return;
    const top = current.offsetTop - pre.scrollTop;
    if (top < 20 || top > pre.clientHeight - 50)
      pre.scrollTo({ top: current.offsetTop - pre.clientHeight / 3 });
  }, [code, line]);
  return (
    <Box ref={box}>
      <CodePanel code={code} line={line} />
    </Box>
  );
};
