import * as React from 'react';
import styled from 'styled-components';
import {
  LANGUAGE_CHOICE_KEY,
  LANGUAGE_KEY,
  readLanguage,
  rememberLanguage,
} from 'utils/client/programmingLanguagePreference';
import useCodingLanguage from 'components/hooks/useCodingLanguage';
import { codingLanguage } from 'content/lesson-walkthroughs';
import { programmingLanguageLabel } from 'utils/shared/programmingLanguages';

interface Choice {
  languages: string[];
  selected: string;
  choose: (language: string) => void;
}

export const LanguageChoice = React.createContext<Choice>({
  languages: [],
  selected: '',
  choose: () => {},
});

/**
 * Every language's code is in the page. The one shown is the one in the link
 * (#python), then the reader's usual language, then the first.
 */
export const useLanguageChoice = (languages: string[]): Choice => {
  const [selected, setSelected] = React.useState(languages[0]);

  React.useEffect(() => {
    const fromLink = () => {
      const language = window.location.hash.slice(1);
      if (!languages.includes(language)) return false;
      setSelected(language);
      return true;
    };
    if (!fromLink()) {
      const saved = (
        readLanguage('sessionStorage', LANGUAGE_CHOICE_KEY) ||
        readLanguage('localStorage', LANGUAGE_KEY)
      )?.toLowerCase();
      if (saved && languages.includes(saved)) setSelected(saved);
    }
    window.addEventListener('hashchange', fromLink);
    return () => window.removeEventListener('hashchange', fromLink);
  }, [languages.join()]);

  const choose = (language: string) => {
    setSelected(language);
    // Next.js keeps its own route in the history state, so it has to match the address.
    const url = `${window.location.pathname}#${language}`;
    window.history.replaceState({ ...window.history.state, as: url }, '', url);
    // A JavaScript-only lesson offers two languages, which says nothing about the other lessons.
    if (languages.length > 2) rememberLanguage(codingLanguage(language));
  };

  return { languages, selected, choose };
};

/**
 * On a lesson page the tabs and the language in the top bar are one choice, so
 * the whole lesson changes together. A link to #python opens it in Python.
 */
export const useLessonLanguageChoice = (languages: string[]): Choice => {
  const { language, setLanguage } = useCodingLanguage();
  const [local, setLocal] = React.useState('');
  // A JavaScript-only lesson offers two languages, which says nothing about the other lessons.
  const choose = (next: string) =>
    languages.length > 2 ? setLanguage(codingLanguage(next)) : setLocal(next);

  React.useEffect(() => {
    const fromLink = () => {
      const linked = window.location.hash.slice(1);
      if (languages.includes(linked)) choose(linked);
    };
    fromLink();
    window.addEventListener('hashchange', fromLink);
    return () => window.removeEventListener('hashchange', fromLink);
  }, [languages.join()]);

  const preferred = local || language.toLowerCase();
  return {
    languages,
    selected: languages.includes(preferred) ? preferred : languages[0],
    choose,
  };
};

const Tabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
  && a,
  && button {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 8px 16px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 5px;
    background: none;
    font: inherit;
    font-size: 15px;
    line-height: 1.4;
    color: ${({ theme }) => theme.color.textPrimary};
    text-decoration: none;
    cursor: pointer;
  }
  && a:hover,
  && button:hover {
    border-color: ${({ theme }) => theme.color.brand};
  }
  && a[aria-selected='true'],
  && button[aria-selected='true'] {
    border-color: ${({ theme }) => theme.color.brand};
    background: ${({ theme }) => theme.color.brand};
    color: #17191b;
    font-weight: 700;
  }
  @media (max-width: 480px) {
    && a,
    && button {
      padding: 8px 12px;
      font-size: 14px;
    }
  }
  @media print {
    display: none;
  }
`;

const Panel = styled.section`
  /* A link to #python leaves the tabs in view above the code. */
  scroll-margin-top: 250px;
  pre {
    margin-top: 0;
  }
`;

const EveryPanelWithoutJavaScript = () => (
  <noscript>
    <style>{'[data-language-panel][hidden]{display:block!important}'}</style>
  </noscript>
);

export const LanguageTabs: React.FC = ({ children }) => {
  const { languages, selected, choose } = React.useContext(LanguageChoice);
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next =
      languages[(languages.indexOf(selected) + step + languages.length) % languages.length];
    choose(next);
    document.getElementById(`${next}-tab`)?.focus();
  };
  return (
    <>
      <EveryPanelWithoutJavaScript />
      <Tabs role="tablist" aria-label="Programming language" onKeyDown={onKeyDown}>
        {languages.map((language) => (
          <a
            key={language}
            id={`${language}-tab`}
            role="tab"
            href={`#${language}`}
            aria-controls={language}
            aria-selected={language === selected}
            tabIndex={language === selected ? 0 : -1}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              choose(language);
            }}
          >
            {programmingLanguageLabel(language)}
          </a>
        ))}
      </Tabs>
      {children}
    </>
  );
};

export const LanguagePanel: React.FC<{ language: string }> = ({ language, children }) => {
  const { selected } = React.useContext(LanguageChoice);
  return (
    <Panel
      id={language}
      role="tabpanel"
      aria-labelledby={`${language}-tab`}
      data-language-panel
      hidden={language !== selected}
    >
      {children}
    </Panel>
  );
};

/** The language of a fenced code block, which MDX renders as <pre><code class="language-…">. */
const blockLanguage = (block: React.ReactElement) =>
  /language-([a-z]+)/.exec(
    `${block.props.className || ''} ${block.props.children?.props?.className || ''}`,
  )?.[1];

/**
 * One more solution in a few languages. It follows the language the reader is
 * already on, and picking one here changes it for the whole page.
 */
export const CodeTabs: React.FC<{ name: string }> = ({ name, children }) => {
  const page = React.useContext(LanguageChoice);
  const [local, setLocal] = React.useState('');
  const blocks = React.Children.toArray(children).filter(
    (child): child is React.ReactElement => React.isValidElement(child) && !!blockLanguage(child),
  );
  const languages = blocks.map((block) => blockLanguage(block)!);
  const wanted = page.languages.length ? page.selected : local;
  const selected = languages.includes(wanted)
    ? wanted
    : languages.includes(local)
      ? local
      : languages[0];
  const choose = (language: string) => {
    setLocal(language);
    if (page.languages.includes(language)) page.choose(language);
  };
  const id = (language: string) => `${name}-${language}`;
  return (
    <>
      <EveryPanelWithoutJavaScript />
      <Tabs role="tablist" aria-label="Programming language">
        {languages.map((language) => (
          <button
            key={language}
            type="button"
            id={`${id(language)}-tab`}
            role="tab"
            aria-controls={id(language)}
            aria-selected={language === selected}
            onClick={() => choose(language)}
          >
            {programmingLanguageLabel(language)}
          </button>
        ))}
      </Tabs>
      {blocks.map((block, index) => (
        <Panel
          key={languages[index]}
          id={id(languages[index])}
          role="tabpanel"
          aria-labelledby={`${id(languages[index])}-tab`}
          data-language-panel
          hidden={languages[index] !== selected}
        >
          {block}
        </Panel>
      ))}
    </>
  );
};
