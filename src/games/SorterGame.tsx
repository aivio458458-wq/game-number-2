import {Lightbulb} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {SorterLevelData} from '../types/game';

interface SorterGameProps {
  data: SorterLevelData;
  hintsAlwaysVisible: boolean;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const SorterGame: React.FC<SorterGameProps> = ({
  data,
  hintsAlwaysVisible,
  onProgress,
  onComplete,
}) => {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'right' | 'wrong'>('none');
  const [showHint, setShowHint] = useState(hintsAlwaysVisible);
  const [usedHint, setUsedHint] = useState(false);

  const total = data.items.length;
  const item = data.items[idx];
  const score = correct * 100;

  useEffect(() => {
    onProgress(idx + 1, total, score);
  }, [idx, total, score, onProgress]);

  const sortInto = (categoryIndex: number) => {
    if (!item || feedback !== 'none') return;
    const isRight = item.categoryIndex === categoryIndex;
    const nextCorrect = isRight ? correct + 1 : correct;
    const nextStreak = isRight ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    setCorrect(nextCorrect);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setFeedback(isRight ? 'right' : 'wrong');
    if (isRight) audioEngine.correct();
    else audioEngine.wrong();

    window.setTimeout(() => {
      if (idx + 1 >= total) {
        audioEngine.complete();
        onComplete({
          stars: calculateStars(nextCorrect / total, usedHint),
          score: calculateScore(nextCorrect, total, data.level, nextBest),
          correctCount: nextCorrect,
          streak: nextBest,
          summaryLine: `Aap ne ${total} mein se ${nextCorrect} cheezein bilkul sahi jagah rakhein!`,
        });
      } else {
        setIdx((v) => v + 1);
        setFeedback('none');
      }
    }, 550);
  };

  if (!item) return null;

  return (
    <div className="flex-1 flex flex-col justify-between p-4 gap-4 wk-animate-enter">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-amber-800 wk-tabular">
          Cheez {idx + 1} / {total}
        </span>
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            setShowHint(true);
            setUsedHint(true);
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 min-h-[34px]"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Ishara</span>
        </button>
      </div>

      <div className="text-center">
        <h2 className="text-lg font-black text-slate-900">{data.prompt}</h2>
        {showHint && (
          <p className="mt-1 text-xs font-bold text-amber-800">{data.hint}</p>
        )}
      </div>

      {/* Active Item Card */}
      <div className="flex items-center justify-center">
        <div
          className={`w-44 h-44 rounded-3xl bg-white border-4 flex flex-col items-center justify-center shadow-lg transition-transform ${
            feedback === 'right'
              ? 'border-emerald-400 scale-105 wk-animate-pop'
              : feedback === 'wrong'
                ? 'border-rose-400 wk-animate-shake'
                : 'border-amber-200'
          }`}
        >
          <span className="text-6xl leading-none">{item.emoji}</span>
          <span className="mt-3 text-lg font-black text-slate-900">{item.label}</span>
          {feedback === 'right' && (
            <span className="mt-1 text-xs font-extrabold text-emerald-700">Bilkul sahi!</span>
          )}
          {feedback === 'wrong' && (
            <span className="mt-1 text-xs font-extrabold text-rose-600">Arrey, doosri tokri!</span>
          )}
        </div>
      </div>

      {/* Two Big Sorting Baskets */}
      <div className="grid grid-cols-2 gap-3 pb-2">
        {data.categories.map((cat, cIdx) => (
          <button
            key={cat}
            type="button"
            disabled={feedback !== 'none'}
            onClick={() => sortInto(cIdx)}
            className={`wk-btn-3d min-h-[82px] rounded-3xl text-white font-black text-base flex flex-col items-center justify-center px-3 ${
              cIdx === 0 ? 'bg-sky-500' : 'bg-amber-500'
            }`}
            style={{['--wk-btn-shadow' as string]: cIdx === 0 ? '#0369A1' : '#B45309'}}
          >
            <span className="text-2xl mb-1">{cIdx === 0 ? '🧺' : '🪣'}</span>
            <span className="text-center leading-tight">{cat}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SorterGame;
