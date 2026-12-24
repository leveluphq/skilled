import * as React from 'react';
import styled from 'styled-components';
import { codingLanguage } from 'content/lesson-walkthroughs';
import {
  LANGUAGE_CHOICE_KEY,
  LANGUAGE_KEY,
  readLanguage,
  rememberLanguage,
} from 'utils/client/programmingLanguagePreference';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';
import { highlight } from './Snippet';

export const codeLanguages = ['python', 'java', 'cpp', 'javascript'];

const Chosen = React.createContext({
  language: codeLanguages[0],
  choose: (_language: string) => {},
});
export const useCodeLanguage = () => React.useContext(Chosen).language;

/** One language for all the code in a tool. It starts with the one the reader uses in our lessons. */
export const CodeLanguageProvider: React.FC = ({ children }) => {
  const [language, setLanguage] = React.useState(codeLanguages[0]);
  React.useEffect(() => {
    const saved = (
      readLanguage('sessionStorage', LANGUAGE_CHOICE_KEY) ||
      readLanguage('localStorage', LANGUAGE_KEY)
    )?.toLowerCase();
    if (saved && codeLanguages.includes(saved)) setLanguage(saved);
  }, []);
  const choose = React.useCallback((next: string) => {
    setLanguage(next);
    rememberLanguage(codingLanguage(next));
  }, []);
  const value = React.useMemo(() => ({ language, choose }), [language, choose]);
  return <Chosen.Provider value={value}>{children}</Chosen.Provider>;
};

const Languages = styled.div`
  display: flex;
  gap: 2px;
  overflow-x: auto;
  && button {
    min-height: 44px;
    padding: 4px 11px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: none;
    color: ${({ theme }) => theme.color.textPrimary};
    font: inherit;
    font-size: 13px;
    white-space: nowrap;
    cursor: pointer;
  }
  && button[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.color.brand};
  }
`;

/** Changes the language of all the code in the tool. */
export const LanguageButtons = () => {
  const { language, choose } = React.useContext(Chosen);
  return (
    <Languages role="group" aria-label="Code language">
      {codeLanguages.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={item === language}
          onClick={() => choose(item)}
        >
          {programmingLanguageLabel(item)}
        </button>
      ))}
    </Languages>
  );
};

const Panel = styled.div`
  min-width: 0;
  margin: 12px 0;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  overflow: hidden;
  background: #15171b;
  > div {
    padding: 6px 6px 0;
  }
  && pre {
    margin: 0;
    padding: 12px 16px 14px;
    border: 0;
    background: none;
    overflow-x: auto;
    font:
      14px/1.6 Consolas,
      Monaco,
      'Andale Mono',
      'Ubuntu Mono',
      monospace;
  }
  code {
    font: inherit;
  }
`;

/**
 * The same code in every language, with buttons to switch. All of them are in the
 * page, because people also search for the Java or C++ version of a question.
 */
export const LanguageCode = ({
  code,
  hasButtons = true,
}: {
  code: Record<string, string>;
  hasButtons?: boolean;
}) => {
  const language = useCodeLanguage();
  return (
    <Panel>
      {hasButtons && <LanguageButtons />}
      {codeLanguages.map((item) => (
        <pre key={item} hidden={item !== language}>
          <code>
            {item === language
              ? highlight(code[item].trim(), item === 'python' ? 'python' : 'javascript')
              : code[item].trim()}
          </code>
        </pre>
      ))}
    </Panel>
  );
};
