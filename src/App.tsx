import {Award, X} from 'lucide-react';
import React, {useState} from 'react';
import {AchievementsView} from './components/AchievementsView';
import {BottomNav} from './components/BottomNav';
import {DailyChallengeView} from './components/DailyChallengeView';
import {GameRunner} from './components/GameRunner';
import {HomeView} from './components/HomeView';
import {LevelSelector} from './components/LevelSelector';
import {PhoneFrame} from './components/PhoneFrame';
import {SettingsView} from './components/SettingsView';
import {WorldDetailView, WorldsBrowser} from './components/WorldView';
import {ACHIEVEMENTS} from './data/achievements';
import {GAME_BY_ID} from './data/catalog';
import {getTodayKey} from './engine/rng';
import {useProgress} from './hooks/useProgress';
import type {ActiveRoute} from './types/game';

export default function App() {
  const {
    progress,
    stats,
    recentBadgeIds,
    clearRecentBadges,
    refreshCreativeCount,
    completeLevel,
    setAgeGroup,
    setSoundPrefs,
    setParentSettings,
    toggleBookmark,
    setPlayerName,
    resetAll,
  } = useProgress();

  const [route, setRoute] = useState<ActiveRoute>({name: 'home'});

  const dailyDoneToday = progress.dailyCompletedDates.includes(getTodayKey());
  const hideBottomNav = route.name === 'play' || route.name === 'settings';
  const latestBadge =
    recentBadgeIds.length > 0
      ? ACHIEVEMENTS.find((a) => a.id === recentBadgeIds[0])
      : undefined;

  return (
    <PhoneFrame>
      <div className="relative flex flex-col flex-1 min-h-0 overflow-hidden">
        {route.name === 'home' && (
          <HomeView progress={progress} stats={stats} onNavigate={setRoute} />
        )}

        {route.name === 'worlds' && (
          <WorldsBrowser stats={stats} onNavigate={setRoute} />
        )}

        {route.name === 'world' && (
          <WorldDetailView
            worldId={route.worldId}
            progress={progress}
            onNavigate={setRoute}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {route.name === 'levels' && GAME_BY_ID[route.gameId] && (
          <LevelSelector
            game={GAME_BY_ID[route.gameId]}
            progress={progress}
            onSelectLevel={(level) =>
              setRoute({name: 'play', gameId: route.gameId, level})
            }
            onToggleBookmark={() => toggleBookmark(route.gameId)}
            onBack={() =>
              setRoute({
                name: 'world',
                worldId: GAME_BY_ID[route.gameId].worldId,
              })
            }
          />
        )}

        {route.name === 'play' && GAME_BY_ID[route.gameId] && (
          <GameRunner
            gameId={route.gameId}
            level={route.level}
            isDaily={route.isDaily}
            progress={progress}
            onCompleteLevel={completeLevel}
            onArtworkSaved={() => {
              refreshCreativeCount().catch(() => {});
            }}
            onToggleSound={() => setSoundPrefs({enabled: !progress.sound.enabled})}
            onToggleBookmark={() => toggleBookmark(route.gameId)}
            onSelectLevel={(nextLvl) =>
              setRoute({name: 'play', gameId: route.gameId, level: nextLvl})
            }
            onBackToLevels={() =>
              setRoute({name: 'levels', gameId: route.gameId})
            }
            onGoHome={() => setRoute({name: 'home'})}
          />
        )}

        {route.name === 'daily' && (
          <DailyChallengeView progress={progress} onNavigate={setRoute} />
        )}

        {route.name === 'achievements' && (
          <AchievementsView
            progress={progress}
            stats={stats}
            onNavigate={setRoute}
            onArtworkDeleted={() => {
              refreshCreativeCount().catch(() => {});
            }}
          />
        )}

        {route.name === 'settings' && (
          <SettingsView
            progress={progress}
            onBack={() => setRoute({name: 'home'})}
            onSetAgeGroup={setAgeGroup}
            onSetPlayerName={setPlayerName}
            onSetSound={setSoundPrefs}
            onSetParent={setParentSettings}
            onResetAll={resetAll}
          />
        )}

        {/* Friendly achievement unlocked toast */}
        {latestBadge && (
          <div className="absolute top-3 left-3 right-3 z-40 rounded-3xl bg-purple-600 text-white p-3 shadow-xl border-2 border-white flex items-center gap-3 wk-animate-enter">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
              {latestBadge.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-purple-100 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>Badge Unlocked!</span>
              </div>
              <div className="text-sm font-black truncate">{latestBadge.title}</div>
            </div>
            <button
              type="button"
              onClick={clearRecentBadges}
              aria-label="Dismiss badge notice"
              className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {!hideBottomNav && (
        <BottomNav
          route={route}
          onNavigate={setRoute}
          dailyDoneToday={dailyDoneToday}
        />
      )}
    </PhoneFrame>
  );
}
