import {STORY_BANK} from '../data/storyBank';
import {ALPHABET, MEMORY_SETS, SORTER_THEMES, WORD_BANK} from '../data/wordBank';
import type {
  AgeGroup,
  CreativeLevelData,
  MazeLevelData,
  MemoryCardItem,
  MemoryLevelData,
  SlidingPuzzleLevelData,
  SorterLevelData,
  SpotDiffItem,
  SpotDiffLevelData,
  StoryLevelData,
  WordBuilderLevelData,
} from '../types/game';
import {getAgeIndex, getDifficultyFactor, getStageForLevel, type SeededRng} from './rng';

export function generateWordBuilderLevel(
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): WordBuilderLevelData {
  const stage = getStageForLevel(level);
  const diff = getDifficultyFactor(level, ageGroup);
  const bank = WORD_BANK[ageGroup];
  const roundCount = level > 600 ? 4 : 3;
  const picked = rng.shuffle(bank).slice(0, roundCount);

  const rounds = picked.map((entry, idx) => {
    const letters = entry.word.split('');
    let scrambled = rng.shuffle(letters);
    if (scrambled.join('') === entry.word && letters.length > 2) {
      scrambled = [...letters.slice(1), letters[0]];
    }
    const prefillCount =
      diff < 0.2 && entry.word.length >= 4 ? 1 : ageGroup === '5-6' && idx === 0 ? 1 : 0;
    const prefilledIndices = prefillCount > 0 ? [0] : [];
    return {
      id: `wb-${seed}-${idx}`,
      word: entry.word,
      clue: entry.clue,
      emoji: entry.emoji,
      hint: `Starts with "${entry.word[0]}" and has ${entry.word.length} letters.`,
      scrambled,
      prefilledIndices,
    };
  });

  return {kind: 'word_builder', seed, level, stage: stage.name, ageGroup, rounds};
}

export function generateMemoryLevel(
  subMode: string,
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): MemoryLevelData {
  const stage = getStageForLevel(level);
  const diff = getDifficultyFactor(level, ageGroup);
  const pairs = diff < 0.25 ? 4 : diff < 0.55 ? 6 : 8;
  const cols = pairs <= 4 ? 2 : pairs === 6 ? 3 : 4;

  let items: MemoryCardItem[] = [];
  if (subMode === 'letter_match') {
    const letters = rng.shuffle(ALPHABET).slice(0, pairs);
    for (const l of letters) {
      items.push({pairId: l, face: l, label: 'UPPER'});
      items.push({pairId: l, face: l.toLowerCase(), label: 'lower'});
    }
  } else if (subMode === 'picture_match') {
    const set = rng.pick(MEMORY_SETS);
    const chosen = rng.shuffle(set.pairs).slice(0, pairs);
    for (const c of chosen) {
      items.push({pairId: c.label, face: c.face, label: 'Picture'});
      items.push({pairId: c.label, face: c.label, label: 'Word', subLabel: 'word'});
    }
  } else {
    const set = rng.pick(MEMORY_SETS);
    const chosen = rng.shuffle(set.pairs).slice(0, pairs);
    for (const c of chosen) {
      items.push({pairId: c.label, face: c.face, label: c.label});
      items.push({pairId: c.label, face: c.face, label: c.label});
    }
  }

  return {
    kind: 'memory',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    pairs,
    cols,
    mode: subMode === 'picture_match' || subMode === 'letter_match' ? 'picture_match' : 'memory',
    items: rng.shuffle(items),
  };
}

/**
 * Generates a guaranteed solvable Maze using iterative randomized Depth-First Search (Recursive Backtracker).
 * Wall bits: 1 = top, 2 = right, 4 = bottom, 8 = left.
 */
