import * as React from 'react';
import styled from 'styled-components';
import { codeShapes } from 'utils/shared/codeShapes';
import { ToolPanel } from '../styles';
import { CodeLanguageProvider, LanguageButtons, LanguageCode } from './CodeLanguage';

const Shapes = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
  gap: 18px 24px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  li {
    min-width: 0;
  }
  && h3 {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin: 0;
    font-size: 16px;
  }
  strong {
    white-space: nowrap;
    color: ${({ theme }) => theme.color.brand};
  }
  && p {
    margin: 0;
    font-size: 15px;
  }
`;

/** For code that isn't JavaScript: find the piece that looks like yours and read off its Big O. */
export default function BigOShapes() {
  return (
    <CodeLanguageProvider>
      <ToolPanel aria-labelledby="shapes">
        <h2 id="shapes">Big O of common Python, Java and C++ code</h2>
        <p>
          Find the pieces that look like yours. Pieces one after the other: the largest one counts.
          A piece inside another: multiply them. Here nums has n items and other has m.
        </p>
        <LanguageButtons />
        <Shapes>
          {codeShapes.map(({ name, growth, why, code }) => (
            <li key={name}>
              <h3>
                {name} <strong>{growth}</strong>
              </h3>
              <LanguageCode code={code} hasButtons={false} />
              <p>{why}</p>
            </li>
          ))}
        </Shapes>
      </ToolPanel>
    </CodeLanguageProvider>
  );
}
