import React, { useState } from 'react';

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const emptyBoard = Array(9).fill('') as string[];

const findWinner = (board: string[]) => {
  const line = lines.find(
    ([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c],
  );
  return line ? board[line[0]] : '';
};

export default function TicTacToe() {
  const [board, setBoard] = useState(emptyBoard);
  const winner = findWinner(board);
  const moves = board.filter(Boolean).length;
  const player = moves % 2 ? 'O' : 'X';

  const play = (index: number) => {
    if (board[index] || winner) return;
    setBoard(board.map((cell, at) => (at === index ? player : cell)));
  };

  let status = `Next: ${player}`;
  if (winner) status = `${winner} wins`;
  else if (moves === 9) status = 'Draw';

  return (
    <div>
      <p role="status">{status}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 64px)', gap: 4 }}>
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            style={{ height: 64 }}
            aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}: ${cell || 'empty'}`}
            onClick={() => play(index)}
          >
            {cell}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setBoard(emptyBoard)}>
        New game
      </button>
    </div>
  );
}
