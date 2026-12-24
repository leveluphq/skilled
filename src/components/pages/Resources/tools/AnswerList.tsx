import * as React from 'react';
import styled from 'styled-components';
import { Rich } from './Snippet';

interface Group {
  id: string;
  name: string;
  intro?: string;
  items: { id: string; name: string; label: string; body: React.ReactNode }[];
}

const List = styled.section`
  margin-bottom: 44px;
  > h2 {
    margin-bottom: 12px;
    font-size: 27px;
    line-height: 1.35;
  }
  > p,
  > div > p {
    max-width: 780px;
    margin: 0 0 16px;
    font-size: 16px;
    line-height: 1.8;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  h3 {
    margin: 32px 0 10px;
    font-size: 21px;
    scroll-margin-top: 24px;
  }
  > div > div {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
    gap: 8px 20px;
    align-items: start;
  }
  details {
    min-width: 0;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 8px;
  }
  summary {
    min-height: 44px;
    padding: 10px 14px;
    font-size: 15px;
    line-height: 1.6;
    cursor: pointer;
  }
  small {
    margin-left: 8px;
    font-size: 13px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  details > div {
    padding: 0 14px 10px;
    font-size: 15px;
    line-height: 1.75;
  }
  details p {
    margin: 10px 0;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

/**
 * Every question of a practice tool with its answer, in the page from the start
 * for people who came to read, and for search engines.
 */
const AnswerListBody = ({
  title,
  intro,
  groups,
}: {
  title: string;
  intro: string;
  groups: Group[];
}) => {
  let number = 0;
  return (
    <List className="screen-related">
      <h2>{title}</h2>
      <p>{intro}</p>
      {groups.map((group) => (
        <div key={group.id}>
          <h3 id={group.id}>{group.name}</h3>
          {group.intro && (
            <p>
              <Rich>{group.intro}</Rich>
            </p>
          )}
          <div>
            {group.items.map((item) => {
              number += 1;
              return (
                <details key={item.id}>
                  <summary>
                    {number}. {item.name}
                    <small>{item.label}</small>
                  </summary>
                  <div>{item.body}</div>
                </details>
              );
            })}
          </div>
        </div>
      ))}
    </List>
  );
};

/** It never changes, so playing with the tool above doesn't draw it again. */
export const AnswerList = React.memo(AnswerListBody, () => true);
