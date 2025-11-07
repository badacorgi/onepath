
import { Level, Node, Edge } from '../types';

const WIDTH = 400;
const HEIGHT = 400;
const PADDING = 50;
const MIN_NODE_DISTANCE = 60;

// Helper to calculate distance between two nodes
const getDistance = (n1: { x: number; y: number }, n2: { x: number; y: number }): number => {
  return Math.sqrt(Math.pow(n1.x - n2.x, 2) + Math.pow(n1.y - n2.y, 2));
};

// Place nodes randomly within bounds, ensuring a minimum distance
const placeNodes = (count: number): Node[] => {
  const nodes: Node[] = [];
  let attempts = 0;
  while (nodes.length < count && attempts < 1000) {
    const newNode: Omit<Node, 'id'> = {
      x: PADDING + Math.random() * (WIDTH - PADDING * 2),
      y: PADDING + Math.random() * (HEIGHT - PADDING * 2),
    };

    let isTooClose = false;
    for (const node of nodes) {
      if (getDistance(node, newNode) < MIN_NODE_DISTANCE) {
        isTooClose = true;
        break;
      }
    }

    if (!isTooClose) {
      nodes.push({ id: nodes.length + 1, ...newNode });
    }
    attempts++;
  }
  // If we failed to place all nodes, just return what we have.
  return nodes;
};


export const generateLevel = (levelNumber: number): Level => {
  // Increase difficulty based on level number
  const predefinedLevelsCount = 11;
  const adjustedLevel = levelNumber - predefinedLevelsCount;

  const numNodes = Math.min(12, 4 + adjustedLevel);
  const extraEdges = Math.min(Math.floor(numNodes * 1.5), 1 + Math.floor(adjustedLevel / 2));

  const nodes = placeNodes(numNodes);
  if (nodes.length < 3) { // Fallback for very low node counts
      return { nodes: [{id: 1, x:100, y:200}, {id: 2, x: 300, y: 200}], edges: [[1,2]] };
  }

  const edges: Edge[] = [];
  const adj = new Map<number, number[]>(nodes.map(n => [n.id, []]));
  const hasEdge = (u: number, v: number) => adj.get(u)?.includes(v);

  const addEdge = (u: number, v: number) => {
    if (u === v || hasEdge(u, v)) return false;
    edges.push([u, v]);
    adj.get(u)!.push(v);
    adj.get(v)!.push(u);
    return true;
  };
  
  // 1. Create a spanning tree to ensure connectivity
  const connected = new Set<number>([nodes[0].id]);
  const unconnected = new Set<number>(nodes.slice(1).map(n => n.id));

  while(unconnected.size > 0) {
      const u = Array.from(connected)[Math.floor(Math.random() * connected.size)];
      const v = Array.from(unconnected)[Math.floor(Math.random() * unconnected.size)];
      if (addEdge(u, v)) {
          connected.add(v);
          unconnected.delete(v);
      }
  }

  // 2. Add extra edges to increase complexity
  let addedExtra = 0;
  let attempts = 0;
  while(addedExtra < extraEdges && attempts < 100) {
      const u = nodes[Math.floor(Math.random() * nodes.length)].id;
      const v = nodes[Math.floor(Math.random() * nodes.length)].id;
      if (addEdge(u, v)) {
          addedExtra++;
      }
      attempts++;
  }

  // 3. Ensure the graph has an Eulerian path (0 or 2 odd-degree nodes)
  const degrees = new Map<number, number>();
  nodes.forEach(n => degrees.set(n.id, adj.get(n.id)!.length));

  const oddDegreeNodes: number[] = [];
  degrees.forEach((degree, nodeId) => {
    if (degree % 2 !== 0) {
      oddDegreeNodes.push(nodeId);
    }
  });

  // Pair up and connect odd-degree nodes until 0 or 2 are left
  for (let i = 0; i < oddDegreeNodes.length - 1; i += 2) {
      const u = oddDegreeNodes[i];
      const v = oddDegreeNodes[i+1];
      addEdge(u, v);
  }

  return { nodes, edges };
};