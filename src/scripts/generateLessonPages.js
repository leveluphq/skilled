const fs = require('fs');
const path = require('path');

const GENERATED_FILE_LOCATION = '../pages/course';
const LESSON_LOCATION = '../content/lessons';
const IGNORE_FILES = ['.DS_Store'];

const FILE_NOTE =
  '// !!! NOTE: This is a generated file (npm run contentgen:lesson:pages). DO NOT ALTER MANUALLY';
const FILE_IMPORTS = `
import * as React from 'react';
import { GetStaticProps, InferGetStaticPropsType, NextPage } from 'next';
import getLessonBySlug from 'services/server/graphql/queries/getLessonBySlug';
import LessonPageContainer from 'components/pages/LessonPage';
import withApollo from 'utils/client/withApollo';`;

const FOOTER = `export type StaticProps = InferGetStaticPropsType<typeof getStaticProps>;

const LessonPage: NextPage<StaticProps> = (props) => (
  <LessonPageContainer {...props} Component={Component} />
);

export default withApollo(LessonPage, { ssr: false });
`;

// The answer, code and chapter that contentgen:walkthroughs composes for a concept lesson.
const readingImports = (slug) => `
import Answer from 'content/lesson-walkthroughs/${slug}/answer.mdx';
import Code from 'content/lesson-walkthroughs/${slug}/code.mdx';
import Chapter from 'content/lesson-walkthroughs/${slug}/chapter.mdx';`;

const generateFileContent = (slug, reading) => {
  return `${FILE_NOTE}
${FILE_NOTE}
${FILE_NOTE}

${FILE_IMPORTS}${reading ? "\nimport { ContentProps } from 'content/props';" : ''}
import ${reading ? 'Lesson' : 'Component'} from 'content/lessons/${slug}';${
    reading ? readingImports(slug) : ''
  }

const SLUG = '${slug}'${
    reading
      ? `
const reading = { kind: '${reading.kind}', languages: ${JSON.stringify(
          reading.languages,
        )}, Answer, Code, Chapter };
const Component: React.FC<ContentProps> = (props) => <Lesson {...props} reading={reading} />;`
      : ''
  }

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

${FOOTER}
`;
};

const ignoreFileFilter = (file) => {
  return !IGNORE_FILES.includes(file);
};

const generateStaticLessonPage = () => {
  console.log('+++++ GENERATING LESSON SLUGS +++++');
  const catalogFile = path.join(__dirname, '../content/lesson-walkthroughs/catalog.json');
  const readings = JSON.parse(fs.readFileSync(catalogFile, 'utf8')).filter((page) => page.kind);
  const slugFolder = path.join(__dirname, LESSON_LOCATION);
  const lessons = fs.readdirSync(slugFolder).filter(ignoreFileFilter);

  fs.mkdirSync(path.join(__dirname, GENERATED_FILE_LOCATION), { recursive: true });

  lessons.forEach((slug) => {
    const outputFile = path.join(__dirname, GENERATED_FILE_LOCATION, `${slug}.tsx`);
    const file = generateFileContent(
      slug,
      readings.find((page) => page.lesson === slug),
    );
    fs.writeFileSync(outputFile, file);
  });

  console.log('----- LESSON SLUGS WRITTEN -----');
};

if (require.main === module) generateStaticLessonPage();
module.exports = { generate: generateStaticLessonPage };
