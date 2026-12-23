import {useCallback, useEffect, useMemo, useState} from 'react';
import {audioEngine} from '../engine/audio';
import {
  listArtworks,
  loadProgress,
  recordLevelResult,
  resetAllProgress,
  saveProgress,
  setAgeGroup as applyAgeGroup,
  setParentSettings as applyParentSettings,
  setSoundPrefs as applySoundPrefs,
  toggleBookmark as applyToggleBookmark,
} from '../engine/progressManager';
import {computePlayerStats, evaluateAchievements} from '../engine/scoringEngine';
import type {AgeGroup, ParentSettings, PlayerProgress, SoundPrefs} from '../types/game';

export function useProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [creativeCount, setCreativeCount] = useState(0);
  const [recentBadgeIds, setRecentBadgeIds] = useState<string[]>([]);

  useEffect(() => {
    saveProgress(progress);
    audioEngine.updatePrefs(progress.sound);
  }, [progress]);

  useEffect(() => {
    listArtworks().then((items) => setCreativeCount(items.length));
  }, []);

  const refreshCreativeCount = useCallback(async () => {
    const items = await listArtworks();
    setCreativeCount(items.length);
    setProgress((prev) => {
      const {unlockedIds, newlyUnlocked} = evaluateAchievements(prev, items.length);
      if (newlyUnlocked.length > 0) {
        setRecentBadgeIds(newlyUnlocked);
        return {...prev, unlockedAchievements: unlockedIds};
      }
      return prev;
    });
  }, []);

  const completeLevel = useCallback(
    (
      gameId: string,
      level: number,
      stars: number,
      score: number,
      correctCount = 0,
      streak = 0,
      isDaily = false
    ) => {
      setProgress((prev) => {
        const updated = recordLevelResult(
          prev,
          gameId,
          level,
          stars,
          score,
          correctCount,
          streak,
          isDaily
        );
        const {unlockedIds, newlyUnlocked} = evaluateAchievements(updated, creativeCount);
        if (newlyUnlocked.length > 0) {
          setRecentBadgeIds(newlyUnlocked);
        }
        return {...updated, unlockedAchievements: unlockedIds};
      });
    },
    [creativeCount]
  );

  const setAgeGroup = useCallback((ageGroup: AgeGroup) => {
    setProgress((prev) => applyAgeGroup(prev, ageGroup));
  }, []);

  const setSoundPrefs = useCallback((patch: Partial<SoundPrefs>) => {
    setProgress((prev) => applySoundPrefs(prev, patch));
  }, []);

  const setParentSettings = useCallback((patch: Partial<ParentSettings>) => {
    setProgress((prev) => applyParentSettings(prev, patch));
  }, []);

  const toggleBookmark = useCallback((gameId: string) => {
    setProgress((prev) => applyToggleBookmark(prev, gameId));
  }, []);

  const setPlayerName = useCallback((playerName: string) => {
    setProgress((prev) => ({...prev, playerName: playerName.trim().slice(0, 18) || 'Explorer'}));
  }, []);

  const resetAll = useCallback(() => {
    const fresh = resetAllProgress();
    setCreativeCount(0);
    setRecentBadgeIds([]);
    setProgress(fresh);
  }, []);

  const clearRecentBadges = useCallback(() => setRecentBadgeIds([]), []);

  const stats = useMemo(
    () => computePlayerStats(progress, creativeCount),
    [progress, creativeCount]
  );

  return {
    progress,
    stats,
    creativeCount,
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
  };
}
