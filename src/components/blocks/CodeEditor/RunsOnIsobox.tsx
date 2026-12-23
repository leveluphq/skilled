import * as React from 'react';
import { ISOBOX_URL } from 'utils/constants/isobox';
import { runsOnIsobox } from 'utils/shared/runner/settings';
import { IsoboxLink, IsoboxName } from './styles';

interface Props {
  // The lesson's bar also holds the language menu, so it drops the link when narrow
  hideWhenNarrow?: boolean;
}

// Says what runs the code, beside the button that runs it. It opens a new tab
// so a learner never loses the code they're writing.
const RunsOnIsobox: React.FC<Props> = ({ hideWhenNarrow }) =>
  runsOnIsobox() ? (
    <IsoboxLink
      href={ISOBOX_URL}
      target="_blank"
      rel="noopener noreferrer"
      hideWhenNarrow={hideWhenNarrow}
    >
      Runs on{' '}
      <IsoboxName>
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
          <rect
            x="1"
            y="1"
            width="14"
            height="14"
            rx="3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <rect x="5.5" y="5.5" width="5" height="5" rx="1.2" fill="currentColor" />
        </svg>
        Isobox
      </IsoboxName>
    </IsoboxLink>
  ) : null;

export default RunsOnIsobox;
