import * as React from 'react';
import Link from 'next/link';
import Head from 'components/blocks/Head';
import StructuredData from 'components/blocks/StructuredData/StructuredData';
import { programmingLanguageSubjects } from 'utils/shared/programmingLanguages';
import { absoluteUrl } from 'utils/shared/site';
import { getResource, Resource, resources, sectionNames, resourcePath } from 'content/resources';
import sections from 'content/resources/sections.json';
import Layout from './Layout';
import ReadingBody, { Heading } from './ReadingBody';
import { Hero, Eyebrow, Section, Grid, Card, Breadcrumbs } from './styles';

interface SectionPage {
  title: string;
  description: string;
  /** Named sets of cards. Without them, the section is one list. */
  groups?: { title: string; pages: string[] }[];
}
const pages: Record<string, SectionPage> = sections;

const everything: SectionPage = {
  title: 'Free Coding Interview Guides, Practice and Tools',
  description:
    'Visualizers, worked guides, LeetCode patterns, cheat sheets and study plans for coding interviews. Everything is free to read without an account.',
};

interface Props {
  section?: string;
  headings?: Heading[];
}

const Cards = ({ items }: { items: Resource[] }) => (
  <Grid>
    {items.map((resource) => (
      <Link href={resourcePath(resource)} passHref key={resource.slug}>
        <Card>
          <h3>{resource.title}</h3>
          <p>{resource.description}</p>
        </Card>
      </Link>
    ))}
  </Grid>
);

const ResourceIndex: React.FC<Props> = ({ section, headings = [], children }) => {
  const { title, description, groups } = section ? pages[section] : everything;
  const path = section ? `/${section}` : '/learn';
  const inSection = (name: string) => resources.filter((resource) => resource.section === name);
  const article = children && <ReadingBody headings={headings}>{children}</ReadingBody>;
  return (
    <Layout>
      <Head title={title} description={description} canonicalPath={path} />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title,
          description,
          url: absoluteUrl(path),
          inLanguage: 'en',
          ...(section === 'interview-prep' ? { about: programmingLanguageSubjects } : {}),
          hasPart: resources
            .filter((r) => !section || r.section === section)
            .map((r) => ({ '@type': 'WebPage', name: r.title, url: absoluteUrl(resourcePath(r)) })),
        }}
      />
      <Breadcrumbs aria-label="Breadcrumb">
        <ol>
          <li>
            <Link href="/learn">
              <a>Resources</a>
            </Link>
          </li>
          {section && <li aria-current="page">{sectionNames[section]}</li>}
        </ol>
      </Breadcrumbs>
      <Hero>
        <Eyebrow>Learn and practice</Eyebrow>
        <h1>{title}</h1>
        {/* An article opens with its answer, so it doesn't need the description too. */}
        {(!children || groups) && <p>{description}</p>}
      </Hero>
      {!section && (
        <p style={{ lineHeight: 1.9, maxWidth: 780 }}>
          Start with a topic you are studying, or choose a study plan if you want a sequence. The{' '}
          <Link href="/course">
            <a style={{ textDecoration: 'underline' }}>full course</a>
          </Link>{' '}
          brings the lessons together with coding exercises. These resources are free to read
          without an account. The{' '}
          <Link href="/watch">
            <a style={{ textDecoration: 'underline' }}>video library</a>
          </Link>{' '}
          has every recorded lesson, with chapters and a link to the written solution.
        </p>
      )}
      {!groups && article}
      {section && !groups && (
        <Section>
          {article && <h2>{`All ${sectionNames[section].toLowerCase()}`}</h2>}
          <Cards items={inSection(section)} />
        </Section>
      )}
      {section &&
        groups?.map((group) => (
          <Section key={group.title}>
            <h2>{group.title}</h2>
            <Cards items={group.pages.map((slug) => getResource(`${section}/${slug}`)!)} />
          </Section>
        ))}
      {groups && article}
      {!section &&
        Object.keys(sectionNames).map((name) => (
          <Section key={name}>
            <h2>
              <Link href={`/${name}`}>
                <a>{sectionNames[name]}</a>
              </Link>
            </h2>
            <Cards items={inSection(name)} />
          </Section>
        ))}
    </Layout>
  );
};
export default ResourceIndex;
