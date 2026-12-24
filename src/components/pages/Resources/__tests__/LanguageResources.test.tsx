import * as React from 'react';
import { render, screen } from '@testing-library/react';
import ThemeProvider from 'components/context/ThemeProvider';
import CodingLanguageContext from 'components/context/CodingLanguage/CodingLanguageContext';
import { CodingLanguage, codingLanguageList } from 'utils/constants/lesson';
import { getLanguageGuide, getLanguageResources, languageGuides } from 'content/resources';
import RelatedResources from 'components/blocks/RelatedResources/RelatedResources';
import ResourceIndex from '../ResourceIndex';

jest.mock('components/blocks/Head', () => () => null);

it('links every language guide from the language index', () => {
  const { container } = render(
    <ThemeProvider>
      <ResourceIndex section="interview-prep" />
    </ThemeProvider>,
  );
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(languageGuides).toHaveLength(10);
  const collection = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  );
  expect(collection.about).toHaveLength(10);
  expect(collection.hasPart).toHaveLength(10);
  for (const guide of languageGuides) {
    expect(
      screen.getByRole('heading', { name: guide.title, level: 3 }).closest('a'),
    ).toHaveAttribute('href', `/interview-prep/${guide.slug}`);
    expect(getLanguageResources(guide.slug)[0]).toBe(guide);
    expect(guide.language).toBe(guide.slug);
  }
});

it('keeps JavaScript runtime material useful for TypeScript without duplicate topic links', () => {
  render(
    <ThemeProvider>
      <CodingLanguageContext.Provider
        value={{ language: CodingLanguage.Typescript, setLanguage: () => {} }}
      >
        <RelatedResources slug="debounce" />
      </CodingLanguageContext.Provider>
    </ThemeProvider>,
  );
  expect(screen.getByRole('link', { name: getLanguageGuide('typescript')!.title })).toHaveAttribute(
    'href',
    '/interview-prep/typescript',
  );
  const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
  expect(links.filter((href) => href === '/topics/javascript')).toHaveLength(1);
  expect(links).toContain('/guides/debounce-vs-throttle');
});

const courseResources = (language: CodingLanguage) => (
  <ThemeProvider>
    <CodingLanguageContext.Provider value={{ language, setLanguage: () => {} }}>
      <RelatedResources slug="target-two-sum" />
    </CodingLanguageContext.Provider>
  </ThemeProvider>
);

it('updates course preparation links when the selected programming language changes', () => {
  const { rerender } = render(courseResources(CodingLanguage.Python));
  for (const language of codingLanguageList) {
    const guide = getLanguageGuide(language.toLowerCase());
    expect(guide).toBeDefined();
    rerender(courseResources(language));
    expect(screen.getByRole('link', { name: guide!.title })).toHaveAttribute(
      'href',
      `/interview-prep/${guide!.slug}`,
    );
    expect(
      screen
        .getByRole('navigation', { name: 'Related guides and tools' })
        .querySelectorAll('a[href^="/interview-prep/"]'),
    ).toHaveLength(1);
  }
});

it('uses the language index when the chosen language has no published guide', () => {
  render(courseResources('UNSUPPORTED' as CodingLanguage));
  expect(
    screen.getByRole('link', { name: 'Preparation guides by programming language' }),
  ).toHaveAttribute('href', '/interview-prep');
  expect(getLanguageGuide('unsupported')).toBeUndefined();
});
