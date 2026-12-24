import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { getLessonWalkthrough, walkthroughPath } from 'content/lesson-walkthroughs';
import { Card, Section } from './styles';

const Links = styled.nav`
  max-width: 780px;
`;

/** From a video to its written page: the solution of a problem, or the lesson of a concept. */
export default function LessonReadingLinks({ slug }: { slug: string }) {
  const page = getLessonWalkthrough(slug);
  if (!page) return null;
  return (
    <Section className="screen-related">
      <h2>Read it with code</h2>
      <Links aria-label="Written walkthrough">
        <Link href={walkthroughPath(page)} passHref>
          <Card>
            <h3>{page.title}</h3>
            <p>{page.description}</p>
          </Card>
        </Link>
      </Links>
    </Section>
  );
}
