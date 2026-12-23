import {CalendarCheck, CheckCircle2, Play} from 'lucide-react';
import React, {useMemo} from 'react';
import {GAMES, WORLD_BY_ID} from '../data/catalog';
import {audioEngine} from '../engine/audio';
import {computeLevelSeed, createRng, getTodayKey} from '../engine/rng';
import type {ActiveRoute, PlayerProgress} from '../types/game';
import {GameIconBadge} from './GameArt';
import {Mascot} from './Mascot';

interface DailyChallengeViewProps {
  progress: PlayerProgress;
  onNavigate: (route: ActiveRoute) => void;
}

export const DailyChallengeView: React.FC<DailyChallengeViewProps> = ({progress, onNavigate}) => {
  const today = getTodayKey();
  const completedToday = progress.dailyCompletedDates.includes(today);

  const picks = useMemo(() => {
    const seed = computeLevelSeed('daily-board', 1, progress.ageGroup) ^ parseInt(today.replace(/-/g, ''), 10);
    const rng = createRng(seed >>> 0);
    const pool = GAMES.filter((g) => g.engine !== 'creative');
    const chosen = rng.shuffle(pool).slice(0, 3);
    return chosen.map((g, i) => ({
      game: g,
      level: rng.int(1 + i * 200, 199 + i * 200),
    }));
  }, [today, progress.ageGroup]);

  return (
    <div className="wk-scroll-area p-4 flex flex-col gap-4 wk-animate-enter">
      <div>
        <h1 className="text-xl font-black text-slate-900">Daily Challenge</h1>
        <p className="text-xs font-bold text-slate-500 mt-0.5 wk-tabular">
          {today} · {progress.dailyCompletedDates.length} daily challenges finished
        </p>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-amber-400 via-orange-400 to-pink-400 p-4 text-white border-4 border-white shadow-md flex items-center gap-3">
        <Mascot size={62} floating={!progress.parent.reduceEffects} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-50">
            <CalendarCheck className="w-4 h-4" />
            <span>Today’s Bonus Quest</span>
          </div>
          <h2 className="text-lg font-black leading-tight mt-0.5">
            {completedToday ? 'You crushed today!' : 'Pick a surprise game!'}
          </h2>
          <p className="text-xs font-semibold opacity-95 mt-0.5">
            Finish any challenge below to earn the Daily Champion streak.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {picks.map(({game, level}, idx) => {
          const world = WORLD_BY_ID[game.worldId];
          const label = idx === 0 ? 'Warm-Up' : idx === 1 ? 'Adventure' : 'Bonus Star';
          return (
            <div
              key={game.id}
              className="wk-card-3d rounded-3xl bg-white p-3.5 border-2 border-amber-100 flex items-center gap-3"
            >
              <GameIconBadge iconKey={game.iconKey} color={game.color} />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-extrabold text-amber-700">
                  {label} · Level {level}
                </div>
                <div className="text-sm font-black text-slate-900 truncate">{game.title}</div>
                <div className="text-xs font-semibold text-slate-500 truncate">{world.name}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onNavigate({name: 'play', gameId: game.id, level, isDaily: true});
                }}
                className="wk-btn-3d inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-3.5 min-h-[44px] text-slate-950 font-black text-xs shrink-0"
                style={{['--wk-btn-shadow' as string]: '#B45309'}}
              >
                <Play className="w-3.5 h-3.5" fill="currentColor" />
                <span>Play</span>
              </button>
            </div>
          );
        })}
      </div>

      {completedToday && (
        <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-4 flex items-center gap-3 text-emerald-900">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
          <div className="text-xs font-bold leading-relaxed">
            Awesome job! Today’s Daily Challenge is marked complete. Feel free to replay for a higher star score or come back tomorrow for a brand-new set!
          </div>
        </div>
      )}
    </div>
  );
};
