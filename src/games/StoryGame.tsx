import {ArrowRight, BookOpen} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {StoryLevelData} from '../types/game';

interface StoryGameProps {
  data: StoryLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const StoryGame: React.FC<StoryGameProps> = ({data, onProgress, onComplete}) => {
  const [step, setStep] = useState(0); // 0..pages.length-1 = pages, pages.length.. = quiz
  const [choiceFeedback, setChoiceFeedback] = useState<string | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);

  const totalSteps = data.pages.length + data.questions.length;
  const isReading = step < data.pages.length;

  useEffect(() => {
    onProgress(step + 1, totalSteps, correct * 120 + (isReading ? step * 40 : data.pages.length * 40));
  }, [step, totalSteps, correct, isReading, data.pages.length, onProgress]);

  const handleNextPage = () => {
    audioEngine.tap();
    setChoiceFeedback(null);
    setStep((v) => v + 1);
  };

  const handleQuizAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    const q = data.questions[step - data.pages.length];
    if (!q) return;
    setSelectedOpt(optIdx);
    const isRight = optIdx === q.answerIndex;
    const nextCorrect = isRight ? correct + 1 : correct;
    setCorrect(nextCorrect);
    if (isRight) audioEngine.correct();
    else audioEngine.wrong();

    window.setTimeout(() => {
      if (step + 1 >= totalSteps) {
        audioEngine.complete();
        onComplete({
          stars: calculateStars(nextCorrect / data.questions.length, false),
          score: calculateScore(nextCorrect, data.questions.length, data.level, nextCorrect, 100),
          correctCount: nextCorrect,
          streak: nextCorrect,
          summaryLine: `Lesson learned: “${data.moral}”`,
        });
      } else {
        setStep((v) => v + 1);
        setSelectedOpt(null);
      }
    }, 950);
  };

  if (isReading) {
    const page = data.pages[step];
    return (
      <div className="flex-1 flex flex-col justify-between p-4 gap-3 wk-animate-enter">
        <div className="flex items-center gap-2 text-xs font-extrabold text-pink-700">
          <BookOpen className="w-4 h-4" />
          <span className="truncate">{data.storyTitle}</span>
        </div>

        <div className="rounded-3xl bg-white p-5 border-2 border-pink-100 shadow-sm flex flex-col items-center text-center">
          <div
            style={{backgroundColor: `${page.accent}20`}}
            className="w-24 h-24 rounded-full flex items-center justify-center text-6xl border-4 border-white shadow-md"
          >
            {page.emoji}
          </div>
          <h2 className="mt-4 text-xl font-black text-slate-900">{page.title}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-700 font-medium">
            {page.text}
          </p>

          {page.choice && (
            <div className="mt-4 w-full rounded-2xl bg-pink-50 p-3 text-left border border-pink-100">
              <p className="text-xs font-extrabold text-pink-900 mb-2">
                {page.choice.prompt}
              </p>
              <div className="flex flex-col gap-2">
                {page.choice.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      audioEngine.correct();
                      setChoiceFeedback(opt.feedback);
                    }}
                    className="w-full min-h-[42px] rounded-xl bg-white border-2 border-pink-200 px-3 text-left text-xs font-extrabold text-slate-800 active:scale-95"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {choiceFeedback && (
                <p className="mt-2 text-xs font-bold text-emerald-700">{choiceFeedback}</p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleNextPage}
          className="wk-btn-3d w-full min-h-[54px] rounded-3xl bg-pink-500 text-white font-black text-base flex items-center justify-center gap-2"
          style={{['--wk-btn-shadow' as string]: '#BE185D'}}
        >
          <span>{step + 1 === data.pages.length ? 'Take Story Quiz' : 'Next Page'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  const q = data.questions[step - data.pages.length];
  if (!q) return null;

  return (
    <div className="flex-1 flex flex-col justify-between p-4 gap-3 wk-animate-enter">
      <div className="text-xs font-extrabold text-pink-700">
        Story Quiz · Question {step - data.pages.length + 1} of {data.questions.length}
      </div>

      <div className="rounded-3xl bg-white p-5 border-2 border-pink-100 shadow-sm text-center">
        <h2 className="text-lg font-black text-slate-900 leading-snug">{q.prompt}</h2>
        {selectedOpt !== null && (
          <p className="mt-3 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-sky-900">
            {q.explanation}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 pb-1">
        {q.options.map((opt, idx) => {
          const isPicked = selectedOpt === idx;
          const isAns = idx === q.answerIndex;
          const bg =
            selectedOpt === null
              ? '#FFFFFF'
              : isAns
                ? '#10B981'
                : isPicked
                  ? '#F43F5E'
                  : '#F1F5F9';
          const text = selectedOpt !== null && (isAns || isPicked) ? '#FFFFFF' : '#0F172A';
          return (
            <button
              key={idx}
              type="button"
              disabled={selectedOpt !== null}
              onClick={() => handleQuizAnswer(idx)}
              style={{
                backgroundColor: bg,
                color: text,
                ['--wk-btn-shadow' as string]: selectedOpt !== null && isAns ? '#047857' : '#FBCFE8',
              }}
              className="wk-btn-3d w-full min-h-[52px] rounded-2xl border-2 border-pink-200 px-4 text-left text-sm font-extrabold"
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StoryGame;
