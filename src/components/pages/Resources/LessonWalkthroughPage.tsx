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
  getLessonWalkthroughs,
  walkthroughLanguages,
  walkthroughPath,
} from 'content/lesson-walkthroughs';
import { LanguageName, codingLanguageList } from 'utils/constants/lesson';
import { rememberLanguage } from 'utils/client/programmingLanguagePreference';
import { learningEvent } from 'utils/client/learningEvents';
import { runnableLanguages } from 'utils/shared/runner/settings';
import { programmingLanguageLabel, programmingLanguageSubject } from 'utils/shared/programmingLanguages';
import { absoluteUrl, site } from 'utils/shared/site';
import { headingId } from 'utils/shared/headings';
import { leetcodeName } from 'utils/shared/lessonNames';
import { LanguageChoice, LanguagePanel, LanguageTabs, useLanguageChoice } from './LanguageTabs';
import Layout from './Layout';
import ReadingTrail from './ReadingTrail';
import VideoLink from './VideoLink';
import {
  Article,
  Breadcrumbs,
  Contents,
  Eyebrow,
  Hero,
  Metadata,
  ReadingLayout,
  Section,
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
const Languages = styled.nav`
  margin: 0 0 32px;
  p {
    font-size: 14px;
    margin-bottom: 12px;
  }
  ul {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 10px;
    padding: 0;
    list-style: none;
  }
  a {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    border: 1px solid ${({ theme }) => theme.color.border};
    padding: 9px 16px;
    border-radius: 5px;
    font-size: 14px;
    text-decoration: none;
  }
  @media (max-width: 600px) {
    ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  a[aria-current='page'] {
    border-color: ${({ theme }) => theme.color.brand};
    font-weight: 700;
  }
  a:hover {
    text-decoration: none;
    border-color: ${({ theme }) => theme.color.brand};
  }
`;

// Below this width the list would sit above the answer.
const SideContents = styled(Contents)`
  @media (max-width: 950px) {
    display: none;
  }
`;

// The question and its answer should be on the first screen, on a phone too.
const Opening = styled(Hero)`
  margin-bottom: 28px;
  h1 {
    margin-bottom: 14px;
  }
  @media (max-width: 600px) {
    margin-bottom: 20px;
    h1 {
      font-size: 27px;
    }
  }
`;

const headingText = (node: React.ReactNode): string =>
  React.Children.toArray(node)
    .map((child) =>
      React.isValidElement(child) ? headingText(child.props.children) : String(child),
    )
    .join('');
const components = {
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 id={headingId(headingText(children))}>{children}</h2>
  ),
  LanguageTabs,
  LanguagePanel,
};

interface Props {
  walkthrough: LessonWalkthrough;
  headings: { title: string; id: string }[];
  minutes: number;
}

const LessonWalkthroughPage: React.FC<Props> = ({ walkthrough, headings, minutes, children }) => {
  const lesson = lessons.find((item) => item.slug === walkthrough.lesson)!;
  const languages = walkthroughLanguages(walkthrough);
  const choice = useLanguageChoice(languages);
  const language = codingLanguage(choice.selected);
  const label = LanguageName[language];
  // A page written for one language is about that language; the others hold them all.
  const only = walkthrough.language ? label : null;
  const crumb = only ? `${only} walkthrough` : 'Walkthrough';
  const path = walkthroughPath(walkthrough);
  const url = absoluteUrl(path);
  const exercise = `/course/${lesson.slug}`;
  const isExercise = !walkthrough.kind;
  const canRun = isExercise && runnableLanguages([language]).length > 0;
  const hasVideo = videos.some((video) => video.slug === lesson.slug);
  const practice = (
    <Link href={exercise}>
      <a
        onClick={() => {
          if (isExercise) learningEvent('practice_open', path, exercise);
          if (canRun) rememberLanguage(language);
        }}
      >
        {!isExercise
          ? 'Open the course lesson'
          : canRun
          ? `Practice in ${label}`
          : 'Open the exercise'}
      </a>
    </Link>
  );
  const nextSteps = (
    <>
      <Actions>
        {practice}
        {only && (
          <Link href={`/interview-prep/${walkthrough.language}`}>
            <a>{only} preparation guide</a>
          </Link>
        )}
      </Actions>
      {isExercise && !canRun && (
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
            learningResourceType:
              walkthrough.kind === 'concept'
                ? 'Concept lesson'
                : walkthrough.kind === 'implementation'
                ? 'Implementation tutorial'
                : 'Worked example',
            isAccessibleForFree: true,
            about: only
              ? programmingLanguageSubject(walkthrough.language)
              : languages.map((item) => programmingLanguageSubject(item)),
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
              { '@type': 'ListItem', position: 3, name: crumb, item: url },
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
          <li aria-current="page">{crumb}</li>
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
        {only && nextSteps}
      </Opening>
      {only && (
        <Languages aria-label="Walkthrough programming language">
          <p>Read this solution in another language:</p>
          <ul>
            {getLessonWalkthroughs(lesson.slug).map((page) => (
              <li key={page.language}>
                <Link href={walkthroughPath(page)}>
                  <a aria-current={page.language === walkthrough.language ? 'page' : undefined}>
                    {programmingLanguageLabel(page.language!)}
                  </a>
                </Link>
              </li>
            ))}
          </ul>
        </Languages>
      )}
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
        <h2>{isExercise ? 'Now solve it yourself' : 'Take the lesson'}</h2>
        <p>
          {isExercise
            ? 'Write your own version in the course editor and run it against the tests.'
            : 'The course lesson explains this topic from the start and keeps your place in the course.'}
        </p>
        <Actions>{practice}</Actions>
      </Section>
      <ReadingTrail page={walkthrough} language={choice.selected} />
    </Layout>
  );
};
export default LessonWalkthroughPage;
