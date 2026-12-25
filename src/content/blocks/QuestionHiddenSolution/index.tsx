import * as React from 'react';
import { Details, Summary } from './styles';

interface Props {
  introduction: React.ReactNode;
  solution: React.ReactNode;
  isDefaultOpen?: boolean;
}

/**
 * An exercise with its solution behind a button. The solution is always in the
 * page, so search engines read it, and anyone can open it without logging in.
 * Google allows hidden text only when a visitor can reveal the same words.
 */
const QuestionHiddenSolution: React.FC<Props> = ({ introduction, solution, isDefaultOpen }) => (
  <>
    {introduction}
    {isDefaultOpen ? (
      solution
    ) : (
      <Details>
        <Summary>
          <span>Show solution</span>
          <span>Hide solution</span>
        </Summary>
        {solution}
      </Details>
    )}
  </>
);

export default QuestionHiddenSolution;
