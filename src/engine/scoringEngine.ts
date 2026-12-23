import {ACHIEVEMENTS} from '../data/achievements';
import {GAMES, WORLDS} from '../data/catalog';
import type {PlayerProgress, PlayerStats, WorldId} from '../types/game';

export function calculateStars(accuracy: number, usedHintPenalty = false): number {
  if (accuracy >= 0.9 && !usedHintPenalty) return 3;
  if (accuracy >= 0.85) return 3;
  if (accuracy >= 0.55) return 2;
  return 1;
}

export function calculateScore(
  correct: number,
  total: number,
  level: number,
  streak: number,
  bonus = 0
): number {
  const base = correct * 100;
  const stageBonus = Math.floor(level / 200) * 40;
  const streakBonus = streak * 25;
  const perfection = total > 0 && correct === total ? 150 : 0;
  return base + stageBonus + streakBonus + perfection + bonus;
}

export function computePlayerStats(progress: PlayerProgress, creativeCount = 0): PlayerStats {
  let totalStars = 0;
  let completedLevels = 0;
  let masterStageCompleted = 0;
  const distinctGames = new Set<string>();

  const worldStats = {} as Record<WorldId, {completed: number; stars: number; games: number}>;
  for (const w of WORLDS) {
    worldStats[w.id] = {completed: 0, stars: 0, games: 0};
  }
  const gameToWorld = new Map<string, WorldId>();
  for (const g of GAMES) {
    gameToWorld.set(g.id, g.worldId);
    worldStats[g.worldId].games += 1;
  }

  for (const [key, lp] of Object.entries(progress.levels)) {
    if (!lp.completed) continue;
    completedLevels += 1;
    totalStars += lp.stars;
    const sep = key.lastIndexOf(':');
    const gameId = sep >= 0 ? key.slice(0, sep) : key;
    const lvlNum = sep >= 0 ? parseInt(key.slice(sep + 1), 10) : 1;
    distinctGames.add(gameId);
    if (lvlNum >= 801) masterStageCompleted += 1;
    const worldId = gameToWorld.get(gameId);
    if (worldId) {
      worldStats[worldId].completed += 1;
      worldStats[worldId].stars += lp.stars;
    }
  }

  // Player level curve: every 12 stars advances explorer rank early, scaling gently
  let playerLevel = 1;
  let starsRemaining = totalStars;
  let xpNeeded = 9;
  while (starsRemaining >= xpNeeded) {
    starsRemaining -= xpNeeded;
    playerLevel += 1;
    xpNeeded = Math.min(45, 9 + (playerLevel - 1) * 3);
  }

  return {
    totalStars,
    maxPossibleStars: GAMES.length * 1000 * 3,
    completedLevels,
    playerLevel,
    xpInLevel: starsRemaining,
    xpNeeded,
    worldStats,
    creativeCount,
    distinctGamesPlayed: distinctGames.size,
    masterStageCompleted,
  };
}

export function evaluateAchievements(
  progress: PlayerProgress,
  creativeCount = 0
): {unlockedIds: string[]; newlyUnlocked: string[]} {
  const stats = computePlayerStats(progress, creativeCount);
  const existing = new Set(progress.unlockedAchievements);
  const newlyUnlocked: string[] = [];

  for (const ach of ACHIEVEMENTS) {
    if (existing.has(ach.id)) continue;
    if (ach.metric(progress, stats) >= ach.target) {
      existing.add(ach.id);
      newlyUnlocked.push(ach.id);
    }
  }
  return {
    unlockedIds: Array.from(existing),
    newlyUnlocked,
  };
}
