import React, { useRef, useState } from 'react';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState('');
  const nextId = useRef(1);

  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: nextId.current, text: text.trim(), done: false }]);
    nextId.current += 1;
    setText('');
  };
  const toggle = (id: number) =>
    setTodos(todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)));
  const remove = (id: number) => setTodos(todos.filter((todo) => todo.id !== id));

  return (
    <div>
      <form onSubmit={add}>
        <label htmlFor="new-todo">New task</label>
        <input id="new-todo" value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <label>
              <input type="checkbox" checked={todo.done} onChange={() => toggle(todo.id)} />
              {todo.text}
            </label>
            <button
              type="button"
              aria-label={`Delete ${todo.text}`}
              onClick={() => remove(todo.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <p>{todos.filter((todo) => !todo.done).length} left to do</p>
    </div>
  );
}
