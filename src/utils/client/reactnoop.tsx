import * as React from 'react';
import { CodeSnippetGenerator } from 'utils/constants/lesson';

const LOG_IN_TEXT = '// Log in for free to see this code in the editor';

export const emptyComponent: React.FC = () => null;

export const upgradeCodeFunction: CodeSnippetGenerator = _codingLanguage => <>{LOG_IN_TEXT}</>;
