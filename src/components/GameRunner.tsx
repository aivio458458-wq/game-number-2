import React, {lazy, Suspense, useCallback, useMemo, useState} from 'react';
import {GAME_BY_ID} from '../data/catalog';
import {generateLevelData} from '../engine/levelEngine';
import type {PlayerProgress} from '../types/game';
import {GameShell, type GameFinishPayload} from './GameShell';

// Lazy-load game engine modules so initial load stays ultra-fast on low-end Android phones
const QuizGame = lazy(() => import('../games/QuizGame'));
const WordBuilderGame = lazy(() => import('../games/WordBuilderGame'));
const MemoryGame = lazy(() => import('../games/MemoryGame'));
const MazeGame = lazy(() => import('../games/MazeGame'));
const SorterGame = lazy(() => import('../games/SorterGame'));
const SpotDiffGame = lazy(() => import('../games/SpotDiffGame'));
const PuzzlePlanetGame = lazy(() => import('../games/PuzzlePlanetGame'));
const StoryGame = lazy(() => import('../games/StoryGame'));
const CreativeStudioGame = lazy(() => import('../games/CreativeStudioGame'));

interface GameRunnerProps {
  gameId: string;
  level: number;
  isDaily?: boolean;
  progress: PlayerProgress;
  onCompleteLevel: (
    gameId: string,
    level: number,
    stars: number,
    score: number,
    correctCount: number,
    streak: number,
    isDaily: boolean
  ) => void;
  onArtworkSaved: () => void;
  onToggleSound: () => void;
  onToggleBookmark: () => void;
  onSelectLevel: (level: number) => void;
  onBackToLevels: () => void;
  onGoHome: () => void;
}

export const GameRunner: React.FC<GameRunnerProps> = ({
  gameId,
  level,
  isDaily = false,
  progress,
  onCompleteLevel,
  onArtworkSaved,
  onToggleSound,
  onToggleBookmark,
  onSelectLevel,
  onBackToLevels,
  onGoHome,
}) => {
  const game = GAME_BY_ID[gameId];
  const [phase, setPhase] = useState<'intro' | 'playing' | 'paused' | 'complete'>('intro');
  const [runId, setRunId] = useState(0);
  const [hud, setHud] = useState({current: 0, total: 1, score: 0});
  const [finishData, setFinishData] = useState<GameFinishPayload | undefined>(undefined);

  const levelData = useMemo(
    () => generateLevelData(gameId, level, progress.ageGroup),
    [gameId, level, progress.ageGroup]
  );

  const handleProgress = useCallback((current: number, total: number, score: number) => {
    setHud({current, total, score});
  }, []);

  const handleComplete = useCallback(
    (result: GameFinishPayload) => {
      setFinishData(result);
      setPhase('complete');
      onCompleteLevel(
        gameId,
        level,
        result.stars,
        result.score,
        result.correctCount,
        result.streak,
        isDaily
      );
    },
    [gameId, level, isDaily, onCompleteLevel]
  );

  const restart = () => {
    setRunId((v) => v + 1);
    setHud({current: 0, total: 1, score: 0});
    setFinishData(undefined);
    setPhase('playing');
  };

  if (!game) return null;

  const gameKey = `${gameId}-${level}-${progress.ageGroup}-${runId}`;

  return (
    <GameShell
      game={game}
      level={level}
      score={hud.score}
      progressCurrent={hud.current}
      progressTotal={hud.total}
      soundEnabled={progress.sound.enabled}
      isBookmarked={progress.bookmarks.includes(gameId)}
      reduceEffects={progress.parent.reduceEffects}
      phase={phase}
      finishData={finishData}
      onStart={() => setPhase('playing')}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={restart}
      onNextLevel={() => {
        setRunId((v) => v + 1);
        setFinishData(undefined);
        setPhase('playing');
        onSelectLevel(Math.min(1000, level + 1));
      }}
      onBackToLevels={onBackToLevels}
      onGoHome={onGoHome}
      onToggleSound={onToggleSound}
      onToggleBookmark={onToggleBookmark}
    >
      <Suspense
        fallback={
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
            <p className="mt-3 text-sm font-bold text-slate-600">Level {level} load ho raha hai...</p>
          </div>
        }
      >
        {levelData.kind === 'quiz' && (
          <QuizGame
            key={gameKey}
            data={levelData}
            hintsAlwaysVisible={progress.parent.hintsAlwaysVisible}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'word_builder' && (
          <WordBuilderGame
            key={gameKey}
            data={levelData}
            hintsAlwaysVisible={progress.parent.hintsAlwaysVisible}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'memory' && (
          <MemoryGame
            key={gameKey}
            data={levelData}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'maze' && (
          <MazeGame
            key={gameKey}
            data={levelData}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'sorter' && (
          <SorterGame
            key={gameKey}
            data={levelData}
            hintsAlwaysVisible={progress.parent.hintsAlwaysVisible}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'spot_diff' && (
          <SpotDiffGame
            key={gameKey}
            data={levelData}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'sliding_puzzle' && (
          <PuzzlePlanetGame
            key={gameKey}
            data={levelData}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'story' && (
          <StoryGame
            key={gameKey}
            data={levelData}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        )}
        {levelData.kind === 'creative' && (
          <CreativeStudioGame
            key={gameKey}
            gameId={gameId}
            data={levelData}
            onProgress={handleProgress}
            onArtworkSaved={onArtworkSaved}
            onComplete={handleComplete}
          />
        )}
      </Suspense>
    </GameShell>
  );
};
