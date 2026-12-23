import {CheckCircle2} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {SpotDiffLevelData} from '../types/game';

interface SpotDiffGameProps {
  data: SpotDiffLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const SpotDiffGame: React.FC<SpotDiffGameProps> = ({
  data,
  onProgress,
  onComplete,
}) => {
  const [found, setFound] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState(0);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  useEffect(() => {
    onProgress(found.size, data.diffCount, found.size * 150);
  }, [found.size, data.diffCount, onProgress]);

  const handleTap = (id: string, isDiff: boolean) => {
    if (found.has(id)) return;
    if (isDiff) {
      audioEngine.correct();
      const next = new Set(found);
      next.add(id);
      setFound(next);
      if (next.size === data.diffCount) {
        audioEngine.complete();
        const acc = Math.max(0.5, 1 - misses * 0.12);
        window.setTimeout(() => {
          onComplete({
            stars: calculateStars(acc, false),
            score: calculateScore(data.diffCount, data.diffCount, data.level, data.diffCount, Math.max(0, 120 - misses * 20)),
            correctCount: data.diffCount,
            streak: data.diffCount,
            summaryLine: `${data.sceneTitle} mein saare ${data.diffCount} farq mil gaye!`,
          });
        }, 420);
      }
    } else {
      audioEngine.wrong();
      setMisses((m) => m + 1);
      setWrongFlash(id);
      window.setTimeout(() => setWrongFlash(null), 400);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-3.5 gap-2.5 wk-animate-enter">
      <div className="flex items-center justify-between text-xs font-extrabold text-pink-800 wk-tabular">
        <span>{data.sceneTitle}</span>
        <span>
          Mile: {found.size}/{data.diffCount}
        </span>
      </div>

      {/* Original Scene (Top) */}
      <div className="flex-1 flex flex-col min-h-0">
        <span className="text-[11px] font-bold text-slate-500 mb-1">Asli tasveer</span>
        <div
          style={{background: data.bgTint}}
          className="relative flex-1 min-h-[160px] rounded-3xl border-4 border-white shadow-md overflow-hidden"
        >
          {data.items.map((it) => (
            <div
              key={`top-${it.id}`}
              style={{
                left: `${it.x}%`,
                top: `${it.y}%`,
                fontSize: `${it.size}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute select-none pointer-events-none leading-none"
            >
              {it.baseEmoji}
            </div>
          ))}
        </div>
      </div>

      {/* Spot-the-Difference Scene (Bottom) */}
      <div className="flex-1 flex flex-col min-h-0">
        <span className="text-[11px] font-bold text-pink-700 mb-1">
          Neeche di gayi {data.diffCount} mukhtalif cheezein tap karein
        </span>
        <div
          style={{background: data.bgTint}}
          className="relative flex-1 min-h-[160px] rounded-3xl border-4 border-pink-300 shadow-md overflow-hidden"
        >
          {data.items.map((it) => {
            const isFound = found.has(it.id);
            const isWrong = wrongFlash === it.id;
            return (
              <button
                key={`bot-${it.id}`}
                type="button"
                onClick={() => handleTap(it.id, it.isDiff)}
                aria-label={`Scene object ${it.altEmoji}`}
                style={{
                  left: `${it.x}%`,
                  top: `${it.y}%`,
                  fontSize: `${it.size}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute w-12 h-12 rounded-full flex items-center justify-center leading-none transition-transform active:scale-90 ${
                  isFound
                    ? 'bg-emerald-400/35 ring-4 ring-emerald-500'
                    : isWrong
                      ? 'bg-rose-400/40 ring-4 ring-rose-500 wk-animate-shake'
                      : 'hover:bg-white/25'
                }`}
              >
                <span>{it.altEmoji}</span>
                {isFound && (
                  <CheckCircle2 className="absolute -top-1 -right-1 w-4 h-4 text-emerald-700 bg-white rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SpotDiffGame;
