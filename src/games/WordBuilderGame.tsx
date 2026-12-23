import {Delete, Lightbulb} from 'lucide-react';
import React, {useEffect, useMemo, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {WordBuilderLevelData} from '../types/game';

interface WordBuilderGameProps {
  data: WordBuilderLevelData;
  hintsAlwaysVisible: boolean;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const WordBuilderGame: React.FC<WordBuilderGameProps> = ({
  data,
  hintsAlwaysVisible,
  onProgress,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedSlots, setPickedSlots] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(hintsAlwaysVisible);
  const [usedHint, setUsedHint] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'good' | 'try'>('none');
  const [score, setScore] = useState(0);

  const total = data.rounds.length;
  const round = data.rounds[roundIdx];

  useEffect(() => {
    setShowHint(hintsAlwaysVisible);
    setPickedSlots([]);
    setFeedback('none');
  }, [roundIdx, hintsAlwaysVisible]);

  useEffect(() => {
    onProgress(roundIdx + 1, total, score);
  }, [roundIdx, total, score, onProgress]);

  const currentLetters = useMemo(
    () => pickedSlots.map((tileIdx) => round.scrambled[tileIdx]),
    [pickedSlots, round]
  );

  const checkWord = (nextPicked: number[]) => {
    const built = nextPicked.map((i) => round.scrambled[i]).join('');
    if (built.length < round.word.length) return;
    if (built === round.word) {
      audioEngine.correct();
      setFeedback('good');
      const nextScore = score + 140;
      setScore(nextScore);
      window.setTimeout(() => {
        if (roundIdx + 1 >= total) {
          const acc = Math.max(0.4, 1 - mistakes * 0.14);
          audioEngine.complete();
          onComplete({
            stars: calculateStars(acc, usedHint),
            score: calculateScore(total, total, data.level, Math.max(0, total - mistakes), 0),
            correctCount: total,
            streak: total,
            summaryLine: `Aap ne saare ${total} alfaaz bilkul sahi banaye!`,
          });
        } else {
          setRoundIdx((v) => v + 1);
        }
      }, 850);
    } else {
      audioEngine.wrong();
      setMistakes((m) => m + 1);
      setFeedback('try');
      window.setTimeout(() => {
        setPickedSlots([]);
        setFeedback('none');
      }, 700);
    }
  };

  const tapTile = (tileIdx: number) => {
    if (feedback !== 'none') return;
    if (pickedSlots.includes(tileIdx)) return;
    if (pickedSlots.length >= round.word.length) return;
    audioEngine.tap();
    const next = [...pickedSlots, tileIdx];
    setPickedSlots(next);
    checkWord(next);
  };

  const handleUndo = () => {
    if (feedback !== 'none' || pickedSlots.length === 0) return;
    audioEngine.tap();
    setPickedSlots((prev) => prev.slice(0, -1));
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 gap-4 wk-animate-enter">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-rose-700 wk-tabular">
          Lafz {roundIdx + 1} / {total}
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

      {/* Clue card */}
      <div className="rounded-3xl bg-white p-5 border-2 border-rose-100 shadow-sm text-center flex flex-col items-center">
        <div className="w-20 h-20 rounded-3xl bg-rose-50 border-2 border-rose-100 flex items-center justify-center text-5xl">
          {round.emoji}
        </div>
        <p className="mt-3 text-base font-extrabold text-slate-800">{round.clue}</p>
        {showHint && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
            Ishara: {round.hint}
          </p>
        )}

        {/* Word Slots */}
        <div
          className={`mt-5 flex flex-wrap items-center justify-center gap-2 ${
            feedback === 'try' ? 'wk-animate-shake' : ''
          }`}
        >
          {Array.from({length: round.word.length}).map((_, slotIdx) => {
            const letter = currentLetters[slotIdx];
            const isPrefill = !letter && round.prefilledIndices.includes(slotIdx);
            return (
              <div
                key={slotIdx}
                className={`w-11 h-12 rounded-2xl border-b-4 flex items-center justify-center text-2xl font-black transition-transform ${
                  feedback === 'good'
                    ? 'bg-emerald-500 border-emerald-700 text-white wk-animate-pop'
                    : feedback === 'try'
                      ? 'bg-rose-100 border-rose-400 text-rose-800'
                      : letter
                        ? 'bg-sky-500 border-sky-700 text-white'
                        : 'bg-slate-100 border-slate-300 text-slate-400'
                }`}
              >
                {letter || (isPrefill ? round.word[slotIdx] : '')}
              </div>
            );
          })}
        </div>

        {feedback === 'good' && (
          <p className="mt-3 text-sm font-black text-emerald-700">Shabash! Bilkul sahi spelling!</p>
        )}
        {feedback === 'try' && (
          <p className="mt-3 text-sm font-black text-rose-600">Huroof ko sahi tarteeb mein dobara rakhein!</p>
        )}
      </div>

      {/* Scrambled Letter Tiles */}
      <div className="flex flex-col gap-3 pb-2">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {round.scrambled.map((letter, tileIdx) => {
            const used = pickedSlots.includes(tileIdx);
            return (
              <button
                key={tileIdx}
                type="button"
                disabled={used || feedback !== 'none'}
                onClick={() => tapTile(tileIdx)}
                className={`wk-btn-3d w-14 h-14 rounded-2xl text-2xl font-black transition-opacity ${
                  used
                    ? 'bg-slate-100 text-slate-300 opacity-40 shadow-none'
                    : 'bg-amber-400 text-slate-900'
                }`}
                style={{['--wk-btn-shadow' as string]: used ? '#CBD5E1' : '#B45309'}}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleUndo}
          disabled={pickedSlots.length === 0 || feedback !== 'none'}
          className="mx-auto inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white border-2 border-slate-200 px-5 min-h-[44px] text-sm font-extrabold text-slate-700 disabled:opacity-40"
        >
          <Delete className="w-4 h-4" />
          <span>Harf hatayein</span>
        </button>
      </div>
    </div>
  );
};

export default WordBuilderGame;
