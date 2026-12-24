import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { getLessonWalkthroughs, walkthroughPath } from 'content/lesson-walkthroughs';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { Card, Section } from './styles';

const Links = styled.nav`
  max-width: 780px;
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
    gap: 10px;
    padding: 0;
    list-style: none;
  }
  li a {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 12px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
    font-size: 15px;
    line-height: 1.5;
    text-decoration: none;
  }
  li a:hover {
    border-color: ${({ theme }) => theme.color.brand};
  }
`;

export default function LessonReadingLinks({ slug }: { slug: string }) {
  const pages = getLessonWalkthroughs(slug);
  if (!pages.length) return null;
  const [page] = pages;
  return (
    <Section className="screen-related">
      <h2>Read it with code</h2>
      <Links aria-label="Written walkthrough">
        {page.language ? (
          <ul>
            {pages.map((item) => (
              <li key={item.language}>
                <Link href={walkthroughPath(item)}>
                  <a>{programmingLanguageLabel(item.language!)}</a>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Link href={walkthroughPath(page)} passHref>
            <Card>
              <h3>{page.title}</h3>
              <p>{page.description}</p>
            </Card>
          </Link>
        )}
      </Links>
    </Section>
  );
}
