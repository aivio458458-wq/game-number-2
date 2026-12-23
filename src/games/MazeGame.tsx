import {ArrowDown, ArrowLeft, ArrowRight, ArrowUp} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {calculateScore, calculateStars} from '../engine/scoringEngine';
import type {MazeLevelData} from '../types/game';

interface MazeGameProps {
  data: MazeLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onComplete: (result: GameFinishPayload) => void;
}

export const MazeGame: React.FC<MazeGameProps> = ({data, onProgress, onComplete}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{x: number; y: number} | null>(null);
  const [pos, setPos] = useState(data.start);
  const [collected, setCollected] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (finished) return;
      const wall = data.walls[pos.r][pos.c];
      if (dr === -1 && (wall & 1) !== 0) return;
      if (dc === 1 && (wall & 2) !== 0) return;
      if (dr === 1 && (wall & 4) !== 0) return;
      if (dc === -1 && (wall & 8) !== 0) return;

      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= data.rows || nc < 0 || nc >= data.cols) return;

      audioEngine.tap();
      setPos({r: nr, c: nc});
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const starKey = `${nr},${nc}`;
      const isStar = data.stars.some((s) => s.r === nr && s.c === nc);
      const nextCollected = new Set(collected);
      if (isStar && !nextCollected.has(starKey)) {
        nextCollected.add(starKey);
        setCollected(nextCollected);
        audioEngine.correct();
      }

      if (nr === data.goal.r && nc === data.goal.c) {
        setFinished(true);
        const starsEarned = Math.max(1, Math.min(3, nextCollected.size >= 2 ? 3 : 2));
        audioEngine.complete();
        window.setTimeout(() => {
          onComplete({
            stars: calculateStars(starsEarned / 3, false),
            score: calculateScore(nextCollected.size + 1, 4, data.level, nextCollected.size, Math.max(0, 180 - nextMoves * 2)),
            correctCount: nextCollected.size,
            streak: nextCollected.size,
            summaryLine: `${nextMoves} qadmon mein manzil mili aur ${nextCollected.size}/3 sitare jama hue!`,
          });
        }, 250);
      }
    },
    [pos, data, collected, moves, finished, onComplete]
  );

  useEffect(() => {
    onProgress(collected.size, data.stars.length, collected.size * 100);
  }, [collected.size, data.stars.length, onProgress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  // Draw crisp maze onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const pad = 12;
    const cellW = (size - pad * 2) / data.cols;
    const cellH = (size - pad * 2) / data.rows;

    ctx.fillStyle = '#ECFDF5';
    ctx.fillRect(0, 0, size, size);

    // Highlight start & goal cells
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(pad, pad, cellW, cellH);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(
      pad + data.goal.c * cellW,
      pad + data.goal.r * cellH,
      cellW,
      cellH
    );

    // Maze walls
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let r = 0; r < data.rows; r++) {
      for (let c = 0; c < data.cols; c++) {
        const w = data.walls[r][c];
        const x = pad + c * cellW;
        const y = pad + r * cellH;
        if (w & 1) {
          ctx.moveTo(x, y);
          ctx.lineTo(x + cellW, y);
        }
        if (w & 2) {
          ctx.moveTo(x + cellW, y);
          ctx.lineTo(x + cellW, y + cellH);
        }
        if (w & 4) {
          ctx.moveTo(x, y + cellH);
          ctx.lineTo(x + cellW, y + cellH);
        }
        if (w & 8) {
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + cellH);
        }
      }
    }
    ctx.stroke();

    // Draw collectible stars
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.floor(Math.min(cellW, cellH) * 0.56)}px sans-serif`;
    for (const s of data.stars) {
      if (collected.has(`${s.r},${s.c}`)) continue;
      ctx.fillText('✨', pad + (s.c + 0.5) * cellW, pad + (s.r + 0.5) * cellH);
    }

    // Draw goal
    ctx.font = `${Math.floor(Math.min(cellW, cellH) * 0.68)}px sans-serif`;
    ctx.fillText(
      data.themeEmoji.goal,
      pad + (data.goal.c + 0.5) * cellW,
      pad + (data.goal.r + 0.5) * cellH
    );

    // Draw player
    ctx.fillText(
      data.themeEmoji.player,
      pad + (pos.c + 0.5) * cellW,
      pad + (pos.r + 0.5) * cellH
    );
  }, [data, pos, collected]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = {x: t.clientX, y: t.clientY};
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.hypot(dx, dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      move(0, dx > 0 ? 1 : -1);
    } else {
      move(dy > 0 ? 1 : -1, 0);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-4 gap-2 wk-animate-enter">
      <div className="w-full flex items-center justify-between text-xs font-extrabold text-emerald-800 wk-tabular">
        <span>
          Sitare: {collected.size}/{data.stars.length}
        </span>
        <span>Qadam: {moves}</span>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="rounded-3xl bg-white p-2 border-4 border-emerald-200 shadow-md touch-none"
      >
        <canvas ref={canvasRef} className="w-[300px] h-[300px] block rounded-2xl" />
      </div>

      {/* Large Touch D-Pad for kids */}
      <div className="grid grid-cols-3 gap-2 w-[186px] pb-1">
        <div />
        <button
          type="button"
          onClick={() => move(-1, 0)}
          aria-label="Move up"
          className="wk-btn-3d h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center"
          style={{['--wk-btn-shadow' as string]: '#047857'}}
        >
          <ArrowUp className="w-6 h-6" />
        </button>
        <div />
        <button
          type="button"
          onClick={() => move(0, -1)}
          aria-label="Move left"
          className="wk-btn-3d h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center"
          style={{['--wk-btn-shadow' as string]: '#047857'}}
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => move(1, 0)}
          aria-label="Move down"
          className="wk-btn-3d h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center"
          style={{['--wk-btn-shadow' as string]: '#047857'}}
        >
          <ArrowDown className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => move(0, 1)}
          aria-label="Move right"
          className="wk-btn-3d h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center"
          style={{['--wk-btn-shadow' as string]: '#047857'}}
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default MazeGame;