export function generateMazeLevel(
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): MazeLevelData {
  const stage = getStageForLevel(level);
  const diff = getDifficultyFactor(level, ageGroup);
  const cols = diff < 0.25 ? 5 : diff < 0.55 ? 6 : diff < 0.8 ? 7 : 8;
  const rows = cols;

  const walls: number[][] = Array.from({length: rows}, () => Array(cols).fill(15));
  const visited: boolean[][] = Array.from({length: rows}, () => Array(cols).fill(false));
  const stack: Array<{r: number; c: number}> = [{r: 0, c: 0}];
  visited[0][0] = true;

  const dirs = [
    {dr: -1, dc: 0, bit: 1, opp: 4},
    {dr: 0, dc: 1, bit: 2, opp: 8},
    {dr: 1, dc: 0, bit: 4, opp: 1},
    {dr: 0, dc: -1, bit: 8, opp: 2},
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors = rng
      .shuffle(dirs)
      .map((d) => ({...d, nr: cur.r + d.dr, nc: cur.c + d.dc}))
      .filter((n) => n.nr >= 0 && n.nr < rows && n.nc >= 0 && n.nc < cols && !visited[n.nr][n.nc]);
    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const next = neighbors[0];
      walls[cur.r][cur.c] &= ~next.bit;
      walls[next.nr][next.nc] &= ~next.opp;
      visited[next.nr][next.nc] = true;
      stack.push({r: next.nr, c: next.nc});
    }
  }

  // Place 3 collectible stars inside the maze
  const stars: Array<{r: number; c: number}> = [];
  const candidates: Array<{r: number; c: number}> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 && c === 0) || (r === rows - 1 && c === cols - 1)) continue;
      candidates.push({r, c});
    }
  }
  stars.push(...rng.shuffle(candidates).slice(0, 3));

  const themes = [
    {player: '🦊', goal: '⭐'},
    {player: '🚀', goal: '🪐'},
    {player: '🐝', goal: '🌻'},
    {player: '🐢', goal: '🏝️'},
    {player: '🐧', goal: '🐟'},
  ];

  return {
    kind: 'maze',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    rows,
    cols,
    walls,
    start: {r: 0, c: 0},
    goal: {r: rows - 1, c: cols - 1},
    stars,
    themeEmoji: rng.pick(themes),
  };
}

export function generateSorterLevel(
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): SorterLevelData {
  const stage = getStageForLevel(level);
  const diff = getDifficultyFactor(level, ageGroup);
  const theme = SORTER_THEMES[(level + rng.int(0, SORTER_THEMES.length - 1)) % SORTER_THEMES.length];
  const count = Math.min(10, Math.round(6 + diff * 4));
  const items = rng
    .shuffle(theme.items)
    .slice(0, count)
    .map((it, idx) => ({
      id: `sort-${seed}-${idx}`,
      label: it.label,
      emoji: it.emoji,
      categoryIndex: it.categoryIndex,
    }));

  return {
    kind: 'sorter',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    prompt: theme.prompt,
    categories: [...theme.categories],
    items,
    hint: theme.hint,
  };
}

export function generateSpotDiffLevel(
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): SpotDiffLevelData {
  const stage = getStageForLevel(level);
  const diff = getDifficultyFactor(level, ageGroup);
  const scenes = [
    {
      title: 'Sunny Meadow',
      bg: 'linear-gradient(180deg, #BAE6FD 0%, #DCFCE7 100%)',
      pool: ['🌳', '🌻', '🦋', '☁️', '🍎', '🐝', '🐞', '🍄', '🌷', '🐦', '🦊', '🍓'],
    },
    {
      title: 'Ocean Reef',
      bg: 'linear-gradient(180deg, #E0F2FE 0%, #7DD3FC 100%)',
      pool: ['🐟', '🐙', '🦀', '🐚', '⭐', '🐢', '🐳', '🪼', '🪸', '🫧', '🐬', '⚓'],
    },
    {
      title: 'Starry Orbit',
      bg: 'linear-gradient(180deg, #1E1B4B 0%, #312E81 100%)',
      pool: ['🚀', '🪐', '⭐', '🌙', '☄️', '🛸', '🌍', '✨', '👩‍🚀', '🛰️', '☀️', '🌟'],
    },
    {
      title: 'Toybox Park',
      bg: 'linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%)',
      pool: ['🎈', '🪁', '⚽', '🎁', '🧸', '🚂', '🎨', '🥁', '🚗', '🍦', '🧁', '🎯'],
    },
  ];
  const scene = rng.pick(scenes);
  const totalSlots = 9;
  const diffCount = diff < 0.35 ? 3 : diff < 0.7 ? 4 : 5;
  const chosen = rng.shuffle(scene.pool);
  const diffIndices = new Set(rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, diffCount));

  // Fixed balanced 3x3 grid coordinates with gentle deterministic jitter so nothing overlaps
  const items: SpotDiffItem[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 18 + col * 32 + rng.int(-5, 5);
    const y = 20 + row * 30 + rng.int(-5, 5);
    const isDiff = diffIndices.has(i);
    const baseEmoji = chosen[i];
    const altEmoji = isDiff ? chosen[totalSlots + (i % (chosen.length - totalSlots))] || '💎' : baseEmoji;
    items.push({
      id: `sd-${seed}-${i}`,
      x,
      y,
      size: rng.int(26, 34),
      baseEmoji,
      altEmoji,
      isDiff,
      diffLabel: isDiff ? `Changed ${baseEmoji} to ${altEmoji}` : undefined,
    });
  }

  return {
    kind: 'spot_diff',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    sceneTitle: scene.title,
    bgTint: scene.bg,
    diffCount,
    items,
  };
}

