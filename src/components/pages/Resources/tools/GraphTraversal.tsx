import * as React from 'react';
import styled from 'styled-components';
import { formatGraph, Graph, parseGraph, randomGraph } from 'utils/shared/graphInput';
import { emptySpot, layoutGraph, Point, Positions } from 'utils/shared/graphLayout';
import { GraphMethod, graphMethods, graphSteps, GraphStep, routeTo } from 'utils/shared/graphSteps';
import { Buttons, ErrorText, TableScroll, ToolPanel } from '../styles';
import ChoiceAnchors from './ChoiceAnchors';
import { graphCode } from './graphCode';
import { GraphDrawing, Selection } from './GraphDrawing';
import {
  CodePanel,
  Legend,
  Lists,
  PlayerControls,
  Split,
  StepText,
  Tone,
  useLinkedChoice,
  usePlayer,
} from './Visualizer';

const searchColors = (waiting: string): Partial<Record<Tone, string>> => ({
  special: 'Current node',
  changed: 'Just found',
  active: waiting,
  done: 'Visited',
});
const methods: Record<
  GraphMethod,
  {
    name: string;
    title: string;
    colors: Partial<Record<Tone, string>>;
    /** What the number under a node means. */
    note?: string;
    hasStart?: boolean;
    /** What a path back to the start is worth. */
    route?: string;
  }
> = {
  bfs: {
    name: 'BFS',
    title: 'Watch breadth-first search',
    colors: searchColors('In the queue'),
    note: 'its distance from the start, in edges',
    hasStart: true,
    route: 'No path has fewer edges.',
  },
  dfs: {
    name: 'DFS',
    title: 'Watch depth-first search',
    colors: { special: 'Current node', active: 'On the call stack', done: 'Finished' },
    note: 'its place in the order of visits',
    hasStart: true,
    route: 'This is the way DFS went. A shorter one may exist.',
  },
  'dfs-stack': {
    name: 'DFS (stack)',
    title: 'Watch depth-first search with a stack',
    colors: searchColors('On the stack'),
    note: 'its place in the order of visits',
    hasStart: true,
    route: 'This is the way DFS went. A shorter one may exist.',
  },
  dijkstra: {
    name: 'Dijkstra',
    title: 'Watch Dijkstra’s algorithm',
    colors: {
      special: 'Current node',
      changed: 'Distance just changed',
      active: 'In the queue',
      done: 'Distance is final',
    },
    note: 'the shortest distance found so far',
    hasStart: true,
  },
  'topological-sort': {
    name: 'Topological sort',
    title: 'Watch topological sort',
    colors: {
      special: 'Current node',
      changed: 'One less to wait for',
      active: 'Ready',
      done: 'In the order',
    },
    note: 'how many arrows into it are left',
  },
  components: {
    name: 'Components',
    title: 'Find the connected components',
    colors: {
      special: 'Current node',
      changed: 'Just found',
      active: 'On the stack',
      done: 'In a component',
    },
    note: 'its component',
  },
  cycles: {
    name: 'Cycles',
    title: 'Find a cycle',
    colors: {
      special: 'Current node',
      active: 'On the current path',
      changed: 'The cycle',
      done: 'Finished',
    },
  },
  prim: {
    name: 'Prim',
    title: 'Watch Prim’s algorithm',
    colors: { special: 'Just added', active: 'Reached by a waiting edge', done: 'In the tree' },
    hasStart: true,
  },
  kruskal: {
    name: 'Kruskal',
    title: 'Watch Kruskal’s algorithm',
    colors: { special: 'Edge being checked', done: 'In the tree' },
  },
};

