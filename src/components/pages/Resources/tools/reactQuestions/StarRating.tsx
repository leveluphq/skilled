import React, { useState } from 'react';

export default function StarRating() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const shown = hovered || rating;

  return (
    <div role="group" aria-label="Rating" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-label={star === 1 ? '1 star' : `${star} stars`}
          aria-pressed={star === rating}
          onMouseEnter={() => setHovered(star)}
          onClick={() => setRating(star === rating ? 0 : star)}
        >
          {star <= shown ? '★' : '☆'}
        </button>
      ))}
      <p>{rating ? `You gave it ${rating} of 5` : 'No rating yet'}</p>
    </div>
  );
}
