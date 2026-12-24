import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { getLessonWalkthrough, walkthroughPath } from 'content/lesson-walkthroughs';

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
  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

/** From a problem to the page that explains its solution. */
export default function LessonSolutionLink({ slug }: { slug: string }) {
  const page = getLessonWalkthrough(slug);
  if (!page || page.kind) return null;
  return (
    <Wrapper aria-label="Written walkthrough">
      <h2>Read the full solution</h2>
      <p>
        <Link href={walkthroughPath(page)}>
          <a>{page.title}</a>
        </Link>
      </p>
    </Wrapper>
  );
}
