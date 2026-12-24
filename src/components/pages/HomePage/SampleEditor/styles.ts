import styled from 'styled-components';
import { mobile, tablet } from 'style/breakpoints';
import { rgba } from 'style/utils/color';
import { BasePalette } from 'style/theme';
import {
  Section,
  SectionHeader,
  SectionContent,
  UserCodeSection,
  TopBar,
  RunButton,
  IsoboxLink,
  SvgButton,
  ResetText,
  ToggleContainer,
  ToggleButton,
  TextSection,
  TextContent,
} from 'components/blocks/CodeEditor/styles';
import { DropdownMenu } from 'components/blocks/Dropdown/styles';
import {
  LanguageSelectorWrapper,
  ToggleButton as LanguageButton,
} from 'components/blocks/LanguageSelect/styles';

const BAR_HEIGHT = 56;
const INK = '#0B0C0E';
const LINE = rgba(BasePalette.White, 0.08);

/*
 * The lesson's editor as one window: a single surface with a line between the
 * code and the question, in place of the lesson page's two separate panels.
 */
export const Wrapper = styled.div`
  height: 640px;

  ${Section} {
    padding: 0;
  }

  ${Section} + ${Section} {
    border-left: 1px solid ${LINE};
  }

  ${SectionContent}, ${UserCodeSection} {
    border-radius: 0;
    box-shadow: none;
    overflow: hidden;
  }

  ${SectionHeader} {
    height: ${BAR_HEIGHT}px;
    background-color: transparent;
    border-radius: 0;
    box-shadow: inset 0 -1px 0 ${LINE};
    /* Lets the language menu open over the code */
    overflow: visible;
  }

  ${TopBar} {
    padding: 0 16px;
  }

  ${RunButton} {
    width: auto;
    height: 34px;
    padding: 0 16px;
    border-radius: 6px;
    background-color: ${({ theme }) => theme.color.brand};
    box-shadow: none;
    color: ${INK};
    font-size: 13px;

    &:hover {
      background-color: #f5e266;
    }
  }

  ${LanguageSelectorWrapper} ${LanguageButton} {
    font-size: 13px;
    font-weight: 400;
    white-space: nowrap;
  }

  /* "Reset to Starting Code" shows under its icon, so it takes no room in the bar */
  ${SvgButton} {
    position: relative;
  }

  ${ResetText} {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    margin: 0;
    padding: 8px 10px;
    border-radius: 6px;
    background-color: #24262b;
    color: ${({ theme }) => theme.color.textPrimary};
    white-space: nowrap;
    pointer-events: none;
    transform: none;
  }

  /* Tabs start where the text under them does, and sit on the bar's line */
  ${ToggleContainer} {
    gap: 24px;
    height: 100%;
    margin: 0;
    padding: 0 28px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  ${ToggleButton} {
    flex: none;
    height: 100%;
    margin: 0;
    padding: 2px 0 0;
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSecondary};

    &:hover {
      background: transparent;
      color: ${({ theme }) => theme.color.textPrimary};
    }

    &[aria-pressed='true'] {
      color: ${({ theme }) => theme.color.textPrimary};
    }
  }

  /* The text brings 16px of its own at each side */
  ${TextSection} {
    padding: 20px 12px;
    background-color: transparent;
    border-radius: 0;
  }

  ${TextContent} pre {
    background-color: ${rgba(BasePalette.White, 0.05)};
  }

  /* Keeps a short piece of code, like "r x c", on one line */
  ${TextContent} p code {
    white-space: nowrap;
  }

  .react-codemirror2 {
    height: calc(100% - ${BAR_HEIGHT}px) !important;
    border-radius: 0;
  }

  .CodeMirror {
    font-size: 14px;
    line-height: 1.65;
  }

  .CodeMirror,
  .CodeMirror-gutters {
    background-color: transparent;
  }

  .CodeMirror-lines {
    padding: 16px 0;
  }

  /* The theme's grays are for its own lighter blue background */
  .CodeMirror-linenumber {
    color: ${rgba(BasePalette.White, 0.32)};
  }

  .cm-comment {
    color: #7f8c98;
  }

  /* Two panes side by side on a tablet are each as narrow as a phone */
  ${tablet()} {
    ${TopBar} {
      padding: 0 12px;
    }

    ${RunButton} {
      padding: 0 12px;
    }

    ${IsoboxLink} {
      margin-left: 12px;
    }

    ${SvgButton} {
      margin-left: 12px;
    }
  }

  /* A bar this narrow has room only for the controls */
  @media only screen and (max-width: 374px) {
    ${IsoboxLink} {
      display: none;
    }
  }

  ${mobile()} {
    height: auto;

    ${Section} {
      height: auto;
      margin-bottom: 0;
    }

    ${Section}:first-child {
      height: 340px;
    }

    /* All ten languages are taller than the code here, so the menu scrolls */
    ${DropdownMenu} {
      max-height: 262px;
      overflow-y: auto;
    }

    ${Section} + ${Section} {
      border-left: none;
      border-top: 1px solid ${LINE};
    }

    ${ToggleContainer} {
      padding: 0 20px;
    }

    ${TextSection} {
      padding: 16px 4px;
    }
  }
`;
