import * as React from 'react';
import { complexityQuestions } from 'utils/shared/complexityQuiz';
import QuestionQuiz from './QuestionQuiz';

export default function ComplexityPractice() {
  return (
    <QuestionQuiz
      questions={complexityQuestions}
      storageKey="skilled.complexity-quiz.v1"
      ask="Which Big O fits best?"
      list={{
        title: `All ${complexityQuestions.length} Big O practice problems with answers`,
        intro:
          'Each problem has its code in Python, Java, C++ and JavaScript. Work out your answer before you open one. Where more than one choice is true, the answer is the smallest one.',
      }}
    />
  );
}
