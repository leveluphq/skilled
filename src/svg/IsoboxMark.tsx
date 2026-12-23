import * as React from 'react';

// Isobox's mark, in the color of the text around it
const IsoboxMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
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
);

export default IsoboxMark;
