import * as React from 'react';
import styled from 'styled-components';

const keywords =
  /^(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield|def|elif|except|lambda|not|and|or|is|pass|raise|with|as|None|True|False|null|undefined|true|false)$/;
const rest =
  /('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=(\()?)/;
const tokens = {
  javascript: new RegExp(`(//.*)|${rest.source}`, 'g'),
  python: new RegExp(`(#.*)|${rest.source}`, 'g'),
};

/** Colors JavaScript or Python with the same classes that articles use. */
export const highlight = (
  code: string,
  language: keyof typeof tokens = 'javascript',
): React.ReactNode[] => {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of Array.from(code.matchAll(tokens[language]))) {
    const [text, comment, string, number, word, call] = match;
    const kind = comment
      ? 'comment'
      : string
        ? 'string'
        : number
          ? 'number'
          : keywords.test(word)
            ? 'keyword'
            : call && 'function';
    if (!kind) continue;
    parts.push(code.slice(end, match.index));
    parts.push(
      <span key={match.index} className={`token ${kind}`}>
        {text}
      </span>,
    );
    end = match.index! + text.length;
  }
  return [...parts, code.slice(end)];
};

const Pre = styled.pre`
  && {
    margin: 12px 0;
    padding: 14px 16px;
    border: 1px solid ${({ theme }) => theme.color.border};
    border-radius: 8px;
    background: #15171b;
    overflow-x: auto;
    font:
      14px/1.65 Consolas,
      Monaco,
      'Andale Mono',
      'Ubuntu Mono',
      monospace;
  }
  code {
    font: inherit;
  }
`;

export const Snippet = ({
  code,
  language,
  label,
}: {
  code: string;
  language?: keyof typeof tokens;
  label?: string;
}) => (
  <Pre {...(label && { 'aria-label': label, role: 'region', tabIndex: 0 })}>
    <code>{highlight(code, language)}</code>
  </Pre>
);

const Inline = styled.code`
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.09);
  font-size: 0.92em;
  overflow-wrap: anywhere;
`;

/** Plain text from our data, with `code` in backticks. */
export const Rich = ({ children }: { children: string }) => (
  <>{children.split('`').map((text, at) => (at % 2 ? <Inline key={at}>{text}</Inline> : text))}</>
);
