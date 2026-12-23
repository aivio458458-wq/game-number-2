import type {
  AgeGroup,
  CreativeArtwork,
  LevelProgress,
  ParentSettings,
  PlayerProgress,
  SoundPrefs,
} from '../types/game';
import {clampLevel, getTodayKey} from './rng';

const STORAGE_KEY = 'wonderkids_ai_progress_v1';
const DB_NAME = 'wonderkids_ai_db';
const DB_STORE = 'artworks';

export const DEFAULT_PROGRESS: PlayerProgress = {
  version: 1,
  playerName: 'Explorer',
  ageGroup: '7-8',
  sound: {
    enabled: false, // Disabled until enabled by the user
    sfx: true,
    music: false,
  },
  parent: {
    dailyLimitMinutes: 0,
    hintsAlwaysVisible: false,
    reduceEffects: false,
  },
  bookmarks: ['abc-adventure', 'math-addition', 'game-memory', 'creative-drawing'],
  unlockedAchievements: [],
  dailyCompletedDates: [],
  levels: {},
  totalPlays: 0,
  totalCorrect: 0,
  bestStreak: 0,
};

export function levelKey(gameId: string, level: number): string {
  return `${gameId}:${clampLevel(level)}`;
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {...DEFAULT_PROGRESS, levels: {}, bookmarks: [...DEFAULT_PROGRESS.bookmarks]};
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      sound: {...DEFAULT_PROGRESS.sound, ...(parsed.sound || {})},
      parent: {...DEFAULT_PROGRESS.parent, ...(parsed.parent || {})},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [...DEFAULT_PROGRESS.bookmarks],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
    };
  } catch {
    return {...DEFAULT_PROGRESS, levels: {}, bookmarks: [...DEFAULT_PROGRESS.bookmarks]};
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Handle quota gracefully without crashing gameplay
  }
}

export function recordLevelResult(
  current: PlayerProgress,
  gameId: string,
  level: number,
  stars: number,
  score: number,
  correctCount = 0,
  streak = 0,
  isDaily = false
): PlayerProgress {
  const key = levelKey(gameId, level);
  const prev: LevelProgress = current.levels[key] || {
    completed: false,
    stars: 0,
    bestScore: 0,
    plays: 0,
    updatedAt: 0,
  };
  const clampedStars = Math.max(1, Math.min(3, Math.round(stars)));
  const updated: LevelProgress = {
    completed: true,
    stars: Math.max(prev.stars, clampedStars),
    bestScore: Math.max(prev.bestScore, Math.round(score)),
    plays: prev.plays + 1,
    updatedAt: Date.now(),
  };
  const today = getTodayKey();
  const dailyCompletedDates =
    isDaily && !current.dailyCompletedDates.includes(today)
      ? [...current.dailyCompletedDates, today]
      : current.dailyCompletedDates;

  return {
    ...current,
    levels: {
      ...current.levels,
      [key]: updated,
    },
    totalPlays: current.totalPlays + 1,
    totalCorrect: current.totalCorrect + correctCount,
    bestStreak: Math.max(current.bestStreak, streak),
    dailyCompletedDates,
    lastPlayedGameId: gameId,
    lastPlayedLevel: clampLevel(level),
  };
}

export function setAgeGroup(current: PlayerProgress, ageGroup: AgeGroup): PlayerProgress {
  return {...current, ageGroup};
}

export function setSoundPrefs(current: PlayerProgress, patch: Partial<SoundPrefs>): PlayerProgress {
  return {...current, sound: {...current.sound, ...patch}};
}

export function setParentSettings(
  current: PlayerProgress,
  patch: Partial<ParentSettings>
): PlayerProgress {
  return {...current, parent: {...current.parent, ...patch}};
}

export function toggleBookmark(current: PlayerProgress, gameId: string): PlayerProgress {
  const exists = current.bookmarks.includes(gameId);
  return {
    ...current,
    bookmarks: exists
      ? current.bookmarks.filter((id) => id !== gameId)
      : [gameId, ...current.bookmarks].slice(0, 12),
  };
}

export function getLevelProgress(
  progress: PlayerProgress,
  gameId: string,
  level: number
): LevelProgress | undefined {
  return progress.levels[levelKey(gameId, level)];
}

export function getGameSummary(progress: PlayerProgress, gameId: string) {
  let completed = 0;
  let stars = 0;
  let bestScore = 0;
  const prefix = `${gameId}:`;
  for (const [k, v] of Object.entries(progress.levels)) {
    if (k.startsWith(prefix) && v.completed) {
      completed += 1;
      stars += v.stars;
      if (v.bestScore > bestScore) bestScore = v.bestScore;
    }
  }
  return {completed, stars, bestScore};
}

export function resetAllProgress(): PlayerProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  clearArtworks().catch(() => {});
  return {...DEFAULT_PROGRESS, levels: {}, bookmarks: [...DEFAULT_PROGRESS.bookmarks]};
}

export function exportProgressJson(progress: PlayerProgress): string {
  return JSON.stringify(progress, null, 2);
}

/* ---------------- IndexedDB storage for Creative Studio artwork gallery ---------------- */

function openArtworkDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, {keyPath: 'id'});
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveArtwork(art: CreativeArtwork): Promise<void> {
  const db = await openArtworkDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(art);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function listArtworks(): Promise<CreativeArtwork[]> {
  const db = await openArtworkDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).getAll();
      req.onsuccess = () => {
        const items = (req.result as CreativeArtwork[]) || [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items.slice(0, 40));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function deleteArtwork(id: string): Promise<void> {
  const db = await openArtworkDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearArtworks(): Promise<void> {
  const db = await openArtworkDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
