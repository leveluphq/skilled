// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY
// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY
// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY


import * as React from 'react';
import { GetStaticProps, InferGetStaticPropsType, NextPage } from 'next';
import getLessonBySlug from 'services/server/graphql/queries/getLessonBySlug';
import LessonPageContainer from 'components/pages/LessonPage';
import withApollo from 'utils/client/withApollo';
import { ContentProps } from 'content/props';
import Lesson from 'content/lessons/why-does-javascript-get-its-own-topic';
import Answer from 'content/lesson-walkthroughs/why-does-javascript-get-its-own-topic/answer.mdx';
import Code from 'content/lesson-walkthroughs/why-does-javascript-get-its-own-topic/code.mdx';
import Chapter from 'content/lesson-walkthroughs/why-does-javascript-get-its-own-topic/chapter.mdx';

const SLUG = 'why-does-javascript-get-its-own-topic'
const reading = { kind: 'javascript', languages: ["javascript","typescript"], Answer, Code, Chapter };
const Component: React.FC<ContentProps> = (props) => <Lesson {...props} reading={reading} />;

export const getStaticProps: GetStaticProps = async function () {
  const lesson = await getLessonBySlug(SLUG);

  if (!lesson || lesson.status !== 'ACTIVE') {
    return { notFound: true };
  }

  return {
    props: {
      slug: SLUG,
      lesson,
    },
  };
};

export type StaticProps = InferGetStaticPropsType<typeof getStaticProps>;

const LessonPage: NextPage<StaticProps> = (props) => (
  <LessonPageContainer {...props} Component={Component} />
);

export default withApollo(LessonPage, { ssr: false });

