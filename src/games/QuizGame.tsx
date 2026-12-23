import {Clock, Lightbulb} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {FlagSvg} from '../components/GameArt';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {QuizLevelData} from '../types/game';

interface QuizGameProps {
  data: QuizLevelData;
  hintsAlwaysVisible: boolean;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const QuizGame: React.FC<QuizGameProps> = ({
  data,
  hintsAlwaysVisible,
  onProgress,
  onComplete,
}) => {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(hintsAlwaysVisible);
  const [usedHint, setUsedHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(data.timedSeconds ?? null);

  const total = data.questions.length;
  const q = data.questions[idx];

  useEffect(() => {
    setShowHint(hintsAlwaysVisible);
  }, [idx, hintsAlwaysVisible]);

  useEffect(() => {
    onProgress(idx + 1, total, score);
  }, [idx, total, score, onProgress]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      const stars = calculateStars(correctCount / total, usedHint);
      onComplete({
        stars,
        score,
        correctCount,
        streak: bestStreak,
        summaryLine: `Waqt khatam! Aap ne ${total} mein se ${correctCount} sahi jawab diye.`,
      });
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((t) => (t !== null ? t - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, correctCount, total, score, bestStreak, usedHint, onComplete]);

  const handleChoose = (optIdx: number) => {
    if (selected !== null || !q) return;
    setSelected(optIdx);
    const isCorrect = optIdx === q.answerIndex;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextBest = Math.max(bestStreak, nextStreak);
    const nextScore = isCorrect
      ? score + 100 + Math.min(3, nextStreak - 1) * 20
      : score;

    if (isCorrect) {
      audioEngine.correct();
    } else {
      audioEngine.wrong();
    }
    setCorrectCount(nextCorrect);
    setStreak(nextStreak);
    setBestStreak(nextBest);
    setScore(nextScore);

    // Keyboard & fast pace friendly delay
    window.setTimeout(() => {
      if (idx + 1 >= total) {
        const finalScore = calculateScore(
          nextCorrect,
          total,
          data.level,
          nextBest,
          timeLeft ? Math.min(200, timeLeft * 3) : 0
        );
        const stars = calculateStars(nextCorrect / total, usedHint);
        audioEngine.complete();
        onComplete({
          stars,
          score: finalScore,
          correctCount: nextCorrect,
          streak: nextBest,
          summaryLine: `Aap ne ${total} mein se ${nextCorrect} sawaalon ke sahi jawab diye!`,
        });
      } else {
        setIdx((v) => v + 1);
        setSelected(null);
      }
    }, 950);
  };

  // Support keyboard 1-4 shortcuts on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected !== null) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 4 && q && q.options[num - 1] !== undefined) {
        handleChoose(num - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!q) return null;

  return (
    <div className="flex-1 flex flex-col justify-between p-4 gap-3 wk-animate-enter">
      {/* Top Question Meta */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-extrabold text-sky-700 wk-tabular">
          Sawaal {idx + 1} / {total}
          {streak >= 2 ? ` · ${streak} lagatar sahi` : ''}
        </div>
        <div className="flex items-center gap-2">
          {timeLeft !== null && (
            <div
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold wk-tabular ${
                timeLeft <= 15 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              audioEngine.tap();
              setShowHint(true);
              setUsedHint(true);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 active:scale-95 min-h-[34px]"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Ishara</span>
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm text-center flex flex-col items-center justify-center min-h-[168px]">
        {q.visual?.kind === 'flag' && q.visual.flagCode && (
          <div className="mb-3">
            <FlagSvg code={q.visual.flagCode} />
          </div>
        )}

        {q.visual?.kind === 'emoji_badge' && q.visual.emoji && (
          <div className="mb-2 flex flex-col items-center">
            <div className="w-16 h-16 rounded-3xl bg-sky-50 border-2 border-sky-100 flex items-center justify-center text-4xl">
              {q.visual.emoji}
            </div>
            {q.visual.subLabel && (
              <span className="mt-1 text-xs font-extrabold text-slate-500">
                {q.visual.subLabel}
              </span>
            )}
          </div>
        )}

        {q.visual?.kind === 'letter_tile' && q.visual.highlight && (
          <div className="mb-3 rounded-2xl bg-rose-50 border-2 border-rose-200 px-5 py-2 text-2xl font-black text-rose-700 tracking-wide">
            {q.visual.highlight}
          </div>
        )}

        {q.visual?.kind === 'pattern' && q.visual.sequence && (
          <div className="mb-3 flex flex-col items-center gap-2">
            {q.visual.emoji && <span className="text-3xl">{q.visual.emoji}</span>}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {q.visual.sequence.map((tok, i) => (
                <div
                  key={i}
                  className={`min-w-[38px] h-[40px] px-2 rounded-xl flex items-center justify-center text-lg font-black border-2 wk-tabular ${
                    tok === '?' || tok === '_'
                      ? 'bg-amber-100 border-amber-400 text-amber-800'
                      : 'bg-sky-50 border-sky-200 text-slate-900'
                  }`}
                >
                  {tok}
                </div>
              ))}
            </div>
          </div>
        )}

        {q.visual?.kind === 'count' && q.visual.emoji && q.visual.count && (
          <div className="mb-2 max-w-[260px] flex flex-wrap items-center justify-center gap-1.5 text-2xl leading-none">
            {Array.from({length: q.visual.count}).map((_, i) => (
              <span key={i}>{q.visual?.emoji}</span>
            ))}
            {q.visual.subLabel && (
              <span className="w-full text-xs font-extrabold text-sky-700 mt-1">
                {q.visual.subLabel}
              </span>
            )}
          </div>
        )}

        <h2 className="text-xl font-black text-slate-900 leading-snug text-balance">
          {q.prompt}
        </h2>

        {showHint && selected === null && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
            Ishara: {q.hint}
          </p>
        )}

        {selected !== null && (
          <p
            className={`mt-2 rounded-xl px-3 py-1.5 text-xs font-bold ${
              selected === q.answerIndex
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-rose-50 text-rose-800'
            }`}
          >
            {selected === q.answerIndex ? 'Shabash! ' : 'Achi koshish! '}
            {q.explanation}
          </p>
        )}
      </div>

      {/* Big Child-Friendly Answer Buttons */}
      <div className="grid grid-cols-1 gap-2.5 pb-1">
        {q.options.map((opt, optIdx) => {
          const isPicked = selected === optIdx;
          const isAnswer = optIdx === q.answerIndex;
          let bg = '#FFFFFF';
          let border = '#BAE6FD';
          let text = '#0F172A';
          let shadow = '#7DD3FC';

          if (selected !== null) {
            if (isAnswer) {
              bg = '#10B981';
              border = '#059669';
              text = '#FFFFFF';
              shadow = '#047857';
            } else if (isPicked) {
              bg = '#F43F5E';
              border = '#E11D48';
              text = '#FFFFFF';
              shadow = '#BE123C';
            } else {
              bg = '#F1F5F9';
              border = '#CBD5E1';
              text = '#64748B';
              shadow = '#CBD5E1';
            }
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={selected !== null}
              onClick={() => handleChoose(optIdx)}
              style={{
                backgroundColor: bg,
                borderColor: border,
                color: text,
                ['--wk-btn-shadow' as string]: shadow,
              }}
              className={`wk-btn-3d w-full min-h-[54px] rounded-2xl border-2 px-4 py-2.5 text-left font-extrabold text-base flex items-center gap-3 ${
                selected !== null && isPicked && !isAnswer ? 'wk-animate-shake' : ''
              }`}
            >
              <span
                className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0"
                style={{
                  backgroundColor: selected !== null && (isAnswer || isPicked) ? 'rgba(255,255,255,0.28)' : '#E0F2FE',
                  color: selected !== null && (isAnswer || isPicked) ? '#FFFFFF' : '#0369A1',
                }}
              >
                {String.fromCharCode(65 + optIdx)}
              </span>
              <span className="truncate">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuizGame;
