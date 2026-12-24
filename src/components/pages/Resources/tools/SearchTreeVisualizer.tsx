import * as React from 'react';
import styled from 'styled-components';
import {
  balanceOf,
  brokenRules,
  buildSteps,
  buildTree,
  lastTree,
  SearchNode,
  SearchTreeStep,
  searchTreeSteps,
  signed,
  TreeAction,
  TreeKind,
  treeKinds,
  treeLevels,
  treeNodes,
} from 'utils/shared/searchTreeSteps';
import { Buttons, Controls, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { Rules } from './Rules';
import { searchTreeCode } from './searchTreeCode';
import { CopyLink, useSharedInput } from './SharedLink';
import { LongCode } from './LongCode';
import { DrawnNode, Stage, TreeDrawing, useDrawingInView } from './TreeDrawing';
import { Run, useRun } from './useRun';
import { Legend, PlayerControls, Split, StepText, useLinkedChoice, usePlayer } from './Visualizer';

const names: Record<TreeKind, string> = {
  search: 'Binary search tree',
  avl: 'AVL tree',
  'red-black': 'Red-black tree',
};

const MAX_VALUES = 31;
// The last one makes the AVL and the red-black tree rotate.
const example = [50, 30, 70, 20, 40, 60, 80, 10, 5];
const oneToTen = Array.from({ length: 10 }, (_, at) => at + 1);
const random = () => {
  const values = new Set<number>();
  while (values.size < 10) values.add(1 + Math.floor(Math.random() * 99));
  return Array.from(values);
};

const parseValue = (source: string) => {
  if (!/^\s*-?\d{1,3}\s*$/.test(source)) throw new Error('Enter a whole number from -999 to 999.');
  return Number(source);
};
export const parseValues = (source: string) => {
  const parts = source.split(/[\s,[\]]+/).filter(Boolean);
  if (!parts.length || parts.length > MAX_VALUES || parts.some((part) => !/^-?\d{1,3}$/.test(part)))
    throw new Error(
      `Enter 1 to ${MAX_VALUES} whole numbers from -999 to 999, separated by commas.`,
    );
  return Array.from(new Set(parts.map(Number)));
};

const draw = (node: SearchNode | null, step: SearchTreeStep, kind: TreeKind): DrawnNode | null => {
  if (!node) return null;
  const { gap } = step;
  const balance = balanceOf(node);
  const child = (side: 'left' | 'right') =>
    gap && gap.parent === node.id && gap.side === side
      ? ({ id: 'gap', label: '', left: null, right: null, isGap: true, tone: 'special' } as const)
      : draw(node[side], step, kind);
  return {
    id: node.id,
    label: String(node.value),
    left: child('left'),
    right: child('right'),
    tone: (['changed', 'special', 'active', 'done'] as const).find((tone) =>
      step[tone].includes(node.id),
    ),
    isOnPath: step.path.includes(node.id),
    ...(kind === 'red-black' && { color: node.red ? 'red' : 'black' }),
    ...(kind === 'avl' && {
      note: signed(balance),
      noteTone: Math.abs(balance) > 1 ? 'changed' : undefined,
    }),
  };
};

/** The rules of each tree, checked against the tree on screen. */
const rulesOf = (tree: SearchNode | null, kind: TreeKind) => {
  const nodes = treeNodes(tree);
  const broken = brokenRules(tree);
  const order = {
    text: 'Smaller values are on the left and bigger ones on the right.',
    holds: nodes.every((node, at) => !at || nodes[at - 1].value < node.value),
  };
  if (kind === 'avl')
    return [
      order,
      {
        text: 'Every balance factor is +1, 0 or −1.',
        holds: nodes.every((node) => Math.abs(balanceOf(node)) <= 1),
      },
    ];
  if (kind === 'red-black')
    return [
      order,
      { text: 'The root is black.', holds: !broken.includes('root') },
      { text: 'A red node never has a red child.', holds: !broken.includes('red') },
      {
        text: 'Every way down to an empty spot passes the same number of black nodes.',
        holds: !broken.includes('black'),
      },
    ];
  return [order];
};

const Kinds = styled(Buttons)`
  gap: 8px;
  && button {
    padding: 8px 10px;
  }
`;

const Operations = styled.form`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 4px;
  && label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  && button {
    padding: 8px 11px;
  }
`;

const fewestLevels = (amount: number) => (amount ? Math.floor(Math.log2(amount)) + 1 : 0);
const plural = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? '' : 's'}`;

/** A tree, and its values in the order they went in, so another kind of tree can start from them. */
interface Planted {
  tree: SearchNode | null;
  values: number[];
}
interface TreeRun extends Run<Planted, SearchTreeStep> {
  action: TreeAction;
}
const operate = (before: Planted, kind: TreeKind, action: TreeAction, value: number): TreeRun => {
  const steps = searchTreeSteps(before.tree, kind, action, value);
  const others = before.values.filter((item) => item !== value);
  const isNew = others.length === before.values.length;
  const values =
    action === 'insert' && isNew
      ? [...others, value]
      : action === 'delete'
        ? others
        : before.values;
  return { before, after: { tree: lastTree(steps), values }, steps, action };
};
/** The whole tree, with its last insert ready to play. */
const ready = (values: number[], kind: TreeKind): TreeRun => {
  const first = values.slice(0, -1);
  const before = { tree: buildTree(first, kind), values: first };
  return values.length
    ? operate(before, kind, 'insert', values[values.length - 1])
    : operate(before, kind, 'search', 0);
};

const One = ({
  kind,
  values,
  setValues,
}: {
  kind: TreeKind;
  values: number[];
  setValues: (values: number[]) => void;
}) => {
  const { player, run, step, now, start, preview } = useRun(() => ready(values, kind));
  const [source, setSource] = React.useState('65');
  const [error, setError] = React.useState('');
  const { steps, action } = run;
  const trees = React.useMemo(() => steps.map((item) => draw(item.tree, item, kind)), [steps]);
  const code = React.useMemo(() => searchTreeCode(kind, action), [kind, action]);
  const [drawing, bringIntoView] = useDrawingInView();

  // Building a whole tree takes many steps, so it plays fast.
  const isBuild = React.useRef(false);
  const play = (next: TreeRun, build = false) => {
    if (build !== isBuild.current) player.setSpeed(build ? 2 : 1);
    isBuild.current = build;
    setError('');
    start(next);
    setValues(next.after.values);
    bringIntoView();
  };
  const press = (next: TreeAction) => {
    try {
      const needsValue = next !== 'minimum' && next !== 'maximum';
      const value = needsValue ? parseValue(source) : 0;
      if (next === 'insert' && now.values.length >= MAX_VALUES && !now.values.includes(value))
        throw new Error(`This tree holds up to ${MAX_VALUES} values. Delete one first.`);
      play(operate(now, kind, next, value));
    } catch (failure) {
      setError((failure as Error).message);
    }
  };

  const nodes = treeNodes(step.tree);
  const levels = treeLevels(step.tree);
  return (
    <>
      <Operations
        onSubmit={(event) => {
          event.preventDefault();
          press('insert');
        }}
      >
        <label>
          Value
          <input
            value={source}
            autoComplete="off"
            style={{ width: 64, margin: 0 }}
            onChange={(event) => setSource(event.target.value)}
          />
        </label>
        <button type="submit">Insert</button>
        <button type="button" onClick={() => press('delete')}>
          Delete
        </button>
        <button type="button" onClick={() => press('search')}>
          Search
        </button>
        <button type="button" onClick={() => press('successor')}>
          Successor
        </button>
        <button type="button" onClick={() => press('minimum')}>
          Min
        </button>
        <button type="button" onClick={() => press('maximum')}>
          Max
        </button>
      </Operations>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Split>
        <div>
          <Stage ref={drawing}>
            <TreeDrawing
              trees={trees}
              index={steps.indexOf(step)}
              label={kind === 'avl' ? 'AVL tree, with balance factors' : names[kind]}
              onPick={({ label }) => setSource(label)}
            />
            <PlayerControls player={player} />
          </Stage>
          <StepText player={player}>{step.text}</StepText>
          <Legend
            items={{
              active: 'Comparing',
              special: 'Needs attention',
              changed: kind === 'red-black' ? 'Moved or recolored' : 'Just changed',
              done: 'Found or finished',
            }}
          />
          <Rules items={rulesOf(step.tree, kind)} />
          <p>
            {plural(nodes.length, 'value')} on {plural(levels, 'level')}. The fewest possible is{' '}
            {fewestLevels(nodes.length)}.
            {kind !== 'search' && ` Rotations in this run: ${step.rotations}.`}
            {kind === 'avl' &&
              ' The number above a node is its balance factor: the height of its left side minus the height of its right side.'}{' '}
            Press a node to put its value in the field above.
          </p>
          <Builder
            values={values}
            build={(next) => {
              const built = buildSteps(next, kind);
              play(
                {
                  before: { tree: null, values: [] },
                  after: { tree: lastTree(built), values: next },
                  steps: built,
                  action: 'insert',
                },
                true,
              );
            }}
          >
            <button
              type="button"
              onClick={() => {
                setValues([]);
                preview(ready([], kind));
              }}
            >
              Clear
            </button>
          </Builder>
        </div>
        <LongCode code={code} line={step.line} />
      </Split>
    </>
  );
};

/** The field for a whole list of numbers, with some lists worth trying. */
const Builder: React.FC<{ values: number[]; build: (values: number[]) => void }> = ({
  values,
  build,
  children,
}) => {
  const [source, setSource] = React.useState(values.join(', '));
  const [error, setError] = React.useState('');
  React.useEffect(() => {
    setSource(values.join(', '));
    setError('');
  }, [values]);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        try {
          build(parseValues(source));
        } catch (failure) {
          setError((failure as Error).message);
        }
      }}
    >
      <Controls>
        <label>
          Numbers to insert, in order
          <input
            value={source}
            autoComplete="off"
            onChange={(event) => setSource(event.target.value)}
          />
        </label>
      </Controls>
      <Buttons>
        <button type="submit">Build the tree</button>
        <button type="button" onClick={() => build(oneToTen)}>
          1 to 10
        </button>
        <button type="button" onClick={() => build(random())}>
          Random
        </button>
        {children}
        <CopyLink name="values" value={values.join(',')} />
      </Buttons>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </form>
  );
};

const Three = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
  gap: 24px;
  margin: 12px 0;
  h3,
  p {
    margin: 0;
  }
`;

