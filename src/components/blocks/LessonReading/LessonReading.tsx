import * as React from 'react';
import styled from 'styled-components';
import StyledMarkdown from 'components/blocks/StyledMarkdown';
import articleComponents from 'components/pages/Resources/articleComponents';
import {
  LanguageChoice,
  LanguagePanel,
  LanguageTabs,
  useLessonLanguageChoice,
} from 'components/pages/Resources/LanguageTabs';
import { Article } from 'components/pages/Resources/styles';
import { LessonReading } from 'content/props';
import { CONTAINER_STYLES } from 'style/elements';
import { BaseSection } from 'style/elements/lesson';

const components = { ...articleComponents, LanguageTabs, LanguagePanel };

const Reading = styled(Article).attrs({ as: 'div' })`
  ${CONTAINER_STYLES};
  font-size: 16px;
  h2 {
    font-size: 26px;
    color: ${({ theme }) => theme.color.brand};
  }
`;

const Answer = styled(Reading)`
  margin-top: 28px;
  margin-bottom: 32px;
  font-size: 17px;
  p:last-child {
    margin-bottom: 0;
  }
`;

const CodeSection = styled(BaseSection)`
  background: ${({ theme }) => theme.color.backgroundSecondary};
`;

// The article's own styles cover the code and its note, and only the tabs need a place.
const InArticle = styled.div`
  [role='tablist'] {
    ${CONTAINER_STYLES};
    margin-top: 24px;
  }
`;

/** What the lesson is about in a few sentences, before the video and the article. */
export const LessonAnswer: React.FC<{ reading?: LessonReading }> = ({ reading }) =>
  reading ? (
    <Answer>
      <reading.Answer components={components} />
    </Answer>
  ) : null;

interface Props {
  slug: string;
  Content: React.FC<{ slug: string; code?: React.ReactNode }>;
  reading?: LessonReading;
  /** The article places the full code itself, for example inside a closed solution. */
  isCodeInArticle?: boolean;
}

/** The lesson's article, then its code in every language and what else a reader asks. */
export const LessonArticle: React.FC<Props> = ({ slug, Content, reading, isCodeInArticle }) => {
  const choice = useLessonLanguageChoice(reading?.languages || []);
  if (!reading)
    return (
      <StyledMarkdown>
        <Content slug={slug} />
      </StyledMarkdown>
    );
  const code = <reading.Code components={components} />;
  const isInArticle = isCodeInArticle || reading.kind === 'implementation';
  return (
    <LanguageChoice.Provider value={choice}>
      <StyledMarkdown>
        <Content slug={slug} code={isInArticle ? <InArticle>{code}</InArticle> : undefined} />
      </StyledMarkdown>
      {!isInArticle && (
        <CodeSection>
          <Reading>{code}</Reading>
        </CodeSection>
      )}
      <BaseSection>
        <Reading>
          <reading.Chapter components={components} />
        </Reading>
      </BaseSection>
    </LanguageChoice.Provider>
  );
};
