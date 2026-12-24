import * as React from 'react';
import styled from 'styled-components';
import { Player, PlayerControls } from './Visualizer';

/** On a phone, speed moves up beside the buttons, which saves a row. */
const Compact = styled.div`
  @media (max-width: 600px) {
    > div {
      margin-top: 12px;
    }
    && select {
      flex: 1 1 0;
      min-width: 0;
      padding: 8px;
    }
    input,
    output {
      order: 1;
    }
  }
`;

const CompactControls = ({ player }: { player: Player }) => (
  <Compact>
    <PlayerControls player={player} />
  </Compact>
);
export default CompactControls;
