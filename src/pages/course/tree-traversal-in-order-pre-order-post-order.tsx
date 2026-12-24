// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY
// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY
// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY


import * as React from 'react';
import { GetStaticProps, InferGetStaticPropsType, NextPage } from 'next';
import getLessonBySlug from 'services/server/graphql/queries/getLessonBySlug';
import LessonPageContainer from 'components/pages/LessonPage';
import withApollo from 'utils/client/withApollo';
import { ContentProps } from 'content/props';
import Lesson from 'content/lessons/tree-traversal-in-order-pre-order-post-order';
import Answer from 'content/lesson-walkthroughs/tree-traversal-in-order-pre-order-post-order/answer.mdx';
import Code from 'content/lesson-walkthroughs/tree-traversal-in-order-pre-order-post-order/code.mdx';
import Chapter from 'content/lesson-walkthroughs/tree-traversal-in-order-pre-order-post-order/chapter.mdx';

const SLUG = 'tree-traversal-in-order-pre-order-post-order'
const reading = { kind: 'concept', languages: ["python","java","cpp","javascript","typescript","csharp","go","kotlin","swift","rust"], Answer, Code, Chapter };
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

