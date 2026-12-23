import {
  ANIMAL_BANK,
  BODY_BANK,
  BRAIN_RIDDLES,
  ENGLISH_BANK,
  FLAG_BANK,
  GEOGRAPHY_BANK,
  GK_EXTRA_BANK,
  NATURE_BANK,
  PLANT_BANK,
  SPACE_BANK,
  WEATHER_BANK,
  type BankQuestion,
} from '../data/quizBank';
import {ALPHABET, PHONICS_WORDS, WORD_BANK} from '../data/wordBank';
import type {AgeGroup, QuizQuestion} from '../types/game';
import {getAgeIndex, getDifficultyFactor, type SeededRng} from './rng';

function ensureValidOptions(
  correct: string,
  candidates: string[],
  rng: SeededRng
): {options: string[]; answerIndex: number} {
  const unique = new Set<string>([correct]);
  const shuffled = rng.shuffle(candidates);
  for (const c of shuffled) {
    if (unique.size >= 4) break;
    if (c && c !== correct) unique.add(c);
  }
  const fallbackPool = ['0', '1', '2', '3', 'A', 'B', 'C', 'D', 'None'];
  for (const f of fallbackPool) {
    if (unique.size >= 4) break;
    unique.add(f);
  }
  const options = rng.shuffle(Array.from(unique));
  const answerIndex = options.indexOf(correct);
  return {options, answerIndex: Math.max(0, answerIndex)};
}

function numericDistractors(answer: number, rng: SeededRng, minVal = 0): string[] {
  const set = new Set<string>();
  const spreads = [1, 2, 3, 4, 5, 10, -1, -2, -3, -4, -5, -10];
  for (const s of rng.shuffle(spreads)) {
    const val = answer + s;
    if (val >= minVal && val !== answer) set.add(String(val));
    if (set.size >= 6) break;
  }
  let extra = answer + 6;
  while (set.size < 6) {
    if (extra !== answer) set.add(String(extra));
    extra += 1;
  }
  return Array.from(set);
}

function fromBank(bank: BankQuestion[], rng: SeededRng, idPrefix: string): QuizQuestion {
  const item = rng.pick(bank);
  const correct = item.options[item.answerIndex];
  const shuffled = ensureValidOptions(correct, [...item.options], rng);
  return {
    id: `${idPrefix}-${Math.floor(rng.next() * 1e6)}`,
    prompt: item.prompt,
    options: shuffled.options,
    answerIndex: shuffled.answerIndex,
    hint: item.hint,
    explanation: item.explanation,
    visual: item.emoji ? {kind: 'emoji_badge', emoji: item.emoji} : undefined,
  };
}

function generateCounting(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const countEmojis = ['🍎', '⭐', '🐸', '🍓', '🎈', '🐟', '🍪', '🌼', '🦋', '🚗'];
  const emoji = rng.pick(countEmojis);
  const maxN = Math.min(20, Math.round(4 + ageIdx * 3 + diff * 10));
  const minN = Math.max(1, Math.round(1 + diff * 3));
  const count = rng.int(minN, Math.max(minN + 1, maxN));
  const {options, answerIndex} = ensureValidOptions(
    String(count),
    numericDistractors(count, rng, 1),
    rng
  );
  return {
    id,
    prompt: 'How many items do you see?',
    options,
    answerIndex,
    hint: 'Count slowly from left to right, row by row.',
    explanation: `There are ${count} ${emoji} items in total.`,
    visual: {kind: 'count', emoji, count},
  };
}

function generateAddition(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const maxAdd =
    ageIdx === 0
      ? Math.round(5 + diff * 10)
      : ageIdx === 1
        ? Math.round(10 + diff * 25)
        : ageIdx === 2
          ? Math.round(20 + diff * 70)
          : Math.round(35 + diff * 140);
  const a = rng.int(1, maxAdd);
  const b = rng.int(1, maxAdd);
  const sum = a + b;
  const {options, answerIndex} = ensureValidOptions(
    String(sum),
    numericDistractors(sum, rng, 1),
    rng
  );
  return {
    id,
    prompt: `${a} + ${b} = ?`,
    options,
    answerIndex,
    hint:
      a <= 12 && b <= 12
        ? `Start at ${Math.max(a, b)} and count up ${Math.min(a, b)} steps.`
        : `Add the tens first, then the ones!`,
    explanation: `${a} + ${b} equals ${sum}.`,
    visual:
      ageIdx === 0 && a <= 6 && b <= 6
        ? {kind: 'count', emoji: '🌟', count: a, subLabel: `plus ${b} more`}
        : undefined,
  };
}

