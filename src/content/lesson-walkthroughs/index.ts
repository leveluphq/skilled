import catalog from './catalog.json';
import { CodingLanguage } from 'utils/constants/lesson';
import course from 'content/resources/course.json';
import { walkthroughPath } from 'utils/shared/walkthroughPath';

/** A solution page, or a concept lesson (`kind`), with its code in every language. */
export interface LessonWalkthrough {
  lesson: string;
  languages: string[];
  title: string;
  description: string;
  kind?: 'concept' | 'implementation' | 'javascript';
}

export { walkthroughPath };
// The content generator validates every kind and required language before publication.
export const lessonWalkthroughs = catalog as LessonWalkthrough[];

export const codingLanguage = (language: string) => language.toUpperCase() as CodingLanguage;

export const getLessonWalkthrough = (lesson: string) =>
  lessonWalkthroughs.find((page) => page.lesson === lesson);
export const getLanguageWalkthroughs = (language: string) =>
  lessonWalkthroughs.filter((page) => page.languages.includes(language));

/** Reading navigation follows the published course order within one topic. */
export const getWalkthroughNeighbors = (page: LessonWalkthrough, language?: string) => {
  const lesson = course.lessons.find((item) => item.slug === page.lesson);
  const shown = language || page.languages[0];
  if (!lesson) return {};
  const sequence = course.lessons
    .filter((item) => item.category === lesson.category)
    .sort((a, b) => a.position - b.position)
    .flatMap((item) => {
      const reading = getLessonWalkthrough(item.slug);
      return reading?.languages.includes(shown) ? [reading] : [];
    });
  const index = sequence.findIndex((item) => item.lesson === page.lesson);
  return { previous: sequence[index - 1], next: sequence[index + 1] };
};
