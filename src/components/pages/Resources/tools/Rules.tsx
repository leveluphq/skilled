import * as React from 'react';
import styled from 'styled-components';
import { tones } from './Visualizer';

const List = styled.ul`
  margin: 14px 0;
  padding: 0;
  list-style: none;
  li {
    display: flex;
    gap: 10px;
  }
  strong {
    flex: 0 0 52px;
  }
`;

/** The rules of a data structure, and whether the one on screen keeps them right now. */
export const Rules = ({ items }: { items: { text: string; holds: boolean }[] }) => (
  <List aria-label="Rules">
    {items.map(({ text, holds }) => (
      <li key={text}>
        <strong style={{ color: holds ? tones.done : tones.changed }}>
          {holds ? 'Holds' : 'Broken'}
        </strong>
        {text}
      </li>
    ))}
  </List>
);