/**
 * Generates a guaranteed solvable sliding puzzle by performing legal blank moves from solved state.
 */
export function generateSlidingPuzzleLevel(
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): SlidingPuzzleLevelData {
  const stage = getStageForLevel(level);
  const ageIdx = getAgeIndex(ageGroup);
  const size: 3 | 4 = level > 700 && ageIdx >= 2 ? 4 : 3;
  const total = size * size;
  const tiles = Array.from({length: total}, (_, i) => (i + 1) % total); // 1..n-1, 0

  const shuffleSteps = size === 3 ? Math.min(60, 12 + Math.floor(level / 20)) : Math.min(80, 28 + Math.floor(level / 30));
  let blank = total - 1;
  let lastBlank = -1;

  for (let s = 0; s < shuffleSteps; s++) {
    const br = Math.floor(blank / size);
    const bc = blank % size;
    const moves: number[] = [];
    if (br > 0) moves.push(blank - size);
    if (br < size - 1) moves.push(blank + size);
    if (bc > 0) moves.push(blank - 1);
    if (bc < size - 1) moves.push(blank + 1);
    const filtered = moves.filter((m) => m !== lastBlank);
    const pick = rng.pick(filtered.length > 0 ? filtered : moves);
    [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
    lastBlank = blank;
    blank = pick;
  }

  // Ensure it's not accidentally already solved
  if (tiles.every((v, i) => v === (i + 1) % total)) {
    [tiles[total - 1], tiles[total - 2]] = [tiles[total - 2], tiles[total - 1]];
  }

  return {
    kind: 'sliding_puzzle',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    size,
    tiles,
    targetMoves: Math.round(shuffleSteps * 1.6 + 8),
    themeLabel: level % 2 === 0 ? 'Number Order' : 'Star Tiles',
  };
}

export function generateStoryLevel(
  subMode: string,
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): StoryLevelData {
  const stage = getStageForLevel(level);
  const matching = STORY_BANK.filter((s) => s.theme === subMode);
  const pool = matching.length > 0 ? matching : STORY_BANK;
  const tpl = pool[(level - 1) % pool.length];
  const bonusPrompt =
    stage.name === 'Beginner'
      ? 'What is the main lesson of this story?'
      : 'Which value shone brightest in this tale?';
  const morals = STORY_BANK.map((s) => s.moral).filter((m) => m !== tpl.moral);
  const q2Options = rng.shuffle([tpl.moral, ...rng.shuffle(morals).slice(0, 3)]);

  return {
    kind: 'story',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    storyTitle: `${tpl.title} · Ch. ${((level - 1) % 5) + 1}`,
    moral: tpl.moral,
    pages: tpl.pages,
    questions: [
      {
        id: `sq-${seed}-0`,
        prompt: tpl.question.prompt,
        options: [...tpl.question.options],
        answerIndex: tpl.question.answerIndex,
        hint: tpl.question.hint,
        explanation: tpl.question.explanation,
      },
      {
        id: `sq-${seed}-1`,
        prompt: bonusPrompt,
        options: q2Options,
        answerIndex: q2Options.indexOf(tpl.moral),
        hint: 'Remember the warm ending on the final page.',
        explanation: `The story teaches: “${tpl.moral}”`,
      },
    ],
  };
}

export function generateCreativeLevel(
  subMode: string,
  level: number,
  ageGroup: AgeGroup,
  seed: number,
  rng: SeededRng
): CreativeLevelData {
  const stage = getStageForLevel(level);
  const mode = (['draw', 'color', 'shapes', 'pattern', 'emoji'].includes(subMode)
    ? subMode
    : 'draw') as CreativeLevelData['mode'];

  const prompts: Record<CreativeLevelData['mode'], Array<{title: string; desc: string}>> = {
    draw: [
      {title: 'Draw a Friendly Monster', desc: 'Give it silly eyes, colorful stripes, and a happy grin!'},
      {title: 'Design Your Dream Rocket', desc: 'Paint bright flames, stars, and big windows.'},
      {title: 'Create a Sunny Treehouse', desc: 'Sketch tall branches, ladders, and fluffy clouds.'},
      {title: 'Sketch an Underwater Castle', desc: 'Add bubbly fish, seaweed, and shiny coral towers.'},
      {title: 'Paint a Magical Rainbow', desc: 'Arc seven bright hues over green rolling hills.'},
    ],
    color: [
      {title: 'Rainbow Butterfly', desc: 'Tap cheerful colors onto every wing and meadow petal.'},
      {title: 'Little Rocket Ship', desc: 'Color the cabin, booster fins, and glowing star.'},
      {title: 'Cozy Garden House', desc: 'Make the roof, door, sky, and sunny flowers pop!'},
    ],
    shapes: [
      {title: 'Build a Cool Robot', desc: 'Combine squares, circles, and triangles into a buddy.'},
      {title: 'Design a Fantasy Castle', desc: 'Stack towers, roofs, and shimmering diamond windows.'},
      {title: 'Make a Flying Kite', desc: 'Balance bold diamonds and bright stars in the sky.'},
    ],
    pattern: [
      {title: 'Royal Mosaic Quilt', desc: 'Craft a bright repeating pattern across the tiles.'},
      {title: 'Candy Checkerboard', desc: 'Alternate two or three cheerful colors evenly.'},
      {title: 'Starlight Border', desc: 'Design a glowing symmetric frame pattern.'},
    ],
    emoji: [
      {title: 'Happy Picnic Poster', desc: 'Arrange snacks, bugs, flowers, and sunshine stickers.'},
      {title: 'Cosmic Space Scene', desc: 'Stamp planets, rockets, comets, and stars together.'},
      {title: 'Animal Parade Card', desc: 'Gather cute animal friends for a joyful parade.'},
    ],
  };

  const palettes = [
    ['#EF4444', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6', '#EC4899'],
    ['#0284C7', '#38BDF8', '#FACC15', '#FB923C', '#22C55E', '#FFFFFF'],
    ['#F43F5E', '#F97316', '#EAB308', '#14B8A6', '#6366F1', '#1E293B'],
  ];

  const chosen = rng.pick(prompts[mode]);
  const templates = ['butterfly', 'rocket', 'house'];
  const emojiSets = [
    ['🦊', '🐼', '🦁', '🐸', '🦋', '🌻', '🌈', '⭐', '🍎', '🎈', '🚀', '🎨'],
    ['🚀', '🪐', '🌙', '☀️', '⭐', '☄️', '🌍', '🛸', '✨', '👩‍🚀', '🔭', '💫'],
    ['🌳', '🌷', '🍄', '🍓', '🐝', '🐞', '🐦', '☁️', '☀️', '🦋', '🍀', '🎈'],
  ];

  return {
    kind: 'creative',
    seed,
    level,
    stage: stage.name,
    ageGroup,
    mode,
    promptTitle: chosen.title,
    promptDesc: chosen.desc,
    suggestedColors: rng.pick(palettes),
    templateId: templates[(level - 1) % templates.length],
    emojiPalette: rng.pick(emojiSets),
  };
}
