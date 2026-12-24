import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { getLessonWalkthroughs, walkthroughPath } from 'content/lesson-walkthroughs';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';

const Wrapper = styled.section`
  padding: 24px;
  margin: 20px 0;
  border-top: 1px solid ${({ theme }) => theme.color.border};
  h2 {
    font-size: 18px;
    margin-bottom: 12px;
  }
  p {
    font-size: 14px;
    line-height: 1.8;
    margin: 10px 0;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 20px;
    padding: 0;
    list-style: none;
  }
  li {
    font-size: 14px;
    line-height: 1.8;
  }
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

export default function LessonLanguageLinks({ slug }: { slug: string }) {
  const pages = getLessonWalkthroughs(slug);
  if (!pages.length) return null;
  const [page] = pages;
  return (
    <Wrapper aria-label="Written walkthrough">
      <h2>{page.kind ? 'Read the written walkthrough' : 'Read the full solution'}</h2>
      {page.language ? (
        <ul>
          {pages.map((item) => (
            <li key={item.language}>
              <Link href={walkthroughPath(item)}>
                <a>{programmingLanguageLabel(item.language!)} solution</a>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          <Link href={walkthroughPath(page)}>
            <a>{page.title}</a>
          </Link>
        </p>
      )}
    </Wrapper>
  );
}