const unmarked = { path: [], active: [], changed: [], special: [], done: [] };

/** The same values go into all three trees, one whole insert at a time. */
const Compare = ({
  values,
  setValues,
}: {
  values: number[];
  setValues: (values: number[]) => void;
}) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const runs = React.useMemo(
    () =>
      treeKinds.map((kind) => {
        const ends = values.map((_, at) => {
          const steps = buildSteps(values.slice(0, at + 1), kind);
          return steps[steps.length - 1];
        });
        return {
          kind,
          ends,
          trees: [
            null,
            ...ends.map((step, at) => {
              const added = treeNodes(step.tree).find(({ value }) => value === values[at])!;
              // Drawn like a plain tree, because balance factors would only get in the way here.
              const look = kind === 'avl' ? 'search' : kind;
              return draw(step.tree, { ...step, ...unmarked, changed: [added.id] }, look);
            }),
          ],
        };
      }),
    [values],
  );
  const player = usePlayer(runs[0].trees, { playNew: isPlaying });
  const { index } = player;
  const [controls, bringIntoView] = useDrawingInView();
  const heights = runs.map(({ ends }) =>
    plural(treeLevels(index ? ends[index - 1].tree : null), 'level'),
  );
  return (
    <>
      <Stage ref={controls}>
        <PlayerControls player={player} />
      </Stage>
      <StepText player={player}>
        {index
          ? `Inserted ${values[index - 1]}. The plain search tree has ${heights[0]}, the AVL tree ${heights[1]} and the red-black tree ${heights[2]}.`
          : 'Three empty trees. Press Play to put the same values into each of them.'}
      </StepText>
      <Three>
        {runs.map(({ kind, ends, trees }) => {
          const end = ends[index - 1];
          const tree = end ? end.tree : null;
          return (
            <div key={kind}>
              <h3>{names[kind]}</h3>
              <p>
                {plural(treeLevels(tree), 'level')}
                {kind !== 'search' && `, ${plural(end ? end.rotations : 0, 'rotation')}`}
              </p>
              <TreeDrawing trees={trees} index={index} label={names[kind]} />
            </div>
          );
        })}
      </Three>
      <Builder
        values={values}
        build={(next) => {
          setIsPlaying(true);
          bringIntoView();
          // A new list, so that the same numbers play again.
          setValues([...next]);
        }}
      />
    </>
  );
};

