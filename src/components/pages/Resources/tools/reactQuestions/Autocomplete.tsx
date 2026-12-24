import React, { useEffect, useState } from 'react';

const cities = ['Berlin', 'Bern', 'Bergen', 'Bogota', 'Boston', 'Lagos', 'Lima', 'Lisbon'];

// Stands in for a server. Some answers take longer than others.
const searchCities = (text: string) =>
  new Promise<string[]>((resolve) => {
    const matches = cities.filter((city) => city.toLowerCase().startsWith(text.toLowerCase()));
    setTimeout(() => resolve(matches), 200 + Math.random() * 600);
  });

export default function Autocomplete() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen || !text.trim()) {
      setOptions([]);
      return undefined;
    }
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const found = await searchCities(text.trim());
      // An old search can finish after a newer one. Ignore it.
      if (!isCurrent) return;
      setOptions(found);
      setActive(-1);
    }, 300);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [text, isOpen]);

  const choose = (city: string) => {
    setText(city);
    setIsOpen(false);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') setIsOpen(false);
    if (event.key === 'Enter' && options[active]) {
      event.preventDefault();
      choose(options[active]);
    }
    const move = ({ ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[event.key];
    if (!move || !options.length) return;
    event.preventDefault();
    setActive(Math.min(options.length - 1, Math.max(0, active + move)));
  };

  return (
    <div>
      <label htmlFor="city">City</label>
      <input
        id="city"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={options.length > 0}
        aria-controls="city-options"
        aria-activedescendant={options[active] && `city-${active}`}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setIsOpen(true);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setIsOpen(false)}
      />
      <ul id="city-options" role="listbox" aria-label="Cities">
        {options.map((city, index) => (
          <li
            key={city}
            id={`city-${index}`}
            role="option"
            aria-selected={index === active}
            // Keeps the focus in the input, so its blur doesn't close the list first.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(city)}
          >
            {city}
          </li>
        ))}
      </ul>
    </div>
  );
}
