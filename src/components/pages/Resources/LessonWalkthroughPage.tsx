import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import Head from 'components/blocks/Head';
import StructuredData from 'components/blocks/StructuredData/StructuredData';
import { lessons } from 'content/resources';
import videos from 'content/videos/catalog.json';
import {
  LessonWalkthrough,
  codingLanguage,
  walkthroughPath,
} from 'content/lesson-walkthroughs';
import { LanguageName, codingLanguageList } from 'utils/constants/lesson';
import { rememberLanguage } from 'utils/client/programmingLanguagePreference';
import { learningEvent } from 'utils/client/learningEvents';
import { runnableLanguages } from 'utils/shared/runner/settings';
import { programmingLanguageSubject } from 'utils/shared/programmingLanguages';
import { absoluteUrl, site } from 'utils/shared/site';
import { leetcodeName } from 'utils/shared/lessonNames';
import { LanguageChoice, LanguagePanel, LanguageTabs, useLanguageChoice } from './LanguageTabs';
import articleComponents from './articleComponents';
import Layout from './Layout';
import ReadingTrail from './ReadingTrail';
import VideoLink from './VideoLink';
import {
  Article,
  Breadcrumbs,
  Eyebrow,
  Metadata,
  Opening,
  ReadingLayout,
  Section,
  SideContents,
} from './styles';

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin: 20px 0;
  a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 12px 18px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
    text-decoration: none;
    text-align: center;
    line-height: 1.5;
    font-size: 15px;
  }
  a:hover {
    border-color: ${({ theme }) => theme.color.brand};
    text-decoration: none;
  }
  a:first-child {
    background: ${({ theme }) => theme.color.brand};
    color: #17191b;
    border-color: ${({ theme }) => theme.color.brand};
  }
  @media (max-width: 480px) {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
`;
const components = { ...articleComponents, LanguageTabs, LanguagePanel };

interface Props {
  walkthrough: LessonWalkthrough;
  headings: { title: string; id: string }[];
  minutes: number;
}

const LessonWalkthroughPage: React.FC<Props> = ({ walkthrough, headings, minutes, children }) => {
  const lesson = lessons.find((item) => item.slug === walkthrough.lesson)!;
  const { languages } = walkthrough;
  const choice = useLanguageChoice(languages);
  const language = codingLanguage(choice.selected);
  const label = LanguageName[language];
  const path = walkthroughPath(walkthrough);
  const url = absoluteUrl(path);
  const exercise = `/course/${lesson.slug}`;
  const canRun = runnableLanguages([language]).length > 0;
  const hasVideo = videos.some((video) => video.slug === lesson.slug);
  const practice = (
    <Link href={exercise}>
      <a
        onClick={() => {
          learningEvent('practice_open', path, exercise);
          if (canRun) rememberLanguage(language);
        }}
      >
        {canRun ? `Practice in ${label}` : 'Open the exercise'}
      </a>
    </Link>
  );
  const nextSteps = (
    <>
      <Actions>{practice}</Actions>
      {!canRun && (
        <p style={{ fontSize: 15 }}>
          The online editor runs{' '}
          {runnableLanguages(codingLanguageList)
            .map((item) => LanguageName[item])
            .join(', ')}
          , so read the {label} code here.
        </p>
      )}
      <VideoLink slug={lesson.slug} />
    </>
  );
  const alsoKnownAs = leetcodeName(lesson.slug);
  return (
    <Layout>
      <Head
        title={walkthrough.title}
        description={walkthrough.description}
        canonicalPath={path}
        type="article"
        {...(hasVideo && {
          ogImage: absoluteUrl(`/images/videos/${lesson.slug}.jpg`),
          ogImageWidth: 480,
          ogImageHeight: 360,
        })}
      />
      <StructuredData
        data={[
          {
            '@context': 'https://schema.org',
            '@type': ['TechArticle', 'LearningResource'],
            '@id': url,
            url,
            name: walkthrough.title,
            headline: walkthrough.title,
            description: walkthrough.description,
            inLanguage: 'en',
            learningResourceType: 'Worked example',
            isAccessibleForFree: true,
            about: languages.map((item) => programmingLanguageSubject(item)),
            isPartOf: { '@id': `${absoluteUrl(exercise)}#lesson` },
            author: { '@type': 'Organization', name: site.name, url: absoluteUrl('/') },
            publisher: { '@id': `${site.origin}/#publisher` },
            image: hasVideo ? absoluteUrl(`/images/videos/${lesson.slug}.jpg`) : site.image,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Course', item: absoluteUrl('/course') },
              { '@type': 'ListItem', position: 2, name: lesson.title, item: absoluteUrl(exercise) },
              { '@type': 'ListItem', position: 3, name: 'Solution', item: url },
            ],
          },
        ]}
      />
      <Breadcrumbs aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/course">
              <a>Course</a>
            </Link>
          </li>
          <li>
            <Link href={exercise}>
              <a>{lesson.title}</a>
            </Link>
          </li>
          <li aria-current="page">Solution</li>
        </ol>
      </Breadcrumbs>
      <Opening>
        {alsoKnownAs && <Eyebrow>{alsoKnownAs}</Eyebrow>}
        <h1>{walkthrough.title}</h1>
        <Metadata>
          {minutes} min read · Part of{' '}
          <Link href="/about">
            <a>Trey Huffine’s coding interview course</a>
          </Link>
        </Metadata>
      </Opening>
      <ReadingLayout>
        <Article>
          <LanguageChoice.Provider value={choice}>
            {React.isValidElement(children)
              ? React.cloneElement(
                  children as React.ReactElement<{ components?: Record<string, React.ElementType> }>,
                  { components: { ...components, NextSteps: () => nextSteps } },
                )
              : children}
          </LanguageChoice.Provider>
        </Article>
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
      </ReadingLayout>
      <Section>
        <h2>Now solve it yourself</h2>
        <p>Write your own version in the course editor and run it against the tests.</p>
        <Actions>{practice}</Actions>
      </Section>
      <ReadingTrail page={walkthrough} language={choice.selected} />
    </Layout>
  );
};
export default LessonWalkthroughPage;
