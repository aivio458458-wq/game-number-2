import React, {useEffect, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {MemoryLevelData} from '../types/game';

interface MemoryGameProps {
  data: MemoryLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const MemoryGame: React.FC<MemoryGameProps> = ({data, onProgress, onComplete}) => {
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const score = matched.size * 120;

  useEffect(() => {
    onProgress(matched.size, data.pairs, score);
  }, [matched.size, data.pairs, score, onProgress]);

  const handleTap = (idx: number) => {
    if (locked) return;
    if (flipped.includes(idx)) return;
    const item = data.items[idx];
    if (matched.has(item.pairId)) return;

    audioEngine.flip();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const a = data.items[nextFlipped[0]];
      const b = data.items[nextFlipped[1]];
      if (a.pairId === b.pairId) {
        setLocked(true);
        audioEngine.correct();
        window.setTimeout(() => {
          const nextMatched = new Set(matched);
          nextMatched.add(a.pairId);
          setMatched(nextMatched);
          setFlipped([]);
          setLocked(false);
          if (nextMatched.size === data.pairs) {
            const totalMoves = moves + 1;
            const ratio = data.pairs / Math.max(data.pairs, totalMoves * 0.72);
            audioEngine.complete();
            onComplete({
              stars: calculateStars(ratio, false),
              score: calculateScore(data.pairs, data.pairs, data.level, 0, Math.max(0, (data.pairs * 3 - totalMoves) * 20)),
              correctCount: data.pairs,
              streak: data.pairs,
              summaryLine: `Saari ${data.pairs} jodiyaan ${totalMoves} chaalon mein mil gayein!`,
            });
          }
        }, 420);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 gap-3 wk-animate-enter">
      <div className="flex items-center justify-between text-xs font-extrabold text-purple-800 wk-tabular">
        <span>
          Jodiyaan milein: {matched.size}/{data.pairs}
        </span>
        <span>Chaalein: {moves}</span>
      </div>

      <div
        className="flex-1 flex items-center justify-center"
      >
        <div
          className="grid gap-2.5 w-full max-w-[360px]"
          style={{gridTemplateColumns: `repeat(${data.cols}, minmax(0, 1fr))`}}
        >
          {data.items.map((card, idx) => {
            const isMatched = matched.has(card.pairId);
            const isOpen = isMatched || flipped.includes(idx);
            const isWordCard = card.subLabel === 'word';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTap(idx)}
                aria-label={isOpen ? card.face : 'Hidden memory card'}
                className={`aspect-square rounded-2xl border-b-4 flex flex-col items-center justify-center transition-transform active:scale-95 ${
                  isMatched
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                    : isOpen
                      ? 'bg-white border-purple-400 text-slate-900 shadow-md wk-animate-pop'
                      : 'bg-gradient-to-br from-violet-500 to-purple-600 border-purple-800 text-white shadow-md'
                }`}
              >
                {isOpen ? (
                  <>
                    <span
                      className={
                        isWordCard
                          ? 'text-xs sm:text-sm font-black px-1 text-center leading-tight'
                          : data.pairs >= 8
                            ? 'text-2xl font-black'
                            : 'text-3xl font-black'
                      }
                    >
                      {card.face}
                    </span>
                    {data.mode === 'picture_match' && (
                      <span className="text-[10px] font-bold text-slate-400 mt-0.5">
                        {card.label}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-2xl font-black opacity-85">?</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs font-bold text-slate-500 pb-1">
        Do cards tap kar ke kholein aur milti jodiyaan dhoondhein!
      </p>
    </div>
  );
};

export default MemoryGame;