export default function SearchTreeVisualizer() {
  const [kind, setKind] = useLinkedChoice([...treeKinds, 'compare'] as const, 'search');
  const [values, setValues] = React.useState(example);
  const [compared, setCompared] = React.useState(oneToTen);
  // Changes when values come from somewhere other than the tree on screen.
  const [version, setVersion] = React.useState(0);
  useSharedInput('values', (source) => {
    try {
      const shared = parseValues(source);
      setValues(shared);
      setCompared(shared);
      setVersion(1);
    } catch {
      // A broken link opens the example.
    }
  });
  return (
    <ToolPanel aria-labelledby="search-tree-title">
      <ChoiceAnchors ids={[...treeKinds, 'compare']} />
      <h2 id="search-tree-title">
        {kind === 'compare'
          ? 'The same values in three trees'
          : `Try ${kind === 'avl' ? 'an' : 'a'} ${names[kind].replace(/^[BR]/, (first) =>
              first.toLowerCase(),
            )}`}
      </h2>
      <Kinds role="group" aria-label="Kind of tree">
        {treeKinds.map((item) => (
          <button key={item} aria-pressed={item === kind} onClick={() => setKind(item)}>
            {{ search: 'BST', avl: 'AVL', 'red-black': 'Red-black' }[item]}
          </button>
        ))}
        <button aria-pressed={kind === 'compare'} onClick={() => setKind('compare')}>
          Compare
        </button>
      </Kinds>
      {kind === 'compare' ? (
        <Compare values={compared} setValues={setCompared} />
      ) : (
        <One key={`${kind} ${version}`} kind={kind} values={values} setValues={setValues} />
      )}
    </ToolPanel>
  );
}
