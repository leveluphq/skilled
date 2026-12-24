import * as React from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import videos from 'content/videos/catalog.json';
import { timestamp } from 'utils/shared/videoChapters';

const Wrapper = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 18px;
  max-width: 100%;
  margin-top: 24px;
  padding: 10px 20px 10px 10px;
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.color.backgroundSecondary};
  line-height: 1.6;
  /* Articles underline their links; this one is a card. */
  && {
    color: ${({ theme }) => theme.color.textPrimary};
    text-decoration: none;
  }
  &:hover {
    border-color: ${({ theme }) => theme.color.brand};
  }
  img {
    width: 144px;
    height: 81px;
    object-fit: cover;
    border-radius: 5px;
  }
  strong,
  small {
    display: block;
  }
  small {
    font-size: 14px;
    color: ${({ theme }) => theme.color.textSecondary};
  }
  @media (max-width: 480px) {
    img {
      width: 112px;
      height: 63px;
    }
  }
`;

/** The lesson's recording, or nothing for the lessons without one. */
export default function VideoLink({ slug }: { slug: string }) {
  const video = videos.find((item) => item.slug === slug);
  if (!video) return null;
  return (
    <Link href={`/watch/${slug}`} passHref>
      <Wrapper className="screen-related">
        <img src={`/images/videos/${slug}.jpg`} alt="" width={144} height={81} loading="lazy" />
        <span>
          <strong>Watch the video</strong>
          <small>{timestamp(video.durationSeconds)} with Trey Huffine</small>
        </span>
      </Wrapper>
    </Link>
  );
}