/** `for` lists the algorithms worth watching on each graph. */
const examples: { name: string; text: string; directed?: boolean; for: GraphMethod[] }[] = [
  {
    name: 'Graph with a cycle',
    text: 'A B\nA C\nB D\nB E\nC E\nC F\nD G\nE G\nF H\nG H',
    for: ['bfs', 'dfs', 'dfs-stack', 'components', 'cycles'],
  },
  {
    name: 'Tree',
    text: 'A B\nA C\nB D\nB E\nC F\nC G\nE H\nE I\nG J',
    for: ['bfs', 'dfs', 'dfs-stack', 'cycles'],
  },
  {
    name: 'Grid',
    text: '1 2\n1 5\n2 3\n2 6\n3 4\n3 7\n4 8\n5 6\n5 9\n6 7\n6 10\n7 8\n7 11\n8 12\n9 10\n10 11\n11 12',
    for: ['bfs', 'dfs', 'dfs-stack', 'components', 'cycles'],
  },
  {
    name: 'Weighted graph',
    text: 'A B 7\nA C 3\nB C 2\nB D 4\nC D 9\nC E 6\nD E 1\nD F 5\nE F 8\nE G 7\nF G 3',
    for: ['dijkstra', 'prim', 'kruskal', 'bfs', 'dfs', 'dfs-stack'],
  },
  {
    name: 'Course prerequisites',
    text: 'Intro Data\nIntro Web\nData Algo\nMath Algo\nMath Stats\nAlgo AI\nStats AI\nData Apps\nWeb Apps',
    directed: true,
    for: ['topological-sort', 'cycles', 'bfs', 'dfs', 'dfs-stack'],
  },
  {
    name: 'Separate parts',
    text: 'A B\nB C\nC A\nD E\nE F\nF G\nG D\nH I',
    for: ['components', 'cycles', 'bfs', 'dfs', 'dfs-stack', 'kruskal'],
  },
];

const Methods = styled(Buttons)`
  @media (max-width: 600px) {
    gap: 8px;
    button {
      padding: 8px 10px;
      font-size: 15px;
    }
  }
`;

/** The code, then what the algorithm is holding. On a phone that comes first. */
const Side = styled.div`
  display: flex;
  flex-direction: column;
  @media (max-width: 900px) {
    > :last-child {
      order: -1;
    }
  }
`;

const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  margin: 0 0 14px;
  && label {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
  }
  && select {
    width: auto;
    margin: 0;
  }
`;

/** What someone can do with the node or edge they clicked. */
const Editor = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin: 12px 0;
  padding: 10px 14px;
  border: 1px solid ${({ theme }) => theme.color.brand};
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  > span {
    flex: 1 1 180px;
  }
  && label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  && button {
    padding: 8px 12px;
  }
`;

const Hint = styled.p`
  && {
    margin: 8px 0 0;
    font-size: 13px;
    text-align: center;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`;

const GraphText = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: 8px 24px;
  margin-top: 24px;
  && textarea {
    min-height: 230px;
    font-size: 16px;
    line-height: 1.5;
    resize: vertical;
  }
  @media (max-width: 700px) {
    grid-template-columns: minmax(0, 1fr);
    && textarea {
      min-height: 170px;
    }
  }