function generateSubtraction(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const maxVal =
    ageIdx === 0
      ? Math.round(8 + diff * 10)
      : ageIdx === 1
        ? Math.round(15 + diff * 30)
        : ageIdx === 2
          ? Math.round(25 + diff * 75)
          : Math.round(40 + diff * 150);
  const a = rng.int(4, maxVal);
  const b = rng.int(1, Math.max(1, a - 1));
  const ans = a - b;
  const {options, answerIndex} = ensureValidOptions(
    String(ans),
    numericDistractors(ans, rng, 0),
    rng
  );
  return {
    id,
    prompt: `${a} − ${b} = ?`,
    options,
    answerIndex,
    hint: `Think: ${b} plus what number equals ${a}?`,
    explanation: `${a} take away ${b} leaves ${ans}.`,
  };
}

function generateMultiplication(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const maxA = ageIdx === 0 ? Math.round(3 + diff * 3) : Math.round(4 + ageIdx * 2 + diff * 6);
  const maxB = ageIdx === 0 ? 5 : Math.round(5 + ageIdx * 2 + diff * 5);
  const a = rng.int(2, Math.min(14, maxA));
  const b = rng.int(2, Math.min(12, maxB));
  const ans = a * b;
  const distractors = [
    String(ans + a),
    String(Math.max(1, ans - a)),
    String(ans + b),
    String(a + b),
    String(ans + rng.int(1, 5)),
  ];
  const {options, answerIndex} = ensureValidOptions(String(ans), distractors, rng);
  return {
    id,
    prompt: `${a} × ${b} = ?`,
    options,
    answerIndex,
    hint: `Add ${a} together ${b} times!`,
    explanation: `${a} groups of ${b} equals ${ans}.`,
  };
}

function generateDivision(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const maxDiv = ageIdx === 0 ? 4 : Math.round(4 + ageIdx * 2 + diff * 6);
  const divisor = rng.int(2, Math.min(12, maxDiv));
  const quotient = rng.int(2, Math.min(12, Math.round(4 + ageIdx * 2 + diff * 6)));
  const dividend = divisor * quotient;
  const {options, answerIndex} = ensureValidOptions(
    String(quotient),
    numericDistractors(quotient, rng, 1),
    rng
  );
  return {
    id,
    prompt: `${dividend} ÷ ${divisor} = ?`,
    options,
    answerIndex,
    hint: `Ask yourself: ${divisor} × ? = ${dividend}.`,
    explanation: `${dividend} shared into ${divisor} equal groups gives ${quotient} each.`,
  };
}

