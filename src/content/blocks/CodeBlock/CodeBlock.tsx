import * as React from 'react';
import { CodeSnippetGenerator } from 'utils/constants/lesson';
import { Container } from 'style/elements';
import useCodingLanguage from 'components/hooks/useCodingLanguage';
import { CodeWrapper } from './styles';

interface Props {
  code: CodeSnippetGenerator;
}

/**
 * Code in the language chosen for the page. The page we send holds the JavaScript
 * version, so search engines and people without scripts can read it too.
 */
const CodeBlock: React.FC<Props> = ({ code }) => {
  const { language } = useCodingLanguage();
  return (
    <Container>
      <CodeWrapper>{code(language)}</CodeWrapper>
    </Container>
  );
};

export default CodeBlock;
