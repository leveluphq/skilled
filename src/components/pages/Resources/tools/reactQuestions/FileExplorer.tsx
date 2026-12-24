import React, { useState } from 'react';

interface Item {
  name: string;
  children?: Item[];
}

const files: Item[] = [
  {
    name: 'src',
    children: [
      { name: 'components', children: [{ name: 'Button.js' }, { name: 'Modal.js' }] },
      { name: 'App.js' },
    ],
  },
  { name: 'public', children: [{ name: 'index.html' }] },
  { name: 'package.json' },
];

function Entry({ entry }: { entry: Item }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!entry.children) return <li>{entry.name}</li>;

  return (
    <li>
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? '▾' : '▸'} {entry.name}
      </button>
      {isOpen && <FileList entries={entry.children} />}
    </li>
  );
}

function FileList({ entries }: { entries: Item[] }) {
  return (
    <ul>
      {entries.map((entry) => (
        <Entry key={entry.name} entry={entry} />
      ))}
    </ul>
  );
}

export default function FileExplorer() {
  return <FileList entries={files} />;
}
