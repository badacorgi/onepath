import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Level, Node } from '../types';
import { findEulerianPath } from '../utils/solver';

interface Palette {
    primary: string;
    secondary: string;
    hint: string;
    hintHover: string;
    baseEdge: string;
    node: {
        idle: string;
        active: string;
        start: string;
        path: string;
        complete: string;
    }
}
interface GameProps {
  level: Level;
  onComplete: () => void;
  palette: Palette;
}

const NODE_RADIUS = 18;
const HIT_RADIUS = 28;

const getEdgeKey = (n1: number, n2: number): string => [n1, n2].sort().join('-');

const Game: React.FC<GameProps> = ({ level, onComplete, palette }) => {
  const [path, setPath] = useState<Node[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [solutionPath, setSolutionPath] = useState<Node[] | null>(null);
  // Fix: Explicitly type the Set generic to string. This prevents TypeScript from inferring
  // the state as `Set<unknown>` when initialized with an empty Set, which would cause a
  // runtime error when trying to call string methods on its elements.
  const [hintEdgesToShow, setHintEdgesToShow] = useState(new Set<string>());

  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setPath([]);
    setIsDrawing(false);
    setMousePosition(null);
    setHintsRemaining(3);
    setSolutionPath(null);
    // Fix: Ensure the hint edges are reset with a correctly typed Set of strings.
    setHintEdgesToShow(new Set<string>());
  }, [level]);

  const visitedEdges = useMemo(() => {
    const edges = new Set<string>();
    if (path.length < 2) return edges;
    for (let i = 0; i < path.length - 1; i++) {
      edges.add(getEdgeKey(path[i].id, path[i + 1].id));
    }
    return edges;
  }, [path]);
  
  const isLevelComplete = useMemo(() => {
    if (isDrawing || path.length === 0) return false;

    const allLevelEdges = new Set(level.edges.map(edge => getEdgeKey(edge[0], edge[1])));
    if (visitedEdges.size !== allLevelEdges.size) return false;

    for (const edgeKey of allLevelEdges) {
        if (!visitedEdges.has(edgeKey)) return false;
    }
    
    return true;

  }, [isDrawing, path.length, visitedEdges, level.edges]);

  useEffect(() => {
    if (isLevelComplete) {
      onComplete();
    }
  }, [isLevelComplete, onComplete]);

  const resetLevel = useCallback(() => {
    setPath([]);
    setIsDrawing(false);
    setMousePosition(null);
  }, []);

  const handleHint = () => {
    if (hintsRemaining <= 0 || isLevelComplete) return;

    let currentSolution = solutionPath;
    if (!currentSolution) {
      const solvedPath = findEulerianPath(level);
      if (solvedPath) {
        setSolutionPath(solvedPath);
        currentSolution = solvedPath;
      } else {
        console.error("Solver could not find a path.");
        return;
      }
    }

    if (!currentSolution) return;

    const hintsUsed = 3 - hintsRemaining;
    const edgesToRevealCount = (hintsUsed + 1) * 2; 

    const newHintEdges = new Set<string>();
    for (let i = 0; i < Math.min(edgesToRevealCount, currentSolution.length - 1); i++) {
      newHintEdges.add(getEdgeKey(currentSolution[i].id, currentSolution[i+1].id));
    }
    
    setHintEdgesToShow(newHintEdges);
    setHintsRemaining(prev => prev - 1);
  };
  
  const getSVGPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const ctm = svg.getScreenCTM();
    if (ctm) {
        const svgPoint = point.matrixTransform(ctm.inverse());
        return { x: svgPoint.x, y: svgPoint.y };
    }
    return null;
  }

  const handleInteractionStart = (node: Node, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (isDrawing || isLevelComplete) return;
    setIsDrawing(true);
    setPath([node]);
  };

  const handleInteractionMoveToNode = (node: Node) => {
    if (!isDrawing || path.length === 0) return;

    const lastNode = path[path.length - 1];
    if (node.id === lastNode.id) return;

    const isAdjacent = level.edges.some(edge =>
      (edge[0] === lastNode.id && edge[1] === node.id) ||
      (edge[1] === lastNode.id && edge[0] === node.id)
    );
    const edgeKey = getEdgeKey(lastNode.id, node.id);

    if (isAdjacent && !visitedEdges.has(edgeKey)) {
      setPath(prevPath => [...prevPath, node]);
    }
  };

  const handleSvgInteractionMove = (e: React.MouseEvent<SVGSVGElement> | React.TouchEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const point = getSVGPoint(clientX, clientY);
    if(point) {
        setMousePosition(point);
    }
  };

  const handleInteractionEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(false);
    setMousePosition(null);
  };

  const getNodeById = (id: number): Node | undefined => level.nodes.find(n => n.id === id);

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        ref={svgRef}
        viewBox="0 0 400 400"
        className="w-full h-auto touch-none bg-slate-800 rounded-lg"
        onMouseMove={handleSvgInteractionMove}
        onMouseUp={handleInteractionEnd}
        onMouseLeave={handleInteractionEnd}
        onTouchMove={handleSvgInteractionMove}
        onTouchEnd={handleInteractionEnd}
        onTouchCancel={handleInteractionEnd}
      >
        <g>
          {level.edges.map((edge, index) => {
            const n1 = getNodeById(edge[0]);
            const n2 = getNodeById(edge[1]);
            if (!n1 || !n2) return null;
            const edgeKey = getEdgeKey(n1.id, n2.id);
            const isVisited = visitedEdges.has(edgeKey);
            return (
              <line
                key={index}
                x1={n1.x}
                y1={n1.y}
                x2={n2.x}
                y2={n2.y}
                stroke={isVisited ? "transparent" : palette.baseEdge}
                strokeWidth="8"
                strokeLinecap="round"
              />
            );
          })}

          {Array.from(hintEdgesToShow).map(edgeKey => {
            const [id1, id2] = edgeKey.split('-').map(Number);
            const n1 = getNodeById(id1);
            const n2 = getNodeById(id2);
            if (!n1 || !n2) return null;
            return (
              <line
                key={`hint-${edgeKey}`}
                x1={n1.x}
                y1={n1.y}
                x2={n2.x}
                y2={n2.y}
                stroke={palette.hint}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="12 6"
                className="opacity-80 pointer-events-none"
              />
            );
          })}

          {path.length > 1 &&
            path.slice(1).map((node, index) => {
              const prevNode = path[index];
              return (
                <line
                  key={`path-${index}`}
                  x1={prevNode.x}
                  y1={prevNode.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={palette.primary}
                  className={isLevelComplete ? 'animate-pulse' : ''}
                  strokeWidth="16"
                  strokeLinecap="round"
                />
              );
            })}
          
          {isDrawing && mousePosition && path.length > 0 && (
            <line
                x1={path[path.length - 1].x}
                y1={path[path.length - 1].y}
                x2={mousePosition.x}
                y2={mousePosition.y}
                stroke={palette.primary}
                strokeWidth="8"
                strokeDasharray="6 6"
                strokeLinecap="round"
                style={{ opacity: 0.7 }}
            />
          )}

          {level.nodes.map(node => {
            const isPathStart = path.length > 0 && path[0].id === node.id;
            const isPathEnd = path.length > 0 && path[path.length - 1].id === node.id;
            const isInPath = path.some(p => p.id === node.id);
            
            let fillColor = palette.node.idle;
            if (isLevelComplete) {
                fillColor = palette.node.complete;
            } else if (isDrawing && isPathEnd) {
                fillColor = palette.node.active;
            } else if (isPathStart) {
                fillColor = palette.node.start;
            } else if (isInPath) {
                fillColor = palette.node.path;
            }

            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseDown={(e) => handleInteractionStart(node, e)}
                onMouseEnter={() => handleInteractionMoveToNode(node)}
                onTouchStart={(e) => handleInteractionStart(node, e)}
                onTouchMove={(e) => {
                    e.preventDefault();
                    const touch = e.touches[0];
                    const element = document.elementFromPoint(touch.clientX, touch.clientY);
                    if(element && element.id === `node-hit-${node.id}`){
                        handleInteractionMoveToNode(node);
                    }
                }}
              >
                <circle id={`node-hit-${node.id}`} cx={node.x} cy={node.y} r={HIT_RADIUS} fill="transparent" />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_RADIUS}
                  fill={fillColor}
                  className="transition-all duration-200"
                  stroke="#1e293b"
                  strokeWidth="5"
                />
              </g>
            );
          })}
        </g>
      </svg>
      <div className="mt-6 w-full flex justify-center items-center gap-4">
        <button
          onClick={handleHint}
          disabled={hintsRemaining <= 0 || isLevelComplete}
          className="px-6 py-3 bg-[var(--hint-color)] hover:bg-[var(--hint-hover-color)] text-white font-bold rounded-lg shadow-md transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-opacity-75 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path d="M12 2.25a.75.75 0 01.75.75v.518c.95.15 1.84.46 2.66.862a.75.75 0 01.44 1.22l-1.037 1.63c-.22.345-.11.81.24 1.036.35.226.74.39 1.15.5.41.11.69.51.69.94v1.36c0 .42-.27.8-.66 1.02a11.106 11.106 0 01-2.92 1.347.75.75 0 01-.78-.138l-1.037-1.037a.75.75 0 00-1.06 0l-1.037 1.037a.75.75 0 01-.78.138A11.106 11.106 0 014.01 13.6c-.39-.22-.66-.6-.66-1.02v-1.36c0-.43.28-.83.69-.94.41-.11.8-.274 1.15-.5.35-.226.46-.69.24-1.036L4.4 7.6a.75.75 0 01.44-1.22c.82-.403 1.71-.713 2.66-.862V3a.75.75 0 01.75-.75zM10.5 18a1.5 1.5 0 103 0h-3z" />
            <path d="M12 21a.75.75 0 01.75.75v.01a.75.75 0 01-1.5 0V21.75a.75.75 0 01.75-.75z" />
          </svg>
          힌트 표시 ({hintsRemaining})
        </button>
        <button
          onClick={resetLevel}
          disabled={isLevelComplete}
          className="px-8 py-3 bg-slate-700 text-white font-bold rounded-lg shadow-md hover:bg-slate-600 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75"
        >
          초기화
        </button>
      </div>
    </div>
  );
};

export default Game;