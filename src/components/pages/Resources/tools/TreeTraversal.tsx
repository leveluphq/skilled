import * as React from 'react';
import styled from 'styled-components';
import {
  BinaryNode,
  parseTree,
  TraversalMethod,
  TraversalStep,
  traversalSteps,
  treeFacts,
  TreeOrder,
  treeOrders,
  treeToArray,
} from 'utils/shared/binaryTree';
import { Buttons, ErrorText, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { CopyLink, useSharedInput } from './SharedLink';
import { DrawnNode, Stage, TreeDrawing, useDrawingInView } from './TreeDrawing';
import { treeTraversalCode } from './treeTraversalCode';
import {
  CodePanel,
  Legend,
  Lists,
  PlayerControls,
  Split,
  StepText,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';

const names: Record<TreeOrder, string> = {
  inorder: 'Inorder',
  preorder: 'Preorder',
  postorder: 'Postorder',
  'level-order': 'Level order',
};
const rules: Record<TreeOrder, string> = {
  inorder: 'left side, node, right side',
  preorder: 'node, left side, right side',
  postorder: 'left side, right side, node',
  'level-order': 'one list for each level',
};

const example = '[8,3,10,1,6,null,14]';
const presets: Record<string, string> = {
  'LeetCode example': '[3,9,20,null,null,15,7]',
  'Perfect tree': '[1,2,3,4,5,6,7]',
  'Search tree': '[8,3,10,1,6,null,14,null,null,4,7,13]',
  'One long side': '[1,null,2,null,3,null,4,null,5]',
};

/** Hangs each new node on a random free spot, so every shape can come up. */
const randomTree = () => {
  const make = (id: number): BinaryNode => ({
    id,
    value: String(1 + Math.floor(Math.random() * 99)),
    left: null,
    right: null,
  });
  const nodes = [make(0)];
  while (nodes.length < 10) {
    const parent = nodes[Math.floor(Math.random() * nodes.length)];
    const side = Math.random() < 0.5 ? 'left' : 'right';
    if (parent[side]) continue;
    const child = make(nodes.length);
    parent[side] = child;
    nodes.push(child);
  }
  return treeToArray(nodes[0]);
};

const draw = (node: BinaryNode | null, step: TraversalStep): DrawnNode | null => {
  if (!node) return null;
  const place = step.output.indexOf(node);
  return {
    id: node.id,
    label: node.value,
    left: draw(node.left, step),
    right: draw(node.right, step),
    tone:
      step.current === node
        ? 'active'
        : place >= 0
          ? 'done'
          : step.waiting.includes(node)
            ? 'special'
            : undefined,
    note: place >= 0 ? String(place + 1) : undefined,
  };
};

const InputRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 640px;
  label {
    flex: 1;
    min-width: 0;
  }
`;

const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 4px;
  /* The orders wrap one by one, so that the second group fits beside the last of them. */
  [data-orders] {
    display: contents;
  }
  [data-methods] {
    display: flex;
    margin-left: 8px;
  }
  && button {
    padding: 8px 11px;
  }
  && [data-methods] button {
    border-radius: 6px 0 0 6px;
  }
  && [data-methods] button + button {
    margin-left: -1px;
    border-radius: 0 6px 6px 0;
  }
  && [data-methods] button[aria-pressed='true'] {
    position: relative;
  }
`;

const Facts = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 8px 18px;
  margin: 18px 0;
  font-size: 14px;
  line-height: 1.6;
  dt {
    color: ${({ theme }) => theme.color.textSecondary};
  }
  dd {
    margin: 0;
  }
`;

const plural = (amount: number, thing: string) => `${amount} ${thing}${amount === 1 ? '' : 's'}`;

export default function TreeTraversal() {
  const [order, setOrder] = useLinkedChoice(treeOrders, 'inorder');
  const [method, setMethod] = React.useState<TraversalMethod>('recursive');
  const [source, setSource] = React.useState(example);
  const [root, setRoot] = React.useState(() => parseTree(example));
  const [error, setError] = React.useState('');

  const steps = React.useMemo(() => traversalSteps(root, order, method), [root, order, method]);
  const trees = React.useMemo(() => steps.map((step) => draw(root, step)), [steps]);
  const facts = React.useMemo(() => treeFacts(root), [root]);
  const player = usePlayer(steps);
  const step = steps[player.index];
  const code = React.useMemo(() => treeTraversalCode(order, method), [order, method]);

  const open = (next: string) => {
    setSource(next);
    try {
      setRoot(parseTree(next));
      setError('');
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  useSharedInput('tree', open);
  const [drawing, bringIntoView] = useDrawingInView();
  const show = (next: string) => {
    open(next);
    bringIntoView();
  };

  const valuesOf = (nodes: BinaryNode[]) => nodes.map(({ value }) => value);
  const waiting =
    order === 'level-order'
      ? 'Queue (front first)'
      : method === 'recursive'
        ? 'Call stack (newest last)'
        : 'Stack (top last)';

  return (
    <ToolPanel aria-labelledby="tree-title">
      <ChoiceAnchors ids={treeOrders} />
      <h2 id="tree-title">
        Watch {order === 'inorder' ? 'an' : 'a'} {names[order].toLowerCase()} traversal
      </h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          open(source);
        }}
      >
        <InputRow>
          <label>
            Your tree (null for no child)
            <input
              value={source}
              autoCapitalize="off"
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setSource(event.target.value)}
            />
          </label>
          <button type="submit">Draw</button>
        </InputRow>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </form>
      <Choices>
        <div role="group" aria-label="Traversal order" data-orders>
          {treeOrders.map((item) => (
            <button key={item} aria-pressed={item === order} onClick={() => setOrder(item)}>
              {names[item]}
            </button>
          ))}
        </div>
        {order !== 'level-order' && (
          <div role="group" aria-label="How to write it" data-methods>
            {(['recursive', 'iterative'] as const).map((item) => (
              <button key={item} aria-pressed={item === method} onClick={() => setMethod(item)}>
                {item === 'recursive' ? 'Recursive' : 'Iterative'}
              </button>
            ))}
          </div>
        )}
      </Choices>
      <Split>
        <div>
          <Stage ref={drawing}>
            <TreeDrawing
              trees={trees}
              index={player.index}
              label={`${names[order]} traversal, with the place of each node in the output`}
            />
            <PlayerControls player={player} />
          </Stage>
          <StepText player={player}>{step.text}</StepText>
          <Lists
            items={[
              { label: waiting, values: valuesOf(step.waiting), tone: 'special' },
              {
                label: `Output (${rules[order]})`,
                values:
                  order === 'level-order'
                    ? step.levels.map((level) => `[${valuesOf(level).join(', ')}]`)
                    : valuesOf(step.output),
                tone: 'done',
              },
            ]}
          />
          <Legend
            items={{
              active: 'Current node',
              special: order === 'level-order' ? 'Waiting in the queue' : 'Waiting on the stack',
              done: 'In the output, with its place',
            }}
          />
          <h3>About this tree</h3>
          <Facts>
            <dt>Size</dt>
            <dd>
              {plural(facts.nodes, 'node')}, {facts.leaves} of them{' '}
              {facts.leaves === 1 ? 'a leaf' : 'leaves'}
            </dd>
            <dt>Height</dt>
            <dd>{plural(facts.height, 'level')}</dd>
            <dt>Balanced</dt>
            <dd>{facts.balanced}</dd>
            <dt>Complete</dt>
            <dd>{facts.complete}</dd>
            <dt>Search tree</dt>
            <dd>{facts.search}</dd>
          </Facts>
          <Buttons>
            {Object.entries(presets).map(([label, value]) => (
              <button key={label} type="button" onClick={() => show(value)}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => show(randomTree())}>
              Random tree
            </button>
            <CopyLink name="tree" value={treeToArray(root)} />
          </Buttons>
        </div>
        <CodePanel code={code} line={step.line} />
      </Split>
    </ToolPanel>
  );
}
