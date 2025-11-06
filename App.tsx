import React, { useState, useCallback } from 'react';
import Game from './components/Game';
import { LEVELS } from './constants/levels';

const PALETTES = [
  { primary: '#22d3ee', secondary: '#34d399', hint: '#f59e0b', hintHover: '#fde047', button: '#0d9488', buttonHover: '#14b8a6', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#67e8f9', start: '#22d3ee', path: '#0e7490', complete: '#34d399' } },
  { primary: '#f472b6', secondary: '#c084fc', hint: '#f59e0b', hintHover: '#fde047', button: '#a855f7', buttonHover: '#c084fc', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#f9a8d4', start: '#f472b6', path: '#be185d', complete: '#c084fc' } },
  { primary: '#fbbf24', secondary: '#f97316', hint: '#38bdf8', hintHover: '#7dd3fc', button: '#ea580c', buttonHover: '#f97316', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#fcd34d', start: '#fbbf24', path: '#d97706', complete: '#f97316' } },
  { primary: '#818cf8', secondary: '#60a5fa', hint: '#f59e0b', hintHover: '#fde047', button: '#3b82f6', buttonHover: '#60a5fa', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#a5b4fc', start: '#818cf8', path: '#4f46e5', complete: '#60a5fa' } },
  { primary: '#4ade80', secondary: '#2dd4bf', hint: '#f59e0b', hintHover: '#fde047', button: '#14b8a6', buttonHover: '#2dd4bf', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#86efac', start: '#4ade80', path: '#16a34a', complete: '#2dd4bf' } },
  { primary: '#f87171', secondary: '#fb923c', hint: '#38bdf8', hintHover: '#7dd3fc', button: '#f97316', buttonHover: '#fb923c', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#fca5a5', start: '#f87171', path: '#dc2626', complete: '#fb923c' } },
  { primary: '#f0abfc', secondary: '#a78bfa', hint: '#f59e0b', hintHover: '#fde047', button: '#9333ea', buttonHover: '#a78bfa', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#f5d0fe', start: '#f0abfc', path: '#d946ef', complete: '#a78bfa' } },
  { primary: '#38bdf8', secondary: '#34d399', hint: '#fbbf24', hintHover: '#fcd34d', button: '#059669', buttonHover: '#10b981', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#7dd3fc', start: '#38bdf8', path: '#0369a1', complete: '#34d399' } },
  { primary: '#a3e635', secondary: '#4ade80', hint: '#f59e0b', hintHover: '#fde047', button: '#22c55e', buttonHover: '#4ade80', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#bef264', start: '#a3e635', path: '#65a30d', complete: '#4ade80' } },
  { primary: '#fde047', secondary: '#f59e0b', hint: '#38bdf8', hintHover: '#7dd3fc', button: '#f59e0b', buttonHover: '#fbbf24', baseEdge: '#475569', node: { idle: '#94a3b8', active: '#fef08a', start: '#fde047', path: '#d97706', complete: '#f59e0b' } },
];

const App: React.FC = () => {
  const [levelIndex, setLevelIndex] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'level-complete' | 'game-over'>('playing');

  const palette = PALETTES[levelIndex % PALETTES.length];
  const currentLevel = LEVELS[levelIndex];

  const handleLevelComplete = useCallback(() => {
    setTimeout(() => {
        setGameState('level-complete');
    }, 500);
  }, []);

  const handleNextLevel = () => {
    if (levelIndex < LEVELS.length - 1) {
      setLevelIndex(prev => prev + 1);
      setGameState('playing');
    } else {
      setGameState('game-over');
    }
  };

  const handlePlayAgain = () => {
    setLevelIndex(0);
    setGameState('playing');
  };

  const renderContent = () => {
    switch (gameState) {
      case 'playing':
        return <Game level={currentLevel} onComplete={handleLevelComplete} palette={palette} />;
      case 'level-complete':
        return (
          <div className="flex flex-col items-center justify-center bg-slate-800 p-8 rounded-lg shadow-xl text-center h-[500px] w-full max-w-lg">
            <h2 className="text-4xl font-bold mb-4" style={{ color: palette.primary }}>레벨 클리어!</h2>
            <p className="text-slate-300 mb-8">훌륭합니다. 다음 도전에 준비되셨나요?</p>
            <button
              onClick={handleNextLevel}
              // FIX: Cast style object to React.CSSProperties to allow for CSS custom properties.
              style={{ backgroundColor: palette.button, '--hover-color': palette.buttonHover } as React.CSSProperties}
              className="px-8 py-3 text-white font-bold rounded-lg shadow-md hover:bg-[var(--hover-color)] transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-opacity-75"
            >
              다음 레벨
            </button>
          </div>
        );
      case 'game-over':
        const finalPalette = PALETTES[(LEVELS.length -1) % PALETTES.length];
        return (
          <div className="flex flex-col items-center justify-center bg-slate-800 p-8 rounded-lg shadow-xl text-center h-[500px] w-full max-w-lg">
            <h2 className="text-4xl font-bold mb-4" style={{ color: finalPalette.secondary }}>축하합니다!</h2>
            <p className="text-slate-300 mb-8">모든 퍼즐을 마스터하셨습니다!</p>
            <button
              onClick={handlePlayAgain}
              // FIX: Cast style object to React.CSSProperties to allow for CSS custom properties.
              style={{ backgroundColor: finalPalette.button, '--hover-color': finalPalette.buttonHover } as React.CSSProperties}
              className="px-8 py-3 text-white font-bold rounded-lg shadow-md hover:bg-[var(--hover-color)] transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-opacity-75"
            >
              다시하기
            </button>
          </div>
        );
    }
  };

  return (
    <main 
        className="min-h-screen w-full flex flex-col items-center justify-center p-4 text-slate-100 font-sans"
        style={{ '--primary-color': palette.primary, '--secondary-color': palette.secondary, '--hint-color': palette.hint, '--hint-hover-color': palette.hintHover } as React.CSSProperties}
    >
      <div className="text-center mb-6">
        <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)]">
          한붓그리기 퍼즐
        </h1>
        <p className="text-slate-400 mt-2">하나의 연속된 선으로 모든 점을 연결하세요.</p>
      </div>
      
      <div className="relative w-full max-w-lg">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] rounded-lg blur opacity-50"></div>
        <div className="relative bg-slate-900 p-4 rounded-lg">
            <div className="text-center mb-4 text-2xl font-bold text-slate-300">
                레벨 {levelIndex + 1}
            </div>
            {renderContent()}
        </div>
      </div>
    </main>
  );
};

export default App;