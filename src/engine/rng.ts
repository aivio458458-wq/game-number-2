import type {AgeGroup, DifficultyStage, StageMeta} from '../types/game';

export const MAX_LEVELS_PER_GAME = 1000;

export const DIFFICULTY_STAGES: StageMeta[] = [
  {
    name: 'Beginner',
    start: 1,
    end: 200,
    color: '#059669',
    bg: '#ECFDF5',
    description: 'Shuruati aasaan aur mazedaar sawal',
  },
  {
    name: 'Explorer',
    start: 201,
    end: 400,
    color: '#0284C7',
    bg: '#F0F9FF',
    description: 'Naye isharay aur dilchasp mashq',
  },
  {
    name: 'Challenger',
    start: 401,
    end: 600,
    color: '#D97706',
    bg: '#FFFBEB',
    description: 'Barhe puzzles aur tez dimagh',
  },
  {
    name: 'Expert',
    start: 601,
    end: 800,
    color: '#EA580C',
    bg: '#FFF7ED',
    description: 'Yadasht aur raftaar ko aur nikhaarein',
  },
  {
    name: 'Master',
    start: 801,
    end: 1000,
    color: '#9333EA',
    bg: '#FAF5FF',
    description: 'WonderKids ke sab se barhe challenges',
  },
];

export function clampLevel(level: number): number {
  if (!Number.isFinite(level)) return 1;
  return Math.max(1, Math.min(MAX_LEVELS_PER_GAME, Math.floor(level)));
}

export function getStageForLevel(level: number): StageMeta {
  const safe = clampLevel(level);
  for (const stage of DIFFICULTY_STAGES) {
    if (safe >= stage.start && safe <= stage.end) return stage;
  }
  return DIFFICULTY_STAGES[0];
}

export function getStageIndex(stage: DifficultyStage): number {
  return DIFFICULTY_STAGES.findIndex((s) => s.name === stage);
}

export function getAgeIndex(age: AgeGroup): number {
  switch (age) {
    case '5-6':
      return 0;
    case '7-8':
      return 1;
    case '9-10':
      return 2;
    case '11-12':
      return 3;
  }
}

/**
 * Computes a deterministic 32-bit seed from gameId, level (1..1000), and ageGroup.
 */
export function computeLevelSeed(gameId: string, level: number, ageGroup: AgeGroup): number {
  const input = `${gameId}::L${clampLevel(level)}::A${ageGroup}`;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Deterministic Mulberry32 PRNG — lightweight, fast, repeatable on every device.
 */
export function createRng(seed: number) {
  let a = seed >>> 0;
  const next = (): number => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min: number, max: number): number {
      const lo = Math.ceil(Math.min(min, max));
      const hi = Math.floor(Math.max(min, max));
      return Math.floor(next() * (hi - lo + 1)) + lo;
    },
    pick<T>(arr: readonly T[]): T {
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle<T>(arr: readonly T[]): T[] {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

export type SeededRng = ReturnType<typeof createRng>;

/**
 * Normalized difficulty score from 0.0 (easiest) to 1.0 (hardest) combining level + age.
 */
export function getDifficultyFactor(level: number, ageGroup: AgeGroup): number {
  const stageProgress = (clampLevel(level) - 1) / (MAX_LEVELS_PER_GAME - 1);
  const ageBase = getAgeIndex(ageGroup) / 3;
  return Math.min(1, Math.max(0, stageProgress * 0.65 + ageBase * 0.35));
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
