import { useEffect, useRef } from 'preact/hooks';
import type { ThemeMode } from '../utils/theme';

interface DotGridBackgroundProps {
  theme: ThemeMode;
}

const GRID_STEP = 24;
const HOVER_RADIUS = 170;

function parseRGB(raw: string, fallback: [number, number, number]): [number, number, number] {
  const parts = raw
    .trim()
    .split(',')
    .map((n) => Number.parseInt(n.trim(), 10));
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return [parts[0], parts[1], parts[2]];
  }
  return fallback;
}

export function DotGridBackground({ theme }: DotGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = 0;

    let baseRGB: [number, number, number] = [140, 150, 170];
    let hoverRGB: [number, number, number] = [184, 20, 58];
    let baseAlpha = 0.28;
    let hoverAlpha = 0.85;

    const readThemeColors = () => {
      const cs = getComputedStyle(document.documentElement);
      baseRGB = parseRGB(cs.getPropertyValue('--dot-base-rgb'), baseRGB);
      hoverRGB = parseRGB(cs.getPropertyValue('--dot-hover-rgb'), hoverRGB);
      const ba = Number.parseFloat(cs.getPropertyValue('--dot-base-alpha'));
      const ha = Number.parseFloat(cs.getPropertyValue('--dot-hover-alpha'));
      if (!Number.isNaN(ba)) baseAlpha = ba;
      if (!Number.isNaN(ha)) hoverAlpha = ha;
    };

    const draw = () => {
      rafId = 0;
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);

      const offsetX = GRID_STEP / 2;
      const offsetY = GRID_STEP / 2;
      const radiusSq = HOVER_RADIUS * HOVER_RADIUS;

      for (let y = offsetY; y < height; y += GRID_STEP) {
        for (let x = offsetX; x < width; x += GRID_STEP) {
          let influence = 0;
          if (!reducedMotion && pointerX > -9000) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distSq = dx * dx + dy * dy;
            if (distSq < radiusSq) {
              const t = 1 - Math.sqrt(distSq) / HOVER_RADIUS;
              influence = t * t; // smooth radial falloff
            }
          }

          const r = Math.round(baseRGB[0] + (hoverRGB[0] - baseRGB[0]) * influence);
          const g = Math.round(baseRGB[1] + (hoverRGB[1] - baseRGB[1]) * influence);
          const b = Math.round(baseRGB[2] + (hoverRGB[2] - baseRGB[2]) * influence);
          const a = baseAlpha + (hoverAlpha - baseAlpha) * influence;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;

          // Crisp subtle diamond/plus dot matching modern minimalist grids
          const size = influence > 0.05 ? 1.85 + influence * 0.65 : 1.55;
          ctx.beginPath();
          ctx.moveTo(x, y - size);
          ctx.lineTo(x + size, y);
          ctx.lineTo(x, y + size);
          ctx.lineTo(x - size, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    const scheduleDraw = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.ceil(rect.width);
      height = Math.ceil(rect.height);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readThemeColors();
      scheduleDraw();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = parent.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      scheduleDraw();
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      scheduleDraw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    resize();

    parent.addEventListener('pointermove', handlePointerMove, { passive: true });
    parent.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      ro.disconnect();
      parent.removeEventListener('pointermove', handlePointerMove);
      parent.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="dot-grid-canvas" aria-hidden="true" />;
}
