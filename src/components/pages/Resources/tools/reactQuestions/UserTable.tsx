import React, { useState } from 'react';

const users = [
  { id: 1, name: 'Mia', city: 'Lisbon', age: 34 },
  { id: 2, name: 'Ade', city: 'Lagos', age: 9 },
  { id: 3, name: 'Noor', city: 'Dhaka', age: 27 },
  { id: 4, name: 'Li', city: 'Lima', age: 41 },
];
const columns = ['name', 'city', 'age'] as const;
type Column = (typeof columns)[number];

export default function UserTable() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ column: Column; isUp: boolean }>({
    column: 'name',
    isUp: true,
  });

  // Worked out on every render, so it can never disagree with the state.
  const rows = users
    .filter((user) => `${user.name} ${user.city}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const [x, y] = [a[sort.column], b[sort.column]];
      const order = typeof x === 'number' ? x - (y as number) : x.localeCompare(y as string);
      return sort.isUp ? order : -order;
    });

  const sortBy = (column: Column) =>
    setSort({ column, isUp: column === sort.column ? !sort.isUp : true });

  return (
    <div>
      <label htmlFor="user-search">Search</label>
      <input id="user-search" value={search} onChange={(event) => setSearch(event.target.value)} />
      <table>
        <thead>
          <tr>
            {columns.map((column) => {
              const direction = sort.isUp ? 'ascending' : 'descending';
              return (
                <th
                  key={column}
                  scope="col"
                  aria-sort={column === sort.column ? direction : undefined}
                >
                  <button type="button" onClick={() => sortBy(column)}>
                    {column} {column === sort.column && (sort.isUp ? '▲' : '▼')}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((user) => (
            <tr key={user.id}>
              {columns.map((column) => (
                <td key={column}>{user[column]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p>Nobody matches “{search}”.</p>}
    </div>
  );
}
