import {Bookmark, Star, Trash2, Trophy} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {ACHIEVEMENTS} from '../data/achievements';
import {GAME_BY_ID, WORLDS} from '../data/catalog';
import {audioEngine} from '../engine/audio';
import {deleteArtwork, listArtworks} from '../engine/progressManager';
import type {ActiveRoute, CreativeArtwork, PlayerProgress, PlayerStats} from '../types/game';
import {GameIconBadge} from './GameArt';

interface AchievementsViewProps {
  progress: PlayerProgress;
  stats: PlayerStats;
  onNavigate: (route: ActiveRoute) => void;
  onArtworkDeleted: () => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  progress,
  stats,
  onNavigate,
  onArtworkDeleted,
}) => {
  const [artworks, setArtworks] = useState<CreativeArtwork[]>([]);

  useEffect(() => {
    listArtworks().then(setArtworks);
  }, []);

  const bookmarkedGames = progress.bookmarks
    .map((id) => GAME_BY_ID[id])
    .filter(Boolean);

  const handleDeleteArt = async (id: string) => {
    audioEngine.tap();
    await deleteArtwork(id);
    const updated = await listArtworks();
    setArtworks(updated);
    onArtworkDeleted();
  };

  return (
    <div className="wk-scroll-area p-4 flex flex-col gap-4 wk-animate-enter">
      <div>
        <h1 className="text-xl font-black text-slate-900">Trophies & Badges</h1>
        <p className="text-xs font-bold text-slate-500 mt-0.5">
          Every star earned celebrates what you learned!
        </p>
      </div>

      {/* Summary Trophy Card */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-3xl bg-white p-3 border-2 border-amber-100 text-center shadow-sm">
          <Star className="w-6 h-6 text-amber-500 mx-auto" fill="currentColor" />
          <div className="mt-1 text-xl font-black text-slate-900 wk-tabular">{stats.totalStars}</div>
          <div className="text-[11px] font-bold text-slate-500">Stars</div>
        </div>
        <div className="rounded-3xl bg-white p-3 border-2 border-sky-100 text-center shadow-sm">
          <Trophy className="w-6 h-6 text-sky-500 mx-auto" />
          <div className="mt-1 text-xl font-black text-slate-900 wk-tabular">{stats.playerLevel}</div>
          <div className="text-[11px] font-bold text-slate-500">Level</div>
        </div>
        <div className="rounded-3xl bg-white p-3 border-2 border-emerald-100 text-center shadow-sm">
          <div className="text-2xl leading-6">🎯</div>
          <div className="mt-1 text-xl font-black text-slate-900 wk-tabular">
            {stats.completedLevels}
          </div>
          <div className="text-[11px] font-bold text-slate-500">Cleared</div>
        </div>
      </div>

      {/* Badges List */}
      <section>
        <h2 className="text-sm font-black text-slate-900 mb-2">
          Achievement Badges ({progress.unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {ACHIEVEMENTS.map((ach) => {
            const val = ach.metric(progress, stats);
            const unlocked = progress.unlockedAchievements.includes(ach.id) || val >= ach.target;
            const pct = Math.min(100, Math.round((val / ach.target) * 100));
            return (
              <div
                key={ach.id}
                className={`rounded-3xl p-3 border-2 ${
                  unlocked ? 'bg-white border-amber-200 shadow-sm' : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl leading-none">{ach.emoji}</span>
                  <span className="text-[10px] font-extrabold text-slate-500 wk-tabular">
                    {Math.min(val, ach.target)}/{ach.target}
                  </span>
                </div>
                <div className="mt-2 text-xs font-black text-slate-900 leading-tight">
                  {ach.title}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-slate-500 leading-snug">
                  {ach.description}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{width: `${pct}%`, backgroundColor: unlocked ? ach.color : '#94A3B8'}}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Progress by World */}
      <section className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm">
        <h2 className="text-sm font-black text-slate-900 mb-3">Learning Progress</h2>
        <div className="flex flex-col gap-2.5">
          {WORLDS.map((w) => {
            const ws = stats.worldStats[w.id];
            const pct = Math.min(100, Math.round((ws.completed / 20) * 100));
            return (
              <div key={w.id} className="flex items-center gap-2.5">
                <span className="text-xs font-extrabold text-slate-700 w-24 truncate">
                  {w.shortName}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{width: `${pct}%`, backgroundColor: w.accent}}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-600 wk-tabular w-12 text-right">
                  ★ {ws.stars}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Favorites / Bookmarks */}
      {bookmarkedGames.length > 0 && (
        <section>
          <h2 className="text-sm font-black text-slate-900 mb-2 flex items-center gap-1.5">
            <Bookmark className="w-4 h-4 text-amber-500" fill="currentColor" />
            <span>Saved Favorite Games</span>
          </h2>
          <div className="flex flex-col gap-2">
            {bookmarkedGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onNavigate({name: 'levels', gameId: game.id});
                }}
                className="w-full rounded-2xl bg-white p-2.5 border border-sky-100 flex items-center gap-3 text-left shadow-sm active:scale-95"
              >
                <GameIconBadge iconKey={game.iconKey} color={game.color} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-slate-900 truncate">{game.title}</div>
                  <div className="text-[11px] font-semibold text-slate-500 truncate">
                    {game.shortDesc}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Creative Studio Saved Gallery */}
      {artworks.length > 0 && (
        <section className="pb-2">
          <h2 className="text-sm font-black text-slate-900 mb-2">
            My Studio Gallery ({artworks.length})
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {artworks.map((art) => (
              <div
                key={art.id}
                className="rounded-2xl bg-white p-2 border border-orange-100 shadow-sm flex flex-col gap-1.5"
              >
                {art.dataUrl && (
                  <img
                    src={art.dataUrl}
                    alt={art.title}
                    className="w-full h-24 object-cover rounded-xl border border-slate-100"
                  />
                )}
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-extrabold text-slate-800 truncate">
                    {art.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      handleDeleteArt(art.id).catch(() => {});
                    }}
                    aria-label="Delete artwork"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
