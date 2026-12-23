import {ArrowLeft, Bookmark, ChevronRight, Star} from 'lucide-react';
import React, {useState} from 'react';
import {getGamesForWorld, WORLD_BY_ID, WORLDS} from '../data/catalog';
import {audioEngine} from '../engine/audio';
import {getGameSummary} from '../engine/progressManager';
import type {ActiveRoute, PlayerProgress, PlayerStats, WorldId} from '../types/game';
import {GameIconBadge} from './GameArt';

interface WorldsBrowserProps {
  stats: PlayerStats;
  onNavigate: (route: ActiveRoute) => void;
}

export const WorldsBrowser: React.FC<WorldsBrowserProps> = ({stats, onNavigate}) => {
  const [failedArt, setFailedArt] = useState<Record<string, boolean>>({});

  return (
    <div className="wk-scroll-area p-4 flex flex-col gap-3.5 wk-animate-enter">
      <div className="px-0.5">
        <h1 className="text-xl font-black text-slate-900">Learning Worlds</h1>
        <p className="text-xs font-bold text-slate-500 mt-0.5">
          Pick any world to explore 1,000 unlocked levels per game
        </p>
      </div>

      <div className="flex flex-col gap-3 pb-3">
        {WORLDS.map((world) => {
          const ws = stats.worldStats[world.id];
          const showImg = Boolean(world.artwork) && !failedArt[world.id];
          return (
            <button
              key={world.id}
              type="button"
              onClick={() => {
                audioEngine.tap();
                onNavigate({name: 'world', worldId: world.id});
              }}
              style={{background: world.bgGradient}}
              className="wk-card-3d w-full rounded-3xl p-3 border-2 border-white flex items-center gap-3 text-left"
            >
              {showImg ? (
                <img
                  src={world.artwork}
                  alt={world.name}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedArt((prev) => ({...prev, [world.id]: true}))}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                />
              ) : (
                <GameIconBadge iconKey={world.iconKey} color={world.accent} size="lg" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-base font-black leading-tight" style={{color: world.textColor}}>
                  {world.name}
                </div>
                <p className="text-xs font-semibold text-slate-600 mt-0.5 line-clamp-1">
                  {world.tagline}
                </p>
                <div className="mt-1 flex items-center gap-2 text-[11px] font-extrabold text-slate-700 wk-tabular">
                  <span>{ws.games} games</span>
                  <span aria-hidden="true">·</span>
                  <span>★ {ws.stars}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ws.completed} cleared</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface WorldDetailProps {
  worldId: WorldId;
  progress: PlayerProgress;
  onNavigate: (route: ActiveRoute) => void;
  onToggleBookmark: (gameId: string) => void;
}

export const WorldDetailView: React.FC<WorldDetailProps> = ({
  worldId,
  progress,
  onNavigate,
  onToggleBookmark,
}) => {
  const world = WORLD_BY_ID[worldId];
  const games = getGamesForWorld(worldId);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <header
        style={{background: world.bgGradient}}
        className="shrink-0 flex items-center gap-3 px-4 py-3.5 border-b-2 border-white"
      >
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onNavigate({name: 'worlds'});
          }}
          aria-label="Back to worlds"
          className="min-w-[42px] min-h-[42px] rounded-2xl bg-white/90 text-slate-800 flex items-center justify-center shadow-sm active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-black leading-tight truncate" style={{color: world.textColor}}>
            {world.name}
          </h1>
          <p className="text-xs font-bold text-slate-600 truncate">{world.tagline}</p>
        </div>
      </header>

      <div className="wk-scroll-area p-4 flex flex-col gap-2.5 wk-animate-enter">
        {games.map((game) => {
          const sum = getGameSummary(progress, game.id);
          const bookmarked = progress.bookmarks.includes(game.id);
          return (
            <div
              key={game.id}
              className="wk-card-3d rounded-3xl bg-white p-3 border-2 border-sky-50 flex items-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onNavigate({name: 'levels', gameId: game.id});
                }}
                className="flex-1 min-w-0 flex items-center gap-3 text-left"
              >
                <GameIconBadge iconKey={game.iconKey} color={game.color} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-slate-900 truncate">{game.title}</div>
                  <div className="text-xs font-semibold text-slate-500 truncate">
                    {game.shortDesc}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-extrabold text-slate-600 wk-tabular">
                    <span>1,000 levels</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Star className="w-3 h-3" fill="currentColor" />
                      {sum.stars}
                    </span>
                    {sum.completed > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700">{sum.completed} done</span>
                      </>
                    )}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onToggleBookmark(game.id);
                }}
                aria-label={bookmarked ? `Remove ${game.title} bookmark` : `Bookmark ${game.title}`}
                className={`min-w-[40px] min-h-[40px] rounded-2xl flex items-center justify-center shrink-0 ${
                  bookmarked ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={bookmarked ? 'currentColor' : 'none'} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
