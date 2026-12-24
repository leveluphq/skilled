import * as React from 'react';
import dynamic from 'next/dynamic';
import { headingId } from 'utils/shared/headings';
import { CodeTabs } from './LanguageTabs';
import Picture from './Picture';
import Steps from './Steps';
import { TableScroll } from './styles';

const textContent = (node: React.ReactNode): string =>
  React.Children.toArray(node)
    .map((child) =>
      React.isValidElement(child) ? textContent(child.props.children) : String(child),
    )
    .join('');

const heading = (Tag: 'h2' | 'h3') => {
  const Heading = ({ children }: { children?: React.ReactNode }) => (
    <Tag id={headingId(textContent(children))}>{children}</Tag>
  );
  return Heading;
};

/** What an article's MDX can use, on every reading page. */
const articleComponents: Record<string, React.ElementType> = {
  h2: heading('h2'),
  h3: heading('h3'),
  table: ({ children }: { children?: React.ReactNode }) => (
    <TableScroll>
      <table>{children}</table>
    </TableScroll>
  ),
  CodeTabs,
  Picture,
  Steps,
  // Only the topics page needs the full list.
  ProblemList: dynamic(() => import('./ProblemList')),
};
export default articleComponents;
