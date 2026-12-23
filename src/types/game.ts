export type AgeGroup = '5-6' | '7-8' | '9-10' | '11-12';

export type DifficultyStage = 'Beginner' | 'Explorer' | 'Challenger' | 'Expert' | 'Master';

export type WorldId =
  | 'abc'
  | 'math'
  | 'science'
  | 'world'
  | 'gamezone'
  | 'story'
  | 'creative'
  | 'quiz';

export type GameEngineType =
  | 'quiz'
  | 'word_builder'
  | 'memory'
  | 'picture_match'
  | 'maze'
  | 'sorter'
  | 'spot_diff'
  | 'sliding_puzzle'
  | 'story'
  | 'creative';

export interface WorldDef {
  id: WorldId;
  name: string;
  shortName: string;
  tagline: string;
  accent: string;
  shadow: string;
  bgGradient: string;
  textColor: string;
  iconKey: string;
  artwork?: string;
}

export interface GameDef {
  id: string;
  worldId: WorldId;
  title: string;
  shortDesc: string;
  instructions: string;
  engine: GameEngineType;
  subMode: string;
  color: string;
  shadow: string;
  iconKey: string;
  featured?: boolean;
}

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0..3
  bestScore: number;
  plays: number;
  updatedAt: number;
}

export interface CreativeArtwork {
  id: string;
  gameId: string;
  level: number;
  title: string;
  dataUrl: string;
  createdAt: number;
}

export interface SoundPrefs {
  enabled: boolean; // Must stay false until user explicitly enables sound
  sfx: boolean;
  music: boolean;
}

export interface ParentSettings {
  dailyLimitMinutes: number; // 0 = unlimited
  hintsAlwaysVisible: boolean;
  reduceEffects: boolean;
}

export interface PlayerProgress {
  version: number;
  playerName: string;
  ageGroup: AgeGroup;
  sound: SoundPrefs;
  parent: ParentSettings;
  bookmarks: string[];
  unlockedAchievements: string[];
  dailyCompletedDates: string[];
  levels: Record<string, LevelProgress>; // key: `${gameId}:${level}`
  totalPlays: number;
  totalCorrect: number;
  bestStreak: number;
  lastPlayedGameId?: string;
  lastPlayedLevel?: number;
}

export interface StageMeta {
  name: DifficultyStage;
  start: number;
  end: number;
  color: string;
  bg: string;
  description: string;
}

export interface VisualItem {
  kind: 'count' | 'flag' | 'shapes' | 'pattern' | 'clock' | 'letter_tile' | 'emoji_badge';
  emoji?: string;
  count?: number;
  flagCode?: string;
  sequence?: string[];
  highlight?: string;
  subLabel?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  hint: string;
  explanation: string;
  visual?: VisualItem;
}

export interface QuizLevelData {
  kind: 'quiz';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  timedSeconds?: number;
  questions: QuizQuestion[];
}

export interface WordBuilderRound {
  id: string;
  word: string;
  clue: string;
  emoji: string;
  hint: string;
  scrambled: string[];
  prefilledIndices: number[];
}

export interface WordBuilderLevelData {
  kind: 'word_builder';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  rounds: WordBuilderRound[];
}

export interface MemoryCardItem {
  pairId: string;
  face: string;
  label: string;
  subLabel?: string;
}

export interface MemoryLevelData {
  kind: 'memory';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  pairs: number;
  cols: number;
  mode: 'memory' | 'picture_match';
  items: MemoryCardItem[];
}

export interface MazeLevelData {
  kind: 'maze';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  rows: number;
  cols: number;
  walls: number[][]; // bitmask: 1=top, 2=right, 4=bottom, 8=left
  start: {r: number; c: number};
  goal: {r: number; c: number};
  stars: Array<{r: number; c: number}>;
  themeEmoji: {player: string; goal: string};
}

export interface SorterItem {
  id: string;
  label: string;
  emoji: string;
  categoryIndex: number;
}

export interface SorterLevelData {
  kind: 'sorter';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  prompt: string;
  categories: string[];
  items: SorterItem[];
  hint: string;
}

export interface SpotDiffItem {
  id: string;
  x: number; // 0..100 %
  y: number; // 0..100 %
  size: number;
  baseEmoji: string;
  altEmoji: string;
  baseRotate?: number;
  altRotate?: number;
  isDiff: boolean;
  diffLabel?: string;
}

export interface SpotDiffLevelData {
  kind: 'spot_diff';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  sceneTitle: string;
  bgTint: string;
  diffCount: number;
  items: SpotDiffItem[];
}

export interface SlidingPuzzleLevelData {
  kind: 'sliding_puzzle';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  size: 3 | 4;
  tiles: number[]; // 0 represents blank
  targetMoves: number;
  themeLabel: string;
  useLetters?: boolean;
}

export interface StoryPage {
  title: string;
  text: string;
  emoji: string;
  accent: string;
  choice?: {
    prompt: string;
    options: Array<{label: string; feedback: string}>;
  };
}

export interface StoryLevelData {
  kind: 'story';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  storyTitle: string;
  moral: string;
  pages: StoryPage[];
  questions: QuizQuestion[];
}

export interface CreativeLevelData {
  kind: 'creative';
  seed: number;
  level: number;
  stage: DifficultyStage;
  ageGroup: AgeGroup;
  mode: 'draw' | 'color' | 'shapes' | 'pattern' | 'emoji';
  promptTitle: string;
  promptDesc: string;
  suggestedColors: string[];
  templateId: string;
  targetPattern?: string[];
  emojiPalette?: string[];
}

export type AnyLevelData =
  | QuizLevelData
  | WordBuilderLevelData
  | MemoryLevelData
  | MazeLevelData
  | SorterLevelData
  | SpotDiffLevelData
  | SlidingPuzzleLevelData
  | StoryLevelData
  | CreativeLevelData;

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  target: number;
  metric: (progress: PlayerProgress, stats: PlayerStats) => number;
}

export interface PlayerStats {
  totalStars: number;
  maxPossibleStars: number;
  completedLevels: number;
  playerLevel: number;
  xpInLevel: number;
  xpNeeded: number;
  worldStats: Record<WorldId, {completed: number; stars: number; games: number}>;
  creativeCount: number;
  distinctGamesPlayed: number;
  masterStageCompleted: number;
}

export type ActiveRoute =
  | {name: 'home'}
  | {name: 'worlds'}
  | {name: 'world'; worldId: WorldId}
  | {name: 'levels'; gameId: string}
  | {name: 'play'; gameId: string; level: number; isDaily?: boolean}
  | {name: 'daily'}
  | {name: 'achievements'}
  | {name: 'settings'};
