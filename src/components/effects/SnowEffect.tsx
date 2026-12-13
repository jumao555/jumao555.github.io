import { useEffect, useRef } from 'react';
import { useEffects } from '../../context/EffectsContext';
import { useTheme } from '../../context/ThemeContext';
import { usePrefersReducedMotion } from '../../lib/useMediaQuery';

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  swing: number;
  phase: number;
  opacity: number;
}

/** 轻量 Canvas 飘雪：会随鼠标左右位置产生「风」，标签页隐藏时自动暂停 */
export function SnowEffect() {
  const { settings } = useEffects();
  const { isDark, hue } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const enabled = settings.snow && !reducedMotion;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef({ isDark, hue });
  themeRef.current = { isDark, hue };

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Flake[] = [];

    const createFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      radius: 1 + Math.random() * 2.6,
      speed: 0.35 + Math.random() * 1.05,
      swing: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(width, 1800) / 15);
      if (flakes.length < target) {
        flakes = flakes.concat(
          Array.from({ length: target - flakes.length }, () => createFlake(true))
        );
      } else {
        flakes.length = target;
      }
    };
    resize();

    let wind = 0;
    let targetWind = 0;
    const onMove = (e: PointerEvent) => {
      targetWind = (e.clientX / width - 0.5) * 1.2;
    };

    let raf = 0;
    let running = true;
    let time = 0;

    const loop = () => {
      if (!running) return;
      time += 0.01;
      wind += (targetWind - wind) * 0.02;
      ctx.clearRect(0, 0, width, height);

      const { isDark: dark, hue: h } = themeRef.current;
      for (const f of flakes) {
        f.y += f.speed;
        f.x += Math.sin(time * 1.6 + f.phase) * f.swing * 0.35 + wind * f.speed;
        if (f.y > height + 10) Object.assign(f, createFlake(false));
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? `rgba(255, 255, 255, ${f.opacity * 0.85})`
          : `hsla(${h}, 70%, 78%, ${f.opacity})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    raf = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-30"
      aria-hidden="true"
    />
  );
}
