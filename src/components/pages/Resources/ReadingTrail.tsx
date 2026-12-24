import * as React from 'react';
import Link from 'next/link';
import {
  LessonWalkthrough,
  getWalkthroughNeighbors,
  walkthroughPath,
} from 'content/lesson-walkthroughs';
import { Section, Grid, Card } from './styles';

export default function ReadingTrail({
  page,
  language,
}: {
  page: LessonWalkthrough;
  language: string;
}) {
  const { previous, next } = getWalkthroughNeighbors(page, language);
  if (!previous && !next) return null;
  return (
    <Section className="screen-related">
      <h2>Keep reading</h2>
      <nav aria-label="Reading sequence">
        <Grid>
          {[
            { page: previous, direction: 'Previous' },
            { page: next, direction: 'Next' },
          ].map(({ page: neighbor, direction }) =>
            neighbor ? (
              <Link href={walkthroughPath(neighbor, language)} passHref key={direction}>
                <Card rel={direction === 'Previous' ? 'prev' : 'next'}>
                  <small>{direction} in this topic</small>
                  <h3>{neighbor.title}</h3>
                  <p>{neighbor.description}</p>
                </Card>
              </Link>
            ) : null,
          )}
        </Grid>
      </nav>
    </Section>
  );
}
