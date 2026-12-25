import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeProvider } from 'styled-components';
import { themeMap, ThemeNames } from 'style/theme';
import QuestionHiddenSolution from 'content/blocks/QuestionHiddenSolution';

const html = (isDefaultOpen?: boolean) =>
  renderToStaticMarkup(
    <ThemeProvider theme={themeMap[ThemeNames.Dark]}>
      <QuestionHiddenSolution
        introduction={<p>Fix the bug</p>}
        solution={<p>Bind the method</p>}
        isDefaultOpen={isDefaultOpen}
      />
    </ThemeProvider>,
  );

describe('QuestionHiddenSolution', () => {
  it("keeps the solution closed, but in the page's HTML where search engines read it", () => {
    expect(html()).toMatch(
      /<details class="[^"]*">.*Show solution.*<p>Bind the method<\/p><\/details>/,
    );
  });

  it('can start open', () => {
    expect(html(true)).toBe('<p>Fix the bug</p><p>Bind the method</p>');
  });
});
