import React, {useEffect, useRef} from 'react';

interface ConfettiOverlayProps {
  active: boolean;
  reducedMotion?: boolean;
}

export const ConfettiOverlay: React.FC<ConfettiOverlayProps> = ({active, reducedMotion = false}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth || 390);
    const h = (canvas.height = canvas.offsetHeight || 500);
    const colors = ['#F59E0B', '#0EA5E9', '#10B981', '#EC4899', '#8B5CF6', '#EF4444'];
    const particles = Array.from({length: 55}, () => ({
      x: w / 2 + (Math.random() - 0.5) * 60,
      y: h * 0.28,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 7 - 3,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
    }));

    let rafId = 0;
    let frame = 0;
    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - frame / 110);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (frame < 110) {
        rafId = requestAnimationFrame(draw);
      }
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-30"
    />
  );
};
