import React, { useEffect, useState } from 'react';

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const isRunning = startedAt !== null;

  useEffect(() => {
    if (startedAt === null) return undefined;
    const timer = setInterval(() => setElapsed(Date.now() - startedAt), 50);
    return () => clearInterval(timer);
  }, [startedAt]);

  // Starting again carries on from the time that is already there.
  const start = () => setStartedAt(Date.now() - elapsed);
  const stop = () => setStartedAt(null);
  const reset = () => {
    setStartedAt(null);
    setElapsed(0);
  };

  return (
    <div>
      <p role="timer">{(elapsed / 1000).toFixed(1)} seconds</p>
      <button type="button" onClick={isRunning ? stop : start}>
        {isRunning ? 'Stop' : 'Start'}
      </button>
      <button type="button" onClick={reset}>
        Reset
      </button>
    </div>
  );
}
