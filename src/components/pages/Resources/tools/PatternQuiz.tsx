import * as React from 'react';
import { patternQuestions } from 'utils/shared/patternQuiz';
import QuestionQuiz from './QuestionQuiz';

export default function PatternQuiz() {
  return (
    <QuestionQuiz
      questions={patternQuestions}
      storageKey="skilled.pattern-quiz.v1"
      ask="Which pattern solves it?"
      hidesTitle
      list={{
        title: `All ${patternQuestions.length} LeetCode pattern questions with answers`,
        intro:
          'Each one says which pattern to use, which words in the problem point to it, and why three other patterns are a worse fit.',
      }}
    />
  );
}
