import * as React from 'react';
import { ISOBOX_URL } from 'utils/constants/isobox';
import { runsOnIsobox } from 'utils/shared/runner/settings';
import IsoboxMark from 'svg/IsoboxMark';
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
        <IsoboxMark size={13} />
        Isobox
      </IsoboxName>
    </IsoboxLink>
  ) : null;

export default RunsOnIsobox;
