import {Check, Eraser, Save, Trash2} from 'lucide-react';
import React, {useEffect, useRef, useState} from 'react';
import type {GameFinishPayload} from '../components/GameShell';
import {audioEngine} from '../engine/audio';
import {saveArtwork} from '../engine/progressManager';
import type {CreativeLevelData} from '../types/game';

interface CreativeStudioGameProps {
  gameId: string;
  data: CreativeLevelData;
  onProgress: (current: number, total: number, score: number) => void;
  onArtworkSaved: () => void;
  onComplete: (result: GameFinishPayload) => void;
}

interface PlacedSticker {
  id: number;
  x: number;
  y: number;
  glyph: string;
  color?: string;
  shape?: 'circle' | 'square' | 'triangle' | 'star';
}

export const CreativeStudioGame: React.FC<CreativeStudioGameProps> = ({
  gameId,
  data,
  onProgress,
  onArtworkSaved,
  onComplete,
}) => {
  const [color, setColor] = useState(data.suggestedColors[0] || '#0EA5E9');
  const [brushSize, setBrushSize] = useState(8);
  const [isEraser, setIsEraser] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);

  // Mode-specific states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{x: number; y: number} | null>(null);

  const [fillColors, setFillColors] = useState<Record<string, string>>({});
  const [gridCells, setGridCells] = useState<string[]>(() => Array(36).fill('#FFFFFF'));
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [activeShape, setActiveShape] = useState<'circle' | 'square' | 'triangle' | 'star'>('circle');
  const [activeEmoji, setActiveEmoji] = useState(data.emojiPalette?.[0] || '⭐');

  useEffect(() => {
    const prog = Math.min(1, strokeCount / 3);
    onProgress(Math.round(prog * 3), 3, strokeCount * 40);
  }, [strokeCount, onProgress]);

  // Initialize freehand canvas cleanly
  useEffect(() => {
    if (data.mode !== 'draw') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [data.mode, data.seed]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPtRef.current = pt;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = isEraser ? '#FFFFFF' : color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    setStrokeCount((c) => c + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearStudio = () => {
    audioEngine.tap();
    if (data.mode === 'draw' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
    setFillColors({});
    setGridCells(Array(36).fill('#FFFFFF'));
    setStickers([]);
    setStrokeCount(0);
  };

  const handleSave = async () => {
    audioEngine.correct();
    let dataUrl = '';
    if (data.mode === 'draw' && canvasRef.current) {
      dataUrl = canvasRef.current.toDataURL('image/png');
    } else {
      // Render lightweight thumbnail summary for non-canvas studio modes
      const c = document.createElement('canvas');
      c.width = 240;
      c.height = 180;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFF7ED';
        ctx.fillRect(0, 0, 240, 180);
        if (data.mode === 'pattern') {
          const cellW = 240 / 6;
          const cellH = 180 / 6;
          gridCells.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect((i % 6) * cellW, Math.floor(i / 6) * cellH, cellW - 2, cellH - 2);
          });
        } else {
          ctx.fillStyle = color;
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(data.promptTitle, 120, 82);
          ctx.font = '32px sans-serif';
          ctx.fillText(data.mode === 'emoji' ? activeEmoji : '🎨', 120, 128);
        }
        dataUrl = c.toDataURL('image/png');
      }
    }
    await saveArtwork({
      id: `${gameId}-${data.level}-${Date.now()}`,
      gameId,
      level: data.level,
      title: data.promptTitle,
      dataUrl,
      createdAt: Date.now(),
    });
    setSavedNotice(true);
    onArtworkSaved();
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleFinish = () => {
    audioEngine.complete();
    onComplete({
      stars: strokeCount >= 3 ? 3 : 2,
      score: Math.max(150, strokeCount * 40 + 100),
      correctCount: Math.max(1, strokeCount),
      streak: 1,
      summaryLine: `Khoobsurat tasveer taiyar hui: “${data.promptTitle}”!`,
    });
  };

  const renderColorTemplate = () => {
    const pickFill = (id: string) => {
      audioEngine.tap();
      setFillColors((prev) => ({...prev, [id]: color}));
      setStrokeCount((c) => c + 1);
    };
    const f = (id: string) => fillColors[id] || '#FFFFFF';

    if (data.templateId === 'rocket') {
      return (
        <svg viewBox="0 0 240 220" className="w-full h-[250px] bg-sky-50 rounded-2xl">
          <circle cx="40" cy="40" r="14" fill={f('s1')} stroke="#334155" strokeWidth="3" onClick={() => pickFill('s1')} className="cursor-pointer" />
          <circle cx="200" cy="50" r="18" fill={f('s2')} stroke="#334155" strokeWidth="3" onClick={() => pickFill('s2')} className="cursor-pointer" />
          <polygon points="120,25 85,85 155,85" fill={f('nose')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('nose')} className="cursor-pointer" />
          <rect x="85" y="85" width="70" height="80" rx="8" fill={f('body')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('body')} className="cursor-pointer" />
          <circle cx="120" cy="120" r="18" fill={f('win')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('win')} className="cursor-pointer" />
          <polygon points="85,120 55,168 85,165" fill={f('finL')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('finL')} className="cursor-pointer" />
          <polygon points="155,120 185,168 155,165" fill={f('finR')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('finR')} className="cursor-pointer" />
          <polygon points="100,165 120,205 140,165" fill={f('fire')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('fire')} className="cursor-pointer" />
        </svg>
      );
    }

    if (data.templateId === 'house') {
      return (
        <svg viewBox="0 0 240 220" className="w-full h-[250px] bg-sky-50 rounded-2xl">
          <rect y="170" width="240" height="50" fill={f('grass')} stroke="#334155" strokeWidth="3" onClick={() => pickFill('grass')} className="cursor-pointer" />
          <circle cx="195" cy="40" r="22" fill={f('sun')} stroke="#334155" strokeWidth="3" onClick={() => pickFill('sun')} className="cursor-pointer" />
          <polygon points="120,38 40,105 200,105" fill={f('roof')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('roof')} className="cursor-pointer" />
          <rect x="55" y="105" width="130" height="80" fill={f('wall')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('wall')} className="cursor-pointer" />
          <rect x="105" y="135" width="32" height="50" rx="4" fill={f('door')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('door')} className="cursor-pointer" />
          <rect x="68" y="122" width="26" height="26" rx="4" fill={f('w1')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('w1')} className="cursor-pointer" />
          <rect x="146" y="122" width="26" height="26" rx="4" fill={f('w2')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('w2')} className="cursor-pointer" />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 240 220" className="w-full h-[250px] bg-emerald-50 rounded-2xl">
        <ellipse cx="75" cy="82" rx="46" ry="36" fill={f('tl')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('tl')} className="cursor-pointer" />
        <ellipse cx="165" cy="82" rx="46" ry="36" fill={f('tr')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('tr')} className="cursor-pointer" />
        <ellipse cx="82" cy="142" rx="34" ry="30" fill={f('bl')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('bl')} className="cursor-pointer" />
        <ellipse cx="158" cy="142" rx="34" ry="30" fill={f('br')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('br')} className="cursor-pointer" />
        <ellipse cx="120" cy="112" rx="14" ry="52" fill={f('body')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('body')} className="cursor-pointer" />
        <circle cx="120" cy="54" r="14" fill={f('head')} stroke="#334155" strokeWidth="4" onClick={() => pickFill('head')} className="cursor-pointer" />
      </svg>
    );
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-3.5 gap-2.5 wk-animate-enter">
      <div className="text-center">
        <h2 className="text-base font-black text-slate-900">{data.promptTitle}</h2>
        <p className="text-xs font-semibold text-slate-600">{data.promptDesc}</p>
      </div>

      {/* Studio Canvas Area */}
      <div className="rounded-3xl bg-white p-2 border-4 border-orange-200 shadow-md">
        {data.mode === 'draw' && (
          <canvas
            ref={canvasRef}
            width={340}
            height={250}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[250px] block rounded-2xl touch-none cursor-crosshair bg-white"
          />
        )}

        {data.mode === 'color' && renderColorTemplate()}

        {data.mode === 'pattern' && (
          <div className="grid grid-cols-6 gap-1.5 p-2 bg-orange-50 rounded-2xl">
            {gridCells.map((cellCol, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Tile ${idx + 1}`}
                onClick={() => {
                  audioEngine.tap();
                  setGridCells((prev) => {
                    const next = [...prev];
                    next[idx] = isEraser ? '#FFFFFF' : color;
                    return next;
                  });
                  setStrokeCount((c) => c + 1);
                }}
                style={{backgroundColor: cellCol}}
                className="aspect-square rounded-xl border border-slate-200 shadow-sm active:scale-90 transition-transform"
              />
            ))}
          </div>
        )}

        {(data.mode === 'shapes' || data.mode === 'emoji') && (
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              audioEngine.tap();
              setStickers((prev) => [
                ...prev.slice(-30),
                {
                  id: Date.now() + Math.random(),
                  x,
                  y,
                  glyph: activeEmoji,
                  color,
                  shape: activeShape,
                },
              ]);
              setStrokeCount((c) => c + 1);
            }}
            className="relative w-full h-[250px] rounded-2xl bg-gradient-to-b from-sky-50 to-amber-50 overflow-hidden cursor-pointer select-none"
          >
            {stickers.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-400 pointer-events-none">
                Sticker lagane ke liye yahan tap karein!
              </div>
            )}
            {stickers.map((st) => (
              <div
                key={st.id}
                style={{
                  left: `${st.x}%`,
                  top: `${st.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute pointer-events-none wk-animate-pop"
              >
                {data.mode === 'emoji' ? (
                  <span className="text-4xl leading-none">{st.glyph}</span>
                ) : st.shape === 'circle' ? (
                  <div className="w-12 h-12 rounded-full border-2 border-white shadow" style={{backgroundColor: st.color}} />
                ) : st.shape === 'square' ? (
                  <div className="w-11 h-11 rounded-xl border-2 border-white shadow" style={{backgroundColor: st.color}} />
                ) : st.shape === 'triangle' ? (
                  <svg viewBox="0 0 40 40" className="w-12 h-12">
                    <polygon points="20,3 37,35 3,35" fill={st.color} stroke="#FFFFFF" strokeWidth="2.5" />
                  </svg>
                ) : (
                  <span className="text-4xl" style={{color: st.color}}>★</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tool Palette */}
      <div className="rounded-3xl bg-white p-3 border-2 border-orange-100 shadow-sm flex flex-col gap-2.5">
        {data.mode === 'emoji' ? (
          <div className="flex flex-wrap justify-center gap-1.5">
            {(data.emojiPalette || []).map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  audioEngine.tap();
                  setActiveEmoji(em);
                }}
                className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 ${
                  activeEmoji === em ? 'bg-amber-100 border-amber-500 scale-105' : 'bg-slate-50 border-slate-100'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {data.suggestedColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  onClick={() => {
                    audioEngine.tap();
                    setIsEraser(false);
                    setColor(c);
                  }}
                  style={{backgroundColor: c}}
                  className={`w-9 h-9 rounded-full border-2 transition-transform ${
                    !isEraser && color === c ? 'border-slate-900 scale-110' : 'border-white shadow'
                  }`}
                />
              ))}
            </div>
            {(data.mode === 'draw' || data.mode === 'pattern') && (
              <button
                type="button"
                onClick={() => setIsEraser((v) => !v)}
                aria-label="Eraser"
                className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 ${
                  isEraser ? 'bg-sky-100 border-sky-500 text-sky-900' : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                <Eraser className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {data.mode === 'draw' && (
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <span>Brush</span>
            {[5, 10, 18].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBrushSize(sz)}
                className={`px-3 py-1 rounded-xl border ${
                  brushSize === sz ? 'bg-orange-100 border-orange-400 text-orange-900' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {sz === 5 ? 'Patla' : sz === 10 ? 'Darmiyana' : 'Mota'}
              </button>
            ))}
          </div>
        )}

        {data.mode === 'shapes' && (
          <div className="grid grid-cols-4 gap-2">
            {([
              {id: 'circle', label: 'Gol'},
              {id: 'square', label: 'Murabba'},
              {id: 'triangle', label: 'Tikon'},
              {id: 'star', label: 'Sitara'},
            ] as const).map((sh) => (
              <button
                key={sh.id}
                type="button"
                onClick={() => setActiveShape(sh.id)}
                className={`min-h-[38px] rounded-xl text-xs font-extrabold border-2 ${
                  activeShape === sh.id
                    ? 'bg-sky-100 border-sky-500 text-sky-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {sh.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={clearStudio}
            className="min-h-[44px] rounded-2xl bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            <span>Saaf</span>
          </button>
          <button
            type="button"
            onClick={() => {
              handleSave().catch(() => {});
            }}
            className="min-h-[44px] rounded-2xl bg-sky-100 text-sky-800 font-extrabold text-xs flex items-center justify-center gap-1"
          >
            <Save className="w-4 h-4" />
            <span>{savedNotice ? 'Mehfooz!' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleFinish}
            className="wk-btn-3d min-h-[44px] rounded-2xl bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center gap-1"
            style={{['--wk-btn-shadow' as string]: '#047857'}}
          >
            <Check className="w-4 h-4" />
            <span>Ho Gaya</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreativeStudioGame;
