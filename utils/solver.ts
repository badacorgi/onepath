import { Level, Node } from '../types';

export const findEulerianPath = (level: Level): Node[] | null => {
  const adj: Map<number, number[]> = new Map();
  const edgeCount = level.edges.length;
  const degrees: Map<number, number> = new Map();

  level.nodes.forEach(node => {
    adj.set(node.id, []);
    degrees.set(node.id, 0);
  });

  level.edges.forEach(([u, v]) => {
    adj.get(u)!.push(v);
    adj.get(v)!.push(u);
    degrees.set(u, degrees.get(u)! + 1);
    degrees.set(v, degrees.get(v)! + 1);
  });

  let startNodeId = level.nodes[0].id;
  const oddDegreeNodes = Array.from(degrees.entries()).filter(([, degree]) => degree % 2 !== 0);

  if (oddDegreeNodes.length > 2) {
    // More than 2 odd-degree nodes means no Eulerian path exists.
    return null;
  }

  if (oddDegreeNodes.length === 2) {
    startNodeId = oddDegreeNodes[0][0];
  }

  const pathNodeIds: number[] = [];
  // Create a deep copy of the adjacency list to modify during pathfinding.
  const tempAdj: Map<number, number[]> = new Map();
  adj.forEach((neighbors, nodeId) => {
    tempAdj.set(nodeId, [...neighbors]);
  });
  
  const findPath = (u: number) => {
    // Always get the current list of neighbors, as it can be modified by recursive calls.
    while (tempAdj.get(u)!.length > 0) {
      const v = tempAdj.get(u)!.pop()!;
      
      // Remove the reverse edge (v, u) to mark it as visited
      const vNeighbors = tempAdj.get(v)!;
      const index = vNeighbors.indexOf(u);
      if (index > -1) {
        vNeighbors.splice(index, 1);
      }
      
      findPath(v);
    }
    // Add node to the path after visiting all its neighbors
    pathNodeIds.push(u);
  };
  
  findPath(startNodeId);
  
  // The path is constructed backwards, so we reverse it for the correct order.
  const finalPathNodeIds = pathNodeIds.reverse();

  // A valid Eulerian path must contain exactly one more node than the number of edges.
  if (finalPathNodeIds.length === edgeCount + 1) {
    const getNodeById = (id: number) => level.nodes.find(n => n.id === id)!;
    return finalPathNodeIds.map(getNodeById);
  }

  // If the path length is incorrect, it means no valid path was found.
  return null;
};