`;

const firstStart = ({ nodes, edges, directed }: Graph) =>
  // In a directed graph, a node with no arrows into it can reach the most.
  (directed && nodes.find((node) => edges.every(({ to }) => to !== node))) || nodes[0];

const freeName = (nodes: string[]) => {
  const isNumbered = nodes.every((node) => /^\d+$/.test(node));
  for (let at = 0; ; at++) {
    const name = isNumbered
      ? `${at + 1}`
      : `${String.fromCharCode(65 + (at % 26))}${at < 26 ? '' : Math.floor(at / 26)}`;
    if (!nodes.includes(name)) return name;
  }
};

/** The state of the drawing in words, for a screen reader. */
const describe = (graph: Graph, step: GraphStep, colors: Partial<Record<Tone, string>>) => {
  const groups = (Object.keys(colors) as Tone[]).flatMap((tone) => {
    const names = graph.nodes.filter((node) => step.nodes[node] === tone);
    return names.length ? [`${colors[tone]}: ${names.join(', ')}.`] : [];
  });
  return [
    `A graph with ${graph.nodes.length} nodes and ${graph.edges.length} edges.`,
    ...groups,
  ].join(' ');
};

const first = parseGraph(examples[0].text, false);

export default function GraphTraversal() {
  const [method, setMethod] = useLinkedChoice(graphMethods, 'bfs');
  const [example, setExample] = React.useState<string | null>(examples[0].name);
  const [text, setText] = React.useState(examples[0].text);
  const [error, setError] = React.useState('');
  const [graph, setGraph] = React.useState(first);
  const [isWeighted, setIsWeighted] = React.useState(false);
  const [positions, setPositions] = React.useState<Positions>(() => layoutGraph(first));
  // Once someone arranges the nodes, only the button arranges them again.
  const [isArranged, setIsArranged] = React.useState(false);
  const [start, setStart] = React.useState('A');
  const [target, setTarget] = React.useState('');
  const [selected, setSelected] = React.useState<Selection>(null);
  const [copied, setCopied] = React.useState('');

  const show = (
    source: string,
    {
      directed = graph.directed,
      keep = isArranged,
      isNew = false,
      from = start,
    }: { directed?: boolean; keep?: boolean; isNew?: boolean; from?: string } = {},
  ) => {
    setText(source);
    setSelected(null);
    setCopied('');
    try {
      const next = parseGraph(source, directed);
      setGraph(next);
      // Pasting a list with weights turns them on, and one without turns them off.
      if (isNew || next.hasWeights !== graph.hasWeights) setIsWeighted(next.hasWeights);
      setStart(next.nodes.includes(from) ? from : firstStart(next));
      setTarget((old) => (next.nodes.includes(old) ? old : ''));
      setIsArranged(keep && !isNew);
      setError('');
      if (!keep || isNew) {
        setPositions(layoutGraph(next));
        return;
      }
      setPositions((old) => {
        const placed: Positions = {};
        for (const node of next.nodes) if (old[node]) placed[node] = old[node];
        for (const node of next.nodes)
          if (!placed[node]) placed[node] = emptySpot(placed, next.edges);
        return placed;
      });
    } catch (failure) {
      setError((failure as Error).message);
    }
  };
  const showExample = ({ name, text: source, directed = false }: (typeof examples)[number]) => {
    show(source, { directed, isNew: true, from: '' });
    setExample(name);
  };
  /** Shows a graph that someone changed by clicking, and writes it down as a list. */
  const edit = (next: Graph) => {
    const withWeights = isWeighted || next.edges.some(({ weight }) => weight !== 1);
    show(formatGraph(next, withWeights), { keep: true });
    setExample(null);
  };

  React.useEffect(() => {
    const link = new URLSearchParams(window.location.search);
    const shared = link.get('graph');
    if (!shared) return;
    show(shared.replace(/;/g, '\n'), {
      directed: link.get('directed') === '1',
      isNew: true,
      from: link.get('start') || '',
    });
    setExample(null);
  }, []);

  // An example that doesn't suit the algorithm makes way for one that does.
  // A graph of your own always stays.
  React.useEffect(() => {
    const current = examples.find(({ name }) => name === example);
    if (current && !current.for.includes(method))
      showExample(examples.find((item) => item.for[0] === method || item.for.includes(method))!);
  }, [method]);

  const shown = React.useMemo(
    () =>
      isWeighted ? graph : { ...graph, edges: graph.edges.map((edge) => ({ ...edge, weight: 1 })) },
    [graph, isWeighted],
  );
  const steps = React.useMemo(() => graphSteps(shown, method, start), [shown, method, start]);
  const player = usePlayer(steps);
  const step = steps[player.index];
  const { title, colors, note, hasStart, route: routeNote } = methods[method];
  // Some algorithms only work with arrows, and some only without.
  const doesNotFit = !step.line;
  const canRoute = method === 'bfs' || method.startsWith('dfs') || method === 'dijkstra';
  const route = canRoute && target ? routeTo(target, start, step.cameFrom) : [];

  const pickNode = (node: string) => {
    if (!selected || !('node' in selected)) return setSelected({ node });
    const from = selected.node;
    if (from === node) return setSelected(null);
    const at = graph.edges.findIndex(
      (edge) =>
        (edge.from === from && edge.to === node) ||
        (!graph.directed && edge.from === node && edge.to === from),
    );
    if (at >= 0) return setSelected({ edge: at });
    edit({ ...graph, edges: [...graph.edges, { from, to: node, weight: 1 }] });
    // The new edge is last. Leave it selected, so its weight can be typed right away.
    setSelected({ edge: graph.edges.length });
  };
  const setWeight = (edge: number, value: string) => {
    if (!/^\d{1,3}$/.test(value)) return;
    const weight = Number(value);
    edit({
      ...graph,
      edges: graph.edges.map((old, at) => (at === edge ? { ...old, weight } : old)),
    });
    setIsWeighted(true);
    setSelected({ edge });
  };
  const copyLink = () => {
    const link = new URLSearchParams({ graph: text.trim().replace(/\s*\n\s*/g, ';'), start });
    if (graph.directed) link.set('directed', '1');
    const url = `${window.location.pathname}?${link}#${method}`;
    window.history.replaceState(window.history.state, '', url);
    const done = () => setCopied('Link copied. It opens this graph with this algorithm.');
    const failed = () => setCopied('The link is in the address bar. Copy it from there.');
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).then(done, failed);
    else failed();
  };

  const edge = selected && 'edge' in selected ? graph.edges[selected.edge] : undefined;
  const picked = selected && 'node' in selected ? selected.node : undefined;
  const cost = method === 'dijkstra' && route.length ? step.labels[target] : route.length - 1;

  return (
    <ToolPanel aria-labelledby="graph-title">
      <ChoiceAnchors ids={graphMethods} />
      <h2 id="graph-title">{title}</h2>
      <Methods role="group" aria-label="Graph algorithm">
        {graphMethods.map((item) => (
          <button key={item} aria-pressed={item === method} onClick={() => setMethod(item)}>
            {methods[item].name}
          </button>
        ))}
      </Methods>
      <Split>
        <div>
          {hasStart && (
            <Choices>
              <label>
                Start
                <select value={start} onChange={(event) => setStart(event.target.value)}>
                  {graph.nodes.map((node) => (
                    <option key={node}>{node}</option>
                  ))}
                </select>
              </label>
              {canRoute && (
                <label>
                  Show the path to
                  <select value={target} onChange={(event) => setTarget(event.target.value)}>
                    <option value="">–</option>
                    {graph.nodes.map((node) => (
                      <option key={node}>{node}</option>
                    ))}
                  </select>
                </label>
              )}
            </Choices>
          )}
          <GraphDrawing
            graph={graph}
            positions={positions}
            step={step}
            route={route}
            showWeights={isWeighted}
            selected={selected}
            label={describe(graph, step, colors)}
            onMove={(node: string, to: Point) => {
              setIsArranged(true);
              setPositions((old) => ({ ...old, [node]: to }));
            }}
            onPickNode={pickNode}
            onPickEdge={(at) => setSelected({ edge: at })}
          />
          {picked && (
            <Editor>
              <span>
                <strong>{picked}</strong> is selected. Click another node to connect them.
              </span>
              {hasStart && picked !== start && (
                <button type="button" onClick={() => setStart(picked)}>
                  Start here
                </button>
              )}
              {graph.nodes.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    edit({
                      ...graph,
                      nodes: graph.nodes.filter((node) => node !== picked),
                      edges: graph.edges.filter(({ from, to }) => from !== picked && to !== picked),
                    })
                  }
                >
                  Remove {picked}
                </button>
              )}
              <button type="button" onClick={() => setSelected(null)}>
                Cancel
              </button>
            </Editor>
          )}
          {edge && selected && 'edge' in selected && (
            <Editor>
              <span>
                Edge from <strong>{edge.from}</strong> to <strong>{edge.to}</strong>
              </span>
              <label>
                Weight
                <input
                  key={selected.edge}
                  style={{ width: 72, margin: 0 }}
                  inputMode="numeric"
                  maxLength={3}
                  defaultValue={edge.weight}
                  onChange={(event) => setWeight(selected.edge, event.target.value)}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  edit({ ...graph, edges: graph.edges.filter((_, at) => at !== selected.edge) })
                }
              >
                Remove edge
              </button>
              <button type="button" onClick={() => setSelected(null)}>
                Done
              </button>
            </Editor>
          )}
          {!selected && (
            <Hint>
              Drag a node to move it. Click two nodes to connect them, or an edge to change it.
            </Hint>
          )}
          <PlayerControls player={player} />
          <StepText player={player}>{step.text}</StepText>
          {doesNotFit && (
            <Buttons>
              <button type="button" onClick={() => show(text, { directed: !graph.directed })}>
                {graph.directed ? 'Remove the arrows' : 'Add arrows to the edges'}
              </button>
            </Buttons>
          )}
          {canRoute && target && (
            <p>
              {route.length
                ? `Path from ${start} to ${target}: ${route.join(' → ')}. ${
                    method === 'dijkstra' ? `Distance: ${cost}.` : `Edges: ${cost}.`
                  } ${
                    routeNote ||
                    (step.lists[1].values.includes(target)
                      ? 'It’s final.'
                      : 'It could still change.')
                  }`
                : `No path from ${start} to ${target} has been found ${
                    player.index === steps.length - 1 ? '' : 'yet'
                  }`.trim() + '.'}
            </p>
          )}
          {!doesNotFit && <Legend items={colors} />}
          {note && !doesNotFit && <p>The small number under a node is {note}.</p>}
        </div>
        <Side>
          <CodePanel
            code={graphCode[method === 'cycles' && !graph.directed ? 'cycles-undirected' : method]}
            line={step.line}
          />
          <div>
            <Lists items={step.lists} />
            {step.table && (
              <TableScroll>
                <table>
                  <thead>
                    <tr>
                      {step.table.head.map((name) => (
                        <th key={name}>{name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {step.table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((value, at) => (
                          <td key={at}>{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScroll>
            )}
          </div>
        </Side>
      </Split>
      <GraphText>
        <label>
          Your graph
          <textarea
            value={text}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(event) => {
              setExample(null);
              show(event.target.value);
            }}
          />
        </label>
        <div>
          <p>
            Put one edge on each line: <code>A B</code>, or <code>A B 4</code> with a weight. An
            adjacency list such as <code>A: B C</code> works too, and so does a list from your code,
            such as <code>[[0, 1], [1, 2]]</code>.
          </p>
          {error && <ErrorText role="alert">{error}</ErrorText>}
          <Choices>
            <label>
              <input
                type="checkbox"
                checked={graph.directed}
                onChange={(event) => show(text, { directed: event.target.checked })}
              />
              Directed
            </label>
            <label>
              <input
                type="checkbox"
                checked={isWeighted}
                onChange={(event) => setIsWeighted(event.target.checked)}
              />
              Weighted
            </label>
          </Choices>
          <Buttons role="group" aria-label="Examples">
            {examples.map((item) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={item.name === example}
                onClick={() => showExample(item)}
              >
                {item.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                show(randomGraph(), { isNew: true, from: '' });
                setExample(null);
              }}
            >
              Random
            </button>
          </Buttons>
          <Buttons role="group" aria-label="Drawing">
            <button
              type="button"
              onClick={() => edit({ ...graph, nodes: [...graph.nodes, freeName(graph.nodes)] })}
            >
              Add a node
            </button>
            <button
              type="button"
              onClick={() => {
                setIsArranged(false);
                setPositions(layoutGraph(graph));
              }}
            >
              Tidy up
            </button>
            <button type="button" onClick={copyLink}>
              Copy a link to this graph
            </button>
          </Buttons>
          {copied && <p role="status">{copied}</p>}
        </div>
      </GraphText>
    </ToolPanel>
  );
}
