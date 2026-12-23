import {Award, CalendarCheck, ChevronRight, Play, Settings, Star} from 'lucide-react';
import React, {useState} from 'react';
import heroBannerImg from '../assets/images/hero_banner_1798004167387.jpg';
import {GAMES, getFeaturedGames, WORLDS} from '../data/catalog';
import {audioEngine} from '../engine/audio';
import {getTodayKey} from '../engine/rng';
import type {ActiveRoute, PlayerProgress, PlayerStats} from '../types/game';
import {GameIconBadge} from './GameArt';
import {Mascot} from './Mascot';
import {OfflineIndicator, PWAInstallButton} from './PWAUI';

interface HomeViewProps {
  progress: PlayerProgress;
  stats: PlayerStats;
  onNavigate: (route: ActiveRoute) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({progress, stats, onNavigate}) => {
  const [heroFailed, setHeroFailed] = useState(false);
  const featured = getFeaturedGames().slice(0, 4);
  const todayDone = progress.dailyCompletedDates.includes(getTodayKey());
  const xpPct = Math.round((stats.xpInLevel / Math.max(1, stats.xpNeeded)) * 100);

  return (
    <div className="wk-scroll-area flex flex-col gap-4 px-4 pt-3 pb-5 wk-animate-enter">
      <OfflineIndicator />

      {/* Top Brand Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 border-2 border-white shadow-md flex items-center justify-center shrink-0">
            <span className="text-xl font-black text-amber-200 leading-none">W</span>
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-black text-slate-900 leading-none truncate">
              WonderKids AI
            </h1>
            <p className="text-[11px] font-bold text-sky-700 mt-0.5 truncate">
              Learn · Play · Explore · Create
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onNavigate({name: 'settings'});
          }}
          aria-label="Open settings"
          className="min-w-[44px] min-h-[44px] rounded-2xl bg-white border-2 border-sky-100 shadow-sm flex items-center justify-center text-slate-700 active:scale-95"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      {/* Welcome Mascot + Player Stats Card */}
      <section className="rounded-3xl bg-white p-3.5 border-2 border-sky-100 shadow-sm flex items-center gap-3">
        <Mascot size={62} floating={!progress.parent.reduceEffects} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-black text-slate-900 truncate">
              Hi, {progress.playerName}!
            </p>
            <span className="text-xs font-extrabold text-amber-700 wk-tabular shrink-0 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
              {stats.totalStars}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-500 mt-0.5 wk-tabular">
            Level {stats.playerLevel} Explorer · Ages {progress.ageGroup}
          </p>
          <div className="mt-2 h-2.5 w-full rounded-full bg-sky-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
              style={{width: `${Math.max(8, xpPct)}%`}}
            />
          </div>
        </div>
      </section>

      {/* Hero Play Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-md border-4 border-white">
        {!heroFailed ? (
          <img
            src={heroBannerImg}
            alt="WonderKids floating learning island"
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="w-full h-[156px] object-cover block"
          />
        ) : (
          <div className="w-full h-[156px] bg-gradient-to-br from-sky-400 to-emerald-400" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent flex flex-col justify-end p-4">
          <p className="text-xs font-bold text-amber-200">
            {GAMES.length} Games · 1,000 Levels Each
          </p>
          <h2 className="text-xl font-black text-white leading-tight text-balance">
            Ready for today’s adventure?
          </h2>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.tap();
                onNavigate({name: 'worlds'});
              }}
              className="wk-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 min-h-[44px] text-slate-950 font-black text-sm"
              style={{['--wk-btn-shadow' as string]: '#B45309'}}
            >
              <Play className="w-4 h-4" fill="currentColor" />
              <span>Play Games</span>
            </button>
            <PWAInstallButton compact />
          </div>
        </div>
      </section>

      {/* Daily Challenge Card */}
      <section>
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onNavigate({name: 'daily'});
          }}
          className="wk-card-3d w-full rounded-3xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-400 p-3.5 text-left text-white flex items-center justify-between gap-3 border-2 border-white"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/25 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black">Daily Challenge</div>
              <div className="text-xs font-bold opacity-95 truncate">
                {todayDone ? 'Completed today! Play again?' : 'Fresh surprise puzzle for today'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 shrink-0" />
        </button>
      </section>

      {/* Learning Worlds Grid */}
      <section>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <h2 className="text-base font-black text-slate-900">Learning Worlds</h2>
          <button
            type="button"
            onClick={() => {
              audioEngine.tap();
              onNavigate({name: 'worlds'});
            }}
            className="text-xs font-extrabold text-sky-700"
          >
            See all 8
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {WORLDS.map((world) => {
            const ws = stats.worldStats[world.id];
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  onNavigate({name: 'world', worldId: world.id});
                }}
                style={{background: world.bgGradient}}
                className="wk-card-3d rounded-3xl p-3 text-left border-2 border-white flex flex-col justify-between min-h-[104px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <GameIconBadge iconKey={world.iconKey} color={world.accent} size="sm" />
                  <span className="text-[11px] font-extrabold text-slate-600 wk-tabular">
                    ★ {ws.stars}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="text-sm font-black leading-tight" style={{color: world.textColor}}>
                    {world.name}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 truncate mt-0.5">
                    {ws.games} games
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Games */}
      <section>
        <h2 className="text-base font-black text-slate-900 mb-2.5 px-0.5">Featured Games</h2>
        <div className="flex flex-col gap-2">
          {featured.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                audioEngine.tap();
                onNavigate({name: 'levels', gameId: game.id});
              }}
              className="wk-card-3d w-full rounded-2xl bg-white p-2.5 border-2 border-sky-50 flex items-center gap-3 text-left"
            >
              <GameIconBadge iconKey={game.iconKey} color={game.color} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-black text-slate-900 truncate">{game.title}</div>
                <div className="text-xs font-semibold text-slate-500 truncate">
                  {game.shortDesc}
                </div>
              </div>
              <span
                className="px-3 py-1.5 rounded-xl text-xs font-black text-white shrink-0"
                style={{backgroundColor: game.color}}
              >
                Play
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* My Achievements Quick Card */}
      <section>
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onNavigate({name: 'achievements'});
          }}
          className="wk-card-3d w-full rounded-3xl bg-purple-50 p-3.5 border-2 border-white flex items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-purple-500 text-white flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black text-purple-950">My Achievements</div>
              <div className="text-xs font-bold text-purple-700 wk-tabular">
                {progress.unlockedAchievements.length} badges unlocked · {stats.completedLevels} levels cleared
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-purple-700 shrink-0" />
        </button>
      </section>
    </div>
  );
};
