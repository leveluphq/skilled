import catalog from './catalog.json';
import { CodingLanguage } from 'utils/constants/lesson';
import course from 'content/resources/course.json';
import { walkthroughPath } from 'utils/shared/walkthroughPath';

/** One page holding the code for every language, or a page written for one `language`. */
export interface LessonWalkthrough {
  lesson: string;
  language?: string;
  languages?: string[];
  title: string;
  description: string;
  kind?: 'concept' | 'implementation' | 'javascript';
}

export { walkthroughPath };
// The content generator validates every kind and required language before publication.
export const lessonWalkthroughs = catalog as LessonWalkthrough[];

export const walkthroughLanguages = (page: LessonWalkthrough) =>
  page.language ? [page.language] : page.languages || [];
export const codingLanguage = (language: string) => language.toUpperCase() as CodingLanguage;

export const getLessonWalkthroughs = (slug: string) =>
  lessonWalkthroughs.filter((page) => page.lesson === slug);
export const getLanguageWalkthroughs = (language: string) =>
  lessonWalkthroughs.filter((page) => walkthroughLanguages(page).includes(language));

/** The page with this language's code, or the shared page when no language is chosen. */
export const getLessonWalkthrough = (lesson: string, language?: string) =>
  getLessonWalkthroughs(lesson).find((page) =>
    language ? walkthroughLanguages(page).includes(language) : !page.language,
  );

/** Reading navigation follows the published course order within one topic. */
export const getWalkthroughNeighbors = (page: LessonWalkthrough, language?: string) => {
  const lesson = course.lessons.find((item) => item.slug === page.lesson);
  const shown = language || walkthroughLanguages(page)[0];
  if (!lesson || !getLessonWalkthrough(page.lesson, shown)) return {};
  const sequence = course.lessons
    .filter((item) => item.category === lesson.category)
    .sort((a, b) => a.position - b.position)
    .flatMap((item) => {
      const reading = getLessonWalkthrough(item.slug, shown);
      return reading ? [reading] : [];
    });
  const index = sequence.findIndex((item) => item.lesson === page.lesson);
  return { previous: sequence[index - 1], next: sequence[index + 1] };
};
