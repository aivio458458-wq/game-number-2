import {GAME_BY_ID} from '../data/catalog';
import type {AgeGroup, AnyLevelData} from '../types/game';
import {
  generateCreativeLevel,
  generateMazeLevel,
  generateMemoryLevel,
  generateSlidingPuzzleLevel,
  generateSorterLevel,
  generateSpotDiffLevel,
  generateStoryLevel,
  generateWordBuilderLevel,
} from './puzzleGenerator';
import {generateQuizQuestions} from './questionGenerator';
import {clampLevel, computeLevelSeed, createRng, getStageForLevel} from './rng';

/**
 * Generates any single level (1..1000) deterministically on demand.
 * Zero preloading of all 1000 levels in memory — lightweight even on low-end Android phones.
 */
export function generateLevelData(
  gameId: string,
  levelInput: number,
  ageGroup: AgeGroup
): AnyLevelData {
  const game = GAME_BY_ID[gameId];
  if (!game) {
    throw new Error(`Unknown gameId: ${gameId}`);
  }
  const level = clampLevel(levelInput);
  const seed = computeLevelSeed(gameId, level, ageGroup);
  const rng = createRng(seed);
  const stage = getStageForLevel(level);

  switch (game.engine) {
    case 'word_builder':
      return generateWordBuilderLevel(level, ageGroup, seed, rng);
    case 'memory':
    case 'picture_match':
      return generateMemoryLevel(game.subMode, level, ageGroup, seed, rng);
    case 'maze':
      return generateMazeLevel(level, ageGroup, seed, rng);
    case 'sorter':
      return generateSorterLevel(level, ageGroup, seed, rng);
    case 'spot_diff':
      return generateSpotDiffLevel(level, ageGroup, seed, rng);
    case 'sliding_puzzle':
      return generateSlidingPuzzleLevel(level, ageGroup, seed, rng);
    case 'story':
      return generateStoryLevel(game.subMode, level, ageGroup, seed, rng);
    case 'creative':
      return generateCreativeLevel(game.subMode, level, ageGroup, seed, rng);
    case 'quiz':
    default: {
      const questions = generateQuizQuestions(game.subMode, level, ageGroup, rng);
      return {
        kind: 'quiz',
        seed,
        level,
        stage: stage.name,
        ageGroup,
        timedSeconds: game.subMode === 'math_race' ? (ageGroup === '5-6' ? 90 : 75) : undefined,
        questions,
      };
    }
  }
}

export {
  DIFFICULTY_STAGES,
  MAX_LEVELS_PER_GAME,
  clampLevel,
  computeLevelSeed,
  getStageForLevel,
  getTodayKey,
} from './rng';
