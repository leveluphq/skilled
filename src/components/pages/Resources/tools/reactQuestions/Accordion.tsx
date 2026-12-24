import React, { useState } from 'react';

const sections = [
  { id: 'shipping', title: 'When will it arrive?', text: 'In two to four working days.' },
  { id: 'returns', title: 'Can I send it back?', text: 'Yes, within 30 days.' },
  { id: 'payment', title: 'How can I pay?', text: 'By card or bank transfer.' },
];

export default function Accordion() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div>
      {sections.map(({ id, title, text }) => {
        const isOpen = id === openId;
        return (
          <section key={id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-panel`}
                onClick={() => setOpenId(isOpen ? null : id)}
              >
                {title}
              </button>
            </h3>
            <p id={`${id}-panel`} hidden={!isOpen}>
              {text}
            </p>
          </section>
        );
      })}
    </div>
  );
}