function generateSequence(
  rng: SeededRng,
  diff: number,
  ageIdx: number,
  id: string
): QuizQuestion {
  const stepPool =
    ageIdx === 0
      ? [1, 2, 3]
      : ageIdx === 1
        ? [2, 3, 4, 5, 10]
        : [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
  const step = rng.pick(stepPool);
  const start = rng.int(1, Math.round(8 + diff * 25));
  const goingUp = diff < 0.25 ? true : rng.next() > 0.3;
  const seq: number[] = [];
  for (let i = 0; i < 5; i++) {
    seq.push(goingUp ? start + i * step : start + (4 - i) * step);
  }
  const missingIdx = rng.int(2, 4);
  const answer = seq[missingIdx];
  const displaySeq = seq.map((n, i) => (i === missingIdx ? '?' : String(n)));
  const {options, answerIndex} = ensureValidOptions(
    String(answer),
    numericDistractors(answer, rng, 0),
    rng
  );
  return {
    id,
    prompt: 'Which number completes the pattern?',
    options,
    answerIndex,
    hint: `Each number changes by ${goingUp ? '+' : '−'}${step}.`,
    explanation: `The pattern counts by ${step}s (${seq.join(', ')}).`,
    visual: {kind: 'pattern', sequence: displaySeq},
  };
}

function generateAbcAdventure(
  rng: SeededRng,
  ageIdx: number,
  id: string
): QuizQuestion {
  const mode = rng.int(0, 2);
  if (mode === 0) {
    const letter = rng.pick(ALPHABET);
    const info = PHONICS_WORDS[letter];
    const distractors = rng.shuffle(ALPHABET.filter((l) => l !== letter)).slice(0, 5);
    const {options, answerIndex} = ensureValidOptions(letter, distractors, rng);
    return {
      id,
      prompt: `Which letter starts the word “${info.word}”?`,
      options,
      answerIndex,
      hint: `Say “${info.word}” aloud and listen to the very first sound!`,
      explanation: `${letter} is for ${info.word} ${info.emoji}.`,
      visual: {kind: 'emoji_badge', emoji: info.emoji, subLabel: ageIdx === 0 ? info.word : undefined},
    };
  }
  if (mode === 1) {
    const idx = rng.int(0, 24);
    const letter = ALPHABET[idx];
    const nextLetter = ALPHABET[idx + 1];
    const {options, answerIndex} = ensureValidOptions(
      nextLetter,
      rng.shuffle(ALPHABET.filter((l) => l !== nextLetter)).slice(0, 5),
      rng
    );
    return {
      id,
      prompt: `Which letter comes right after ${letter}?`,
      options,
      answerIndex,
      hint: 'Sing the ABC song softly in your head.',
      explanation: `${nextLetter} comes directly after ${letter}.`,
      visual: {kind: 'letter_tile', highlight: `${letter} → ?`},
    };
  }
  const idx = rng.int(1, 25);
  const letter = ALPHABET[idx];
  const prevLetter = ALPHABET[idx - 1];
  const {options, answerIndex} = ensureValidOptions(
    prevLetter,
    rng.shuffle(ALPHABET.filter((l) => l !== prevLetter)).slice(0, 5),
    rng
  );
  return {
    id,
    prompt: `Which letter comes right before ${letter}?`,
    options,
    answerIndex,
    hint: `Check your alphabet neighbors around ${letter}.`,
    explanation: `${prevLetter} comes right before ${letter}.`,
    visual: {kind: 'letter_tile', highlight: `? → ${letter}`},
  };
}

function generateMissingLetter(
  rng: SeededRng,
  ageGroup: AgeGroup,
  id: string
): QuizQuestion {
  const mode = rng.next() > 0.35 ? 'word' : 'alpha';
  if (mode === 'alpha') {
    const start = rng.int(0, 21);
    const letters = ALPHABET.slice(start, start + 5);
    const missIdx = rng.int(1, 3);
    const ans = letters[missIdx];
    const display = letters.map((l, i) => (i === missIdx ? '_' : l));
    const {options, answerIndex} = ensureValidOptions(
      ans,
      rng.shuffle(ALPHABET.filter((l) => l !== ans)).slice(0, 5),
      rng
    );
    return {
      id,
      prompt: 'Find the missing letter in the row!',
      options,
      answerIndex,
      hint: `Look between ${letters[missIdx - 1]} and ${letters[missIdx + 1]}.`,
      explanation: `The sequence is ${letters.join(' - ')}.`,
      visual: {kind: 'pattern', sequence: display},
    };
  }
  const entry = rng.pick(WORD_BANK[ageGroup]);
  const missIdx = rng.int(0, entry.word.length - 1);
  const ans = entry.word[missIdx];
  const masked = entry.word.split('').map((c, i) => (i === missIdx ? '_' : c));
  const {options, answerIndex} = ensureValidOptions(
    ans,
    rng.shuffle(ALPHABET.filter((l) => l !== ans)).slice(0, 5),
    rng
  );
  return {
    id,
    prompt: `Complete the word: ${entry.clue}`,
    options,
    answerIndex,
    hint: `The word starts with ${entry.word[0]} and has ${entry.word.length} letters.`,
    explanation: `The full word is ${entry.word} ${entry.emoji}.`,
    visual: {kind: 'pattern', sequence: masked, emoji: entry.emoji},
  };
}

function generatePictureVocab(
  rng: SeededRng,
  ageGroup: AgeGroup,
  id: string
): QuizQuestion {
  const bank = WORD_BANK[ageGroup];
  const target = rng.pick(bank);
  const others = bank.filter((w) => w.word !== target.word).map((w) => w.word);
  const {options, answerIndex} = ensureValidOptions(target.word, others, rng);
  return {
    id,
    prompt: 'Which English word matches this picture?',
    options,
    answerIndex,
    hint: target.clue,
    explanation: `${target.emoji} is “${target.word}” (${target.clue}).`,
    visual: {kind: 'emoji_badge', emoji: target.emoji},
  };
}

function generateFlagQuestion(rng: SeededRng, id: string): QuizQuestion {
  const target = rng.pick(FLAG_BANK);
  const others = FLAG_BANK.filter((f) => f.code !== target.code).map((f) => f.country);
  const {options, answerIndex} = ensureValidOptions(target.country, others, rng);
  return {
    id,
    prompt: 'Which country does this flag belong to?',
    options,
    answerIndex,
    hint: `${target.hint} Found in ${target.continent}.`,
    explanation: `That is the flag of ${target.country} (${target.continent}).`,
    visual: {kind: 'flag', flagCode: target.code},
  };
}

function generateVisualShapeQuestion(rng: SeededRng, id: string): QuizQuestion {
  const patterns: Array<{seq: string[]; ans: string; pool: string[]; hint: string}> = [
    {
      seq: ['🔴', '🔵', '🔴', '🔵', '?'],
      ans: '🔴',
      pool: ['🔴', '🔵', '🟢', '🟡'],
      hint: 'Colors take turns one after another.',
    },
    {
      seq: ['⭐', '⭐', '🌙', '⭐', '⭐', '?'],
      ans: '🌙',
      pool: ['⭐', '🌙', '☀️', '☁️'],
      hint: 'Two stars are followed by something cool at night.',
    },
    {
      seq: ['🔺', '🟥', '🟢', '🔺', '🟥', '?'],
      ans: '🟢',
      pool: ['🔺', '🟥', '🟢', '🟣'],
      hint: 'Repeat the trio: triangle, square, circle!',
    },
    {
      seq: ['🍎', '🍌', '🍎', '🍌', '?'],
      ans: '🍎',
      pool: ['🍎', '🍌', '🍇', '🍓'],
      hint: 'The fruits alternate every single step.',
    },
    {
      seq: ['▲', '■', '■', '▲', '■', '?'],
      ans: '■',
      pool: ['▲', '■', '●', '◆'],
      hint: 'Each triangle is followed by two squares.',
    },
  ];
  const pick = rng.pick(patterns);
  const {options, answerIndex} = ensureValidOptions(pick.ans, pick.pool, rng);
  return {
    id,
    prompt: 'What comes next in the visual pattern?',
    options,
    answerIndex,
    hint: pick.hint,
    explanation: `The next matching piece is ${pick.ans}.`,
    visual: {kind: 'pattern', sequence: pick.seq},
  };
}

export function generateQuizQuestions(
  subMode: string,
  level: number,
  ageGroup: AgeGroup,
  rng: SeededRng
): QuizQuestion[] {
  const diff = getDifficultyFactor(level, ageGroup);
  const ageIdx = getAgeIndex(ageGroup);
  const count = subMode === 'math_race' ? 7 : Math.min(8, 5 + (level > 400 ? 1 : 0) + (ageIdx >= 2 ? 1 : 0));
  const usedPrompts = new Set<string>();
  const questions: QuizQuestion[] = [];

  for (let i = 0; i < count; i++) {
    let q: QuizQuestion | null = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      const qid = `${subMode}-L${level}-Q${i}`;
      switch (subMode) {
        case 'abc_adventure':
          q = generateAbcAdventure(rng, ageIdx, qid);
          break;
        case 'missing_letters':
          q = generateMissingLetter(rng, ageGroup, qid);
          break;
        case 'picture_vocab':
          q = generatePictureVocab(rng, ageGroup, qid);
          break;
        case 'counting':
          q = generateCounting(rng, diff, ageIdx, qid);
          break;
        case 'addition':
          q = generateAddition(rng, diff, ageIdx, qid);
          break;
        case 'subtraction':
          q = generateSubtraction(rng, diff, ageIdx, qid);
          break;
        case 'multiplication':
          q = generateMultiplication(rng, diff, ageIdx, qid);
          break;
        case 'division':
          q = generateDivision(rng, diff, ageIdx, qid);
          break;
        case 'sequence':
          q = generateSequence(rng, diff, ageIdx, qid);
          break;
        case 'math_race':
        case 'math_mix': {
          const ops = ['addition', 'subtraction', 'multiplication', 'division', 'sequence'];
          const pickOp = rng.pick(ageIdx === 0 ? ops.slice(0, 3) : ops);
          q =
            pickOp === 'addition'
              ? generateAddition(rng, diff, ageIdx, qid)
              : pickOp === 'subtraction'
                ? generateSubtraction(rng, diff, ageIdx, qid)
                : pickOp === 'multiplication'
                  ? generateMultiplication(rng, diff, ageIdx, qid)
                  : pickOp === 'division'
                    ? generateDivision(rng, diff, ageIdx, qid)
                    : generateSequence(rng, diff, ageIdx, qid);
          break;
        }
        case 'animals':
          q = fromBank(ANIMAL_BANK, rng, qid);
          break;
        case 'body':
          q = fromBank(BODY_BANK, rng, qid);
          break;
        case 'space':
          q = fromBank(SPACE_BANK, rng, qid);
          break;
        case 'plants':
          q = fromBank(PLANT_BANK, rng, qid);
          break;
        case 'weather':
          q = fromBank(WEATHER_BANK, rng, qid);
          break;
        case 'nature':
          q = fromBank(NATURE_BANK, rng, qid);
          break;
        case 'flags':
          q = generateFlagQuestion(rng, qid);
          break;
        case 'countries':
        case 'oceans':
        case 'continents':
        case 'landmarks':
        case 'geography_mix':
          q =
            rng.next() < 0.35
              ? generateFlagQuestion(rng, qid)
              : fromBank(GEOGRAPHY_BANK, rng, qid);
          break;
        case 'english':
          q =
            rng.next() < 0.35
              ? generateMissingLetter(rng, ageGroup, qid)
              : fromBank(ENGLISH_BANK, rng, qid);
          break;
        case 'science_mix':
          q = fromBank(
            [...ANIMAL_BANK, ...BODY_BANK, ...SPACE_BANK, ...PLANT_BANK, ...WEATHER_BANK, ...NATURE_BANK],
            rng,
            qid
          );
          break;
        case 'brain_battle':
          q =
            i % 3 === 0
              ? generateVisualShapeQuestion(rng, qid)
              : i % 3 === 1
                ? generateSequence(rng, diff, ageIdx, qid)
                : fromBank(BRAIN_RIDDLES, rng, qid);
          break;
        case 'gk':
        default: {
          const all = [
            ...GK_EXTRA_BANK,
            ...ANIMAL_BANK,
            ...SPACE_BANK,
            ...GEOGRAPHY_BANK,
            ...ENGLISH_BANK,
            ...NATURE_BANK,
          ];
          q =
            rng.next() < 0.18
              ? generateAddition(rng, diff, ageIdx, qid)
              : rng.next() < 0.18
                ? generateFlagQuestion(rng, qid)
                : fromBank(all, rng, qid);
          break;
        }
      }
      if (q && (!usedPrompts.has(q.prompt) || attempt === 7)) {
        usedPrompts.add(q.prompt);
        questions.push(q);
        break;
      }
    }
  }
  return questions;
}
