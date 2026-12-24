import * as React from 'react';
import styled from 'styled-components';

const Figure = styled.figure`
  && {
    margin: 28px 0;
  }
  img {
    display: block;
    border-radius: 8px;
  }
`;

interface Props {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Shown under the picture. */
  caption?: string;
  /** Set for pictures made by VisuAlgo. */
  credit?: 'VisuAlgo';
  /** Limits a picture whose detail doesn't need the full width. */
  maxWidth?: number;
}

/** A lesson's picture in a reading page. */
const Picture: React.FC<Props> = ({ src, alt, width, height, caption, credit, maxWidth }) => (
  <Figure>
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      style={maxWidth ? { width: '100%', maxWidth } : undefined}
    />
    {(caption || credit) && (
      <figcaption>
        {caption} {credit && <a href="https://visualgo.net/">Picture by {credit}</a>}
      </figcaption>
    )}
  </Figure>
);
export default Picture;
