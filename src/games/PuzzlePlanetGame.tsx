import React, {useEffect, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {SlidingPuzzleLevelData} from '../types/game';

interface PuzzlePlanetGameProps {
  data: SlidingPuzzleLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const PuzzlePlanetGame: React.FC<PuzzlePlanetGameProps> = ({
  data,
  onProgress,
  onComplete,
}) => {
  const [tiles, setTiles] = useState<number[]>(() => [...data.tiles]);
  const [moves, setMoves] = useState(0);
  const total = data.size * data.size;

  const correctPositions = tiles.filter(
    (val, idx) => val !== 0 && val === idx + 1
  ).length;

  useEffect(() => {
    onProgress(correctPositions, total - 1, correctPositions * 50);
  }, [correctPositions, total, onProgress]);

  const handleTap = (idx: number) => {
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(idx / data.size);
    const c1 = idx % data.size;
    const r2 = Math.floor(blank / data.size);
    const c2 = blank % data.size;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    audioEngine.tap();
    const next = [...tiles];
    [next[blank], next[idx]] = [next[idx], next[blank]];
    setTiles(next);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const solved = next.every((val, i) => val === (i + 1) % total);
    if (solved) {
      audioEngine.complete();
      const stars = nextMoves <= data.targetMoves ? 3 : nextMoves <= data.targetMoves * 1.5 ? 2 : 1;
      window.setTimeout(() => {
        onComplete({
          stars: calculateStars(stars / 3, false),
          score: calculateScore(total - 1, total - 1, data.level, 0, Math.max(40, (data.targetMoves - nextMoves) * 15)),
          correctCount: total - 1,
          streak: total - 1,
          summaryLine: `Puzzle ${nextMoves} chaalon mein hal ho gaya!`,
        });
      }, 300);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-4 gap-3 wk-animate-enter">
      <div className="w-full flex items-center justify-between text-xs font-extrabold text-indigo-800 wk-tabular">
        <span>Sahi jagah: {correctPositions}/{total - 1}</span>
        <span>Chaalein: {moves}</span>
      </div>

      <div className="text-center">
        <p className="text-sm font-extrabold text-slate-700">
          Tiles ko 1 se {total - 1} tak tarteeb dein
        </p>
      </div>

      <div
        className="grid gap-2.5 p-3 rounded-3xl bg-indigo-100 border-4 border-white shadow-lg w-full max-w-[330px]"
        style={{gridTemplateColumns: `repeat(${data.size}, minmax(0, 1fr))`}}
      >
        {tiles.map((val, idx) => {
          const isBlank = val === 0;
          const isRightSpot = !isBlank && val === idx + 1;
          return (
            <button
              key={idx}
              type="button"
              disabled={isBlank}
              onClick={() => handleTap(idx)}
              aria-label={isBlank ? 'Empty space' : `Tile ${val}`}
              className={`aspect-square rounded-2xl text-2xl font-black flex items-center justify-center transition-transform active:scale-95 wk-tabular ${
                isBlank
                  ? 'bg-indigo-200/40'
                  : isRightSpot
                    ? 'bg-emerald-500 text-white border-b-4 border-emerald-700 shadow-sm'
                    : 'bg-white text-indigo-900 border-b-4 border-indigo-300 shadow-sm'
              }`}
            >
              {isBlank ? '' : val}
            </button>
          );
        })}
      </div>

      <p className="text-xs font-bold text-slate-500 text-center pb-1">
        Hare tiles apni bilkul sahi jagah par hain!
      </p>
    </div>
  );
};

export default PuzzlePlanetGame;
