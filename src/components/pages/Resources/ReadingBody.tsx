import * as React from 'react';
import articleComponents from './articleComponents';
import { LanguageChoice, useLanguageChoice } from './LanguageTabs';
import { Article, ReadingLayout, SideContents } from './styles';

// The languages of the worked solutions in code tabs.
const solutionLanguages = ['python', 'java', 'cpp', 'javascript'];

export interface Heading {
  title: string;
  id: string;
}

/** A page's MDX with its contents list. Every code tab on the page shares one language. */
const ReadingBody: React.FC<{ headings: Heading[] }> = ({ headings, children }) => {
  const choice = useLanguageChoice(solutionLanguages);
  return (
    <ReadingLayout>
      <Article>
        <LanguageChoice.Provider value={choice}>
          {React.isValidElement(children)
            ? React.cloneElement(
                children as React.ReactElement<{ components?: typeof articleComponents }>,
                { components: articleComponents },
              )
            : children}
        </LanguageChoice.Provider>
      </Article>
      {headings.length > 0 && (
        <SideContents aria-label="On this page">
          <p>On this page</p>
          <ol>
            {headings.map((heading) => (
              <li key={heading.id}>
                <a href={`#${heading.id}`}>{heading.title}</a>
              </li>
            ))}
          </ol>
        </SideContents>
      )}
    </ReadingLayout>
  );
};

export default ReadingBody;
