import React, { useRef, useState } from 'react';

const tabs = [
  { id: 'overview', label: 'Overview', text: 'A light tent for two people.' },
  { id: 'size', label: 'Size', text: '210 cm long and 130 cm wide.' },
  { id: 'reviews', label: 'Reviews', text: 'Easy to put up, even in the wind.' },
];

export default function Tabs() {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = (
      {
        ArrowRight: (selected + 1) % tabs.length,
        ArrowLeft: (selected - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      } as Record<string, number>
    )[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    buttons.current[next]!.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Product details" onKeyDown={onKeyDown}>
        {tabs.map(({ id, label }, index) => (
          <button
            key={id}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab`}
            aria-controls={`${id}-panel`}
            aria-selected={index === selected}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ id, text }, index) => (
        <div
          key={id}
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab`}
          tabIndex={0}
          hidden={index !== selected}
        >
          {text}
        </div>
      ))}
    </div>
  );
}
