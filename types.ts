
export interface Node {
  id: number;
  x: number;
  y: number;
}

export type Edge = [number, number];

export interface Level {
  nodes: Node[];
  edges: Edge[];
}
