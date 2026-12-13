import { useEffect, useRef } from 'react';
import { useEffects } from '../../context/EffectsContext';
import { readHue, useFinePointer, usePrefersReducedMotion } from '../../lib/useMediaQuery';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  hue: number;
  star: boolean;
  rotation: number;
  spin: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  life: number;
  hue: number;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, summary, [data-cursor="hover"]';

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.45;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * 鼠标特效：
 * 1. 跟随主题色的柔和背景光晕（位于内容之后，透过毛玻璃形成聚光效果）
 * 2. 带缓动的光标圆环，悬停可交互元素时放大
 * 3. 点击时迸发彩色粒子与涟漪
 */
export function CursorEffects() {
  const { settings } = useEffects();
  const finePointer = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const enabled = settings.cursor && finePointer && !reducedMotion;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const glowEl = glowRef.current;
    const ringEl = ringRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !glowEl || !ringEl) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { ...mouse, scale: 1 };
    const glow = { ...mouse };
    let visible = false;
    let hovering = false;
    let pressed = false;
    const particles: Particle[] = [];
    const ripples: Ripple[] = [];

    const spawn = (x: number, y: number) => {
      const hue = readHue();
      const count = 16;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = 2.2 + Math.random() * 3.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 1,
          decay: 0.016 + Math.random() * 0.018,
          size: 1.6 + Math.random() * 2.6,
          hue: hue + (Math.random() * 70 - 35),
          star: Math.random() < 0.4,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.3,
        });
      }
      ripples.push({ x, y, radius: 4, life: 1, hue });
      if (particles.length > 260) particles.splice(0, particles.length - 260);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        visible = true;
        ring.x = glow.x = mouse.x;
        ring.y = glow.y = mouse.y;
      }
      const target = e.target as Element | null;
      hovering = Boolean(target?.closest?.(INTERACTIVE_SELECTOR));
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      pressed = true;
      spawn(e.clientX, e.clientY);
    };
    const onUp = () => {
      pressed = false;
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) visible = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseout', onOut);
    window.addEventListener('resize', resize);

    let raf = 0;
    const loop = () => {
      ring.x += (mouse.x - ring.x) * 0.22;
      ring.y += (mouse.y - ring.y) * 0.22;
      glow.x += (mouse.x - glow.x) * 0.08;
      glow.y += (mouse.y - glow.y) * 0.08;
      const targetScale = pressed ? 0.7 : hovering ? 1.75 : 1;
      ring.scale += (targetScale - ring.scale) * 0.2;

      ringEl.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${ring.scale})`;
      ringEl.style.opacity = visible ? '1' : '0';
      ringEl.classList.toggle('is-hovering', hovering);
      glowEl.style.transform = `translate3d(${glow.x}px, ${glow.y}px, 0) translate(-50%, -50%)`;
      glowEl.style.opacity = visible ? '1' : '0';

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (64 - r.radius) * 0.11;
        r.life -= 0.032;
        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${r.hue}, 88%, 62%, ${r.life * 0.55})`;
        ctx.lineWidth = 2.2 * r.life;
        ctx.stroke();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 0.13;
        p.rotation += p.spin;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = `hsl(${p.hue}, 90%, 64%)`;
        if (p.star) {
          drawStar(ctx, p.size * 1.7);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={glowRef} className="cursor-glow" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-[70]"
        aria-hidden="true"
      />
    </>
  );
}
