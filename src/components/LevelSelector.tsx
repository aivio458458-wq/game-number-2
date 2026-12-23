import {ArrowLeft, Bookmark, ChevronLeft, ChevronRight, Star} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {WORLD_BY_ID} from '../data/catalog';
import {audioEngine} from '../engine/audio';
import {getGameSummary, getLevelProgress} from '../engine/progressManager';
import {clampLevel, DIFFICULTY_STAGES, MAX_LEVELS_PER_GAME} from '../engine/rng';
import type {GameDef, PlayerProgress} from '../types/game';
import {GameIconBadge} from './GameArt';

interface LevelSelectorProps {
  game: GameDef;
  progress: PlayerProgress;
  onSelectLevel: (level: number) => void;
  onToggleBookmark: () => void;
  onBack: () => void;
}

const PAGE_SIZE = 25;

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  game,
  progress,
  onSelectLevel,
  onToggleBookmark,
  onBack,
}) => {
  const world = WORLD_BY_ID[game.worldId];
  const [stageIdx, setStageIdx] = useState(0);
  const [pageIdx, setPageIdx] = useState(0);
  const [jumpInput, setJumpInput] = useState('');

  const stage = DIFFICULTY_STAGES[stageIdx];
  const stageTotalPages = Math.ceil((stage.end - stage.start + 1) / PAGE_SIZE);
  const summary = useMemo(() => getGameSummary(progress, game.id), [progress, game.id]);
  const isBookmarked = progress.bookmarks.includes(game.id);

  const visibleLevels = useMemo(() => {
    const start = stage.start + pageIdx * PAGE_SIZE;
    const end = Math.min(stage.end, start + PAGE_SIZE - 1);
    const list: number[] = [];
    for (let i = start; i <= end; i++) list.push(i);
    return list;
  }, [stage, pageIdx]);

  const handleStageChange = (idx: number) => {
    audioEngine.tap();
    setStageIdx(idx);
    setPageIdx(0);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isFinite(num)) return;
    const target = clampLevel(num);
    audioEngine.tap();
    onSelectLevel(target);
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-4 py-3 bg-white/95 border-b-2 border-sky-100">
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onBack();
          }}
          aria-label="Back to world"
          className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-2xl bg-slate-100 text-slate-700 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-black text-slate-900 truncate">{game.title}</h1>
          <p className="text-xs font-bold text-slate-500 wk-tabular">
            {world.name} · {summary.completed}/{MAX_LEVELS_PER_GAME} played · ★ {summary.stars}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onToggleBookmark();
          }}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark game'}
          className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-2xl ${
            isBookmarked ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Bookmark className="w-5 h-5" fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>
      </header>

      <div className="wk-scroll-area p-4 flex flex-col gap-3.5">
        {/* Intro card */}
        <div className="rounded-3xl bg-white p-3.5 border-2 border-sky-100 shadow-sm flex items-center gap-3">
          <GameIconBadge iconKey={game.iconKey} color={game.color} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-slate-900">{game.shortDesc}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              All 1,000 levels are unlocked for ages {progress.ageGroup}.
            </p>
          </div>
        </div>

        {/* Jump to any level */}
        <form onSubmit={handleJump} className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={MAX_LEVELS_PER_GAME}
            inputMode="numeric"
            value={jumpInput}
            onChange={(e) => setJumpInput(e.target.value)}
            placeholder="Jump to level (1–1000)"
            aria-label="Jump to level number"
            className="flex-1 min-h-[44px] rounded-2xl bg-white border-2 border-sky-200 px-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            className="wk-btn-3d min-h-[44px] px-4 rounded-2xl bg-sky-500 text-white font-extrabold text-sm shrink-0"
            style={{['--wk-btn-shadow' as string]: '#0369A1'}}
          >
            Go
          </button>
        </form>

        {/* 5 Difficulty Stage Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {DIFFICULTY_STAGES.map((st, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={st.name}
                type="button"
                onClick={() => handleStageChange(idx)}
                style={{
                  backgroundColor: active ? st.color : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#334155',
                  borderColor: active ? st.color : '#E2E8F0',
                }}
                className="shrink-0 min-h-[44px] px-3 rounded-2xl border-2 text-left transition-transform active:scale-95"
              >
                <div className="text-xs font-black whitespace-nowrap">{st.name}</div>
                <div className="text-[10px] font-bold opacity-85 wk-tabular whitespace-nowrap">
                  {st.start}–{st.end}
                </div>
              </button>
            );
          })}
        </div>

        {/* Stage Info & Page controls */}
        <div className="flex items-center justify-between px-1">
          <div>
            <div className="text-sm font-black text-slate-900" style={{color: stage.color}}>
              {stage.name} Stage
            </div>
            <div className="text-[11px] font-semibold text-slate-500">{stage.description}</div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => {
                audioEngine.tap();
                setPageIdx((p) => Math.max(0, p - 1));
              }}
              aria-label="Previous levels page"
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-35"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-extrabold text-slate-600 wk-tabular min-w-[44px] text-center">
              {pageIdx + 1}/{stageTotalPages}
            </span>
            <button
              type="button"
              disabled={pageIdx >= stageTotalPages - 1}
              onClick={() => {
                audioEngine.tap();
                setPageIdx((p) => Math.min(stageTotalPages - 1, p + 1));
              }}
              aria-label="Next levels page"
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 disabled:opacity-35"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 25-tile Level Grid */}
        <div className="grid grid-cols-5 gap-2 pb-4">
          {visibleLevels.map((lvl) => {
            const lp = getLevelProgress(progress, game.id, lvl);
            const completed = Boolean(lp?.completed);
            const stars = lp?.stars || 0;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onSelectLevel(lvl);
                }}
                aria-label={`Play level ${lvl}${completed ? `, ${stars} stars` : ''}`}
                style={{
                  borderColor: completed ? stage.color : '#E2E8F0',
                  backgroundColor: completed ? stage.bg : '#FFFFFF',
                }}
                className="min-h-[58px] rounded-2xl border-2 flex flex-col items-center justify-center shadow-sm active:scale-95 transition-transform"
              >
                <span className="text-sm font-black text-slate-900 wk-tabular leading-none">
                  {lvl}
                </span>
                <div className="flex items-center gap-0.5 mt-1">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-2.5 h-2.5 ${
                        n <= stars ? 'text-amber-500' : 'text-slate-300'
                      }`}
                      fill={n <= stars ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
