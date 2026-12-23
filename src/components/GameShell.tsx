import {
  ArrowLeft,
  Bookmark,
  Home,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, {useState} from 'react';
import {audioEngine} from '../engine/audio';
import {getStageForLevel, MAX_LEVELS_PER_GAME} from '../engine/rng';
import type {GameDef} from '../types/game';
import {ConfettiOverlay} from './ConfettiOverlay';
import {GameIconBadge} from './GameArt';

export interface GameFinishPayload {
  stars: number;
  score: number;
  correctCount: number;
  streak: number;
  summaryLine: string;
}

interface GameShellProps {
  game: GameDef;
  level: number;
  score: number;
  progressCurrent: number;
  progressTotal: number;
  soundEnabled: boolean;
  isBookmarked: boolean;
  reduceEffects: boolean;
  phase: 'intro' | 'playing' | 'paused' | 'complete';
  finishData?: GameFinishPayload;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onNextLevel: () => void;
  onBackToLevels: () => void;
  onGoHome: () => void;
  onToggleSound: () => void;
  onToggleBookmark: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  level,
  score,
  progressCurrent,
  progressTotal,
  soundEnabled,
  isBookmarked,
  reduceEffects,
  phase,
  finishData,
  onStart,
  onPause,
  onResume,
  onRestart,
  onNextLevel,
  onBackToLevels,
  onGoHome,
  onToggleSound,
  onToggleBookmark,
  children,
}) => {
  const stage = getStageForLevel(level);
  const [showInstructions, setShowInstructions] = useState(false);
  const pct = progressTotal > 0 ? Math.min(100, Math.round((progressCurrent / progressTotal) * 100)) : 0;

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden">
      {/* Compact Game Top Bar */}
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-white/95 border-b-2 border-sky-100">
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onBackToLevels();
          }}
          aria-label="Back to levels"
          className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <div className="text-sm font-extrabold text-slate-900 truncate">{game.title}</div>
          <div className="text-[11px] font-bold text-slate-500 wk-tabular">
            Level {level} · {stage.name}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.tap();
              onToggleSound();
            }}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-2xl bg-slate-100 text-slate-700 active:scale-95"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          {phase === 'playing' && (
            <button
              type="button"
              onClick={() => {
                audioEngine.tap();
                onPause();
              }}
              aria-label="Pause game"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-2xl bg-sky-100 text-sky-800 active:scale-95"
            >
              <Pause className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Progress & Score strip during active play */}
      {phase === 'playing' && (
        <div className="shrink-0 flex items-center gap-3 px-4 py-2 bg-sky-50/80 border-b border-sky-100">
          <div className="flex-1 h-3 rounded-full bg-white border border-sky-200 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{width: `${Math.max(4, pct)}%`, backgroundColor: game.color}}
            />
          </div>
          <div className="text-xs font-extrabold text-slate-700 wk-tabular shrink-0">
            {progressCurrent}/{progressTotal}
          </div>
          <div className="text-xs font-extrabold text-amber-700 wk-tabular shrink-0">
            ★ {score}
          </div>
        </div>
      )}

      {/* Main Playable Area */}
      <div className="wk-scroll-area relative flex flex-col">
        {phase === 'intro' && (
          <div className="flex-1 flex flex-col items-center justify-between p-5 wk-animate-enter">
            <div className="flex flex-col items-center text-center mt-2">
              <GameIconBadge iconKey={game.iconKey} color={game.color} size="lg" />
              <h1 className="mt-4 text-2xl font-black text-slate-900 text-balance">
                {game.title}
              </h1>
              <p className="mt-1 text-sm font-bold text-slate-600">{game.shortDesc}</p>

              <div
                className="mt-4 rounded-2xl px-4 py-2 text-xs font-extrabold border-2 border-white shadow-sm"
                style={{backgroundColor: stage.bg, color: stage.color}}
              >
                Level {level} / {MAX_LEVELS_PER_GAME} · {stage.name}
              </div>

              <div className="mt-5 w-full rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm text-left">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">Khelne ka Tareeqa</h2>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.tap();
                      onToggleBookmark();
                    }}
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
                      isBookmarked
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                    <span>{isBookmarked ? 'Mehfooz' : 'Save'}</span>
                  </button>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{game.instructions}</p>
                {showInstructions && (
                  <p className="mt-2 text-xs text-slate-500 border-t border-slate-100 pt-2">
                    Sahi jawab de kar 3 sitare jeetein. Aap 1,000 mein se koi bhi level dobara khel kar apna behtareen score barha sakte hain!
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setShowInstructions((v) => !v)}
                  className="mt-2 text-xs font-bold text-sky-700 underline underline-offset-2"
                >
                  {showInstructions ? 'Mashwaray chhupayein' : '3 sitaron ke tips'}
                </button>
              </div>
            </div>

            <div className="w-full flex flex-col gap-3 mt-6 pb-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onStart();
                }}
                className="wk-btn-3d w-full min-h-[56px] rounded-3xl text-white font-black text-lg flex items-center justify-center gap-2"
                style={{
                  backgroundColor: game.color,
                  ['--wk-btn-shadow' as string]: game.shadow,
                }}
              >
                <Play className="w-5 h-5" fill="currentColor" />
                <span>Level {level} Shuru Karein</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onBackToLevels();
                }}
                className="w-full min-h-[46px] rounded-2xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-sm"
              >
                Doosra level chunein
              </button>
            </div>
          </div>
        )}

        {phase === 'playing' && <div className="flex-1 flex flex-col min-h-0">{children}</div>}

        {phase === 'complete' && finishData && (
          <div className="relative flex-1 flex flex-col items-center justify-between p-5 text-center wk-animate-enter">
            <ConfettiOverlay active reducedMotion={reduceEffects} />
            <div className="relative z-10 flex flex-col items-center mt-4">
              <div className="text-sm font-extrabold text-emerald-700">Shabash! Level Poora Hua!</div>
              <h2 className="mt-1 text-2xl font-black text-slate-900">{game.title}</h2>
              <p className="text-xs font-bold text-slate-500 wk-tabular mt-0.5">
                Level {level} · {stage.name}
              </p>

              {/* 3-star reward display */}
              <div className="mt-5 flex items-center justify-center gap-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`w-16 h-16 rounded-3xl flex items-center justify-center border-4 border-white shadow-lg ${
                      n <= finishData.stars
                        ? 'bg-amber-300 text-amber-800 wk-animate-pop'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    <Star
                      className="w-9 h-9"
                      fill={n <= finishData.stars ? 'currentColor' : 'none'}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 w-full max-w-[300px] rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm">
                <div className="text-3xl font-black text-sky-600 wk-tabular">
                  {finishData.score} pts
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {finishData.summaryLine}
                </p>
              </div>
            </div>

            <div className="relative z-10 w-full flex flex-col gap-2.5 mt-6 pb-2">
              {level < MAX_LEVELS_PER_GAME && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.tap();
                    onNextLevel();
                  }}
                  className="wk-btn-3d w-full min-h-[54px] rounded-3xl bg-emerald-500 text-white font-black text-base flex items-center justify-center gap-2"
                  style={{['--wk-btn-shadow' as string]: '#047857'}}
                >
                  <Play className="w-5 h-5" fill="currentColor" />
                  <span>Agla Level {level + 1}</span>
                </button>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.tap();
                    onRestart();
                  }}
                  className="min-h-[48px] rounded-2xl bg-white border-2 border-sky-200 text-sky-800 font-extrabold text-sm flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Dobara</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.tap();
                    onGoHome();
                  }}
                  className="min-h-[48px] rounded-2xl bg-white border-2 border-slate-200 text-slate-700 font-extrabold text-sm flex items-center justify-center gap-1.5"
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pause Overlay Modal */}
      {phase === 'paused' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-5">
          <div className="w-full max-w-[320px] rounded-3xl bg-white p-6 text-center shadow-2xl border-4 border-sky-100 wk-animate-enter">
            <h2 className="text-xl font-black text-slate-900">Game Ruka Hua Hai</h2>
            <p className="mt-1 text-xs font-bold text-slate-500">
              {game.title} · Level {level}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onResume();
                }}
                className="wk-btn-3d w-full min-h-[50px] rounded-2xl bg-sky-500 text-white font-extrabold text-base flex items-center justify-center gap-2"
                style={{['--wk-btn-shadow' as string]: '#0369A1'}}
              >
                <Play className="w-5 h-5" fill="currentColor" />
                <span>Jari Rakhein</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onRestart();
                }}
                className="w-full min-h-[46px] rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-800 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Dobara Shuru Karein</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onGoHome();
                }}
                className="w-full min-h-[46px] rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                <span>Home par Wapas</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
