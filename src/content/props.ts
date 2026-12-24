import * as React from 'react';
import { GetLessonBySlugQuery, GetLessonBySlugWithViewerQuery } from 'types/generated/client';

type ArticlePart = React.ComponentType<{ components?: Record<string, React.ElementType> }>;

/** What a concept lesson shows around its article (see composeWalkthroughs.js). */
export interface LessonReading {
  /** concept, implementation or javascript */
  kind: string;
  languages: string[];
  Answer: ArticlePart;
  Code: ArticlePart;
  Chapter: ArticlePart;
}

export interface ContentProps {
  slug: string;
  hasLessonAccess: boolean;
  lesson: GetLessonBySlugQuery['lessons'][0];
  status?: GetLessonBySlugWithViewerQuery['users_lessons_status'][0];
  draft?: GetLessonBySlugWithViewerQuery['code_drafts'][0];
  toggleCodeEditor: () => void;
  isCodeEditorOpen: boolean;
  isFetchingUserLessonDetails: boolean;
  reading?: LessonReading;
}

export interface ExplanationProps {
  isComplete: boolean;
  explanationStepsViewed: number;
  isActiveSection: boolean;
  scrollRef?: any;
}

export interface ValidationProps {
  isComplete: boolean;
  validationStepsViewed: number;
  isActiveSection: boolean;
  scrollRef?: any;
}
