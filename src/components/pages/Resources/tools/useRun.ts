import * as React from 'react';
import { usePlayer } from './Visualizer';

/** One operation on a data structure: what it started from, its steps, and what it left behind. */
export interface Run<Structure, Step> {
  before: Structure;
  after: Structure;
  steps: Step[];
}

/**
 * For tools where every button runs an operation on whatever the last one left
 * behind. `start` plays a run. `preview` loads one that waits for Play, and it
 * only counts once someone has moved past its first step.
 */
export const useRun = <Structure, Step, R extends Run<Structure, Step>>(
  first: () => R & Run<Structure, Step>,
) => {
  const [{ run, isStarted }, setState] = React.useState(() => ({ run: first(), isStarted: false }));
  const player = usePlayer(run.steps, { playNew: isStarted });
  return {
    player,
    run,
    step: run.steps[player.index],
    /** What the next operation works on. */
    now: isStarted || player.index > 0 ? run.after : run.before,
    start: (next: R) => setState({ run: next, isStarted: true }),
    preview: (next: R) => setState({ run: next, isStarted: false }),
  };
};
