import styled from 'styled-components';
import { BLOCK_MARGIN } from 'components/blocks/StyledMarkdown/styles';
import { GhostButton } from 'style/elements';

export const Summary = styled(GhostButton).attrs({ as: 'summary', hoverable: true })``;

export const Details = styled.details`
  && > ${Summary} {
    display: block;
    width: fit-content;
    margin: ${BLOCK_MARGIN}px auto;
    padding: 16px 64px;
  }
  > ${Summary}::-webkit-details-marker {
    display: none;
  }
  &[open] > ${Summary} > span:first-child,
  &:not([open]) > ${Summary} > span:last-child {
    display: none;
  }
`;
