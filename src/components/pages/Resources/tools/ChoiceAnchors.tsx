import * as React from 'react';

/**
 * The text under a tool can link to one of its choices, such as `#rotated`. The tool opens
 * that choice by itself, and these anchors make the browser scroll up to it.
 */
const ChoiceAnchors = ({ ids }: { ids: readonly string[] }) => (
  <>
    {ids.map((id) => (
      <span key={id} id={id} style={{ scrollMarginTop: 48 }} />
    ))}
  </>
);

export default ChoiceAnchors;
