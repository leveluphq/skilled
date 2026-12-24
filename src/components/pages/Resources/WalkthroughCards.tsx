import * as React from 'react';
import Link from 'next/link';
import { getLanguageWalkthroughs, walkthroughPath } from 'content/lesson-walkthroughs';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { Section, Grid, Card } from './styles';

const groupTitles: Record<string, string> = {
  problem: 'Practice problems',
  concept: 'Concepts',
  implementation: 'Data structures from scratch',
  javascript: 'JavaScript questions',
};

/** Every solution and lesson that has code in one language, opened on that language. */
const WalkthroughCards: React.FC<{ language: string }> = ({ language }) => {
  const pages = getLanguageWalkthroughs(language);
  if (!pages.length) return null;
  const name = programmingLanguageLabel(language);
  return (
    <Section id="lesson-walkthroughs">
      <h2>Solutions and lessons in {name}</h2>
      <p>
        {pages.length} pages with {name} code, all free to read.
      </p>
      {Object.keys(groupTitles).map((kind) => {
        const group = pages.filter((page) => (page.kind || 'problem') === kind);
        return (
          group.length > 0 && (
            <div key={kind}>
              <h3 id={`walkthroughs-${kind}`} style={{ margin: '32px 0 20px' }}>
                {groupTitles[kind]}
              </h3>
              <Grid>
                {group.map((page) => (
                  <Link href={walkthroughPath(page, language)} passHref key={page.lesson}>
                    <Card>
                      <h4>{page.title}</h4>
                      <p>{page.description}</p>
                    </Card>
                  </Link>
                ))}
              </Grid>
            </div>
          )
        );
      })}
    </Section>
  );
};

export default WalkthroughCards;
