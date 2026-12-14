import { useEffect, useRef } from 'react';
import { useEffects } from '../../context/EffectsContext';
import { readHue, useFinePointer, usePrefersReducedMotion } from '../../lib/useMediaQuery';

interface SilkPoint {
  x: number;
  y: number;
}

interface SilkStrand {
  spring: number;
  friction: number;
  hueOffset: number;
  phase: number;
  width: number;
  vx: number;
  vy: number;
  points: SilkPoint[];
}

const STRAND_COUNT = 6;
const POINT_COUNT = 26;

/**
 * 鼠标特效 · Trailing Silk（多股霓虹光丝）：
 * - 6 股带弹簧物理阻尼与相位差的超细二次贝塞尔光丝缠绕跟随鼠标
 * - 颜色自动跟随博客调色盘主题色相（--hue），暗色模式发光更通透
 * - 鼠标静止时平滑淡出不遮挡正文，点击时产生弹性扩散波纹
 */
export function CursorEffects() {
  const { settings } = useEffects();
  const finePointer = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const enabled = settings.cursor && finePointer && !reducedMotion;

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: width / 2, y: height / 2 };
    let active = false;
    let opacity = 0;
    let lastMoveTime = 0;
    let hue = readHue();
    let tick = 0;

    const createStrands = (x: number, y: number): SilkStrand[] =>
      Array.from({ length: STRAND_COUNT }, (_, i) => ({
        spring: 0.14 + i * 0.022,
        friction: 0.72 + i * 0.022,
        hueOffset: (i - (STRAND_COUNT - 1) / 2) * 16,
        phase: i * 1.05,
        width: 1.8 - i * 0.12,
        vx: 0,
        vy: 0,
        points: Array.from({ length: POINT_COUNT }, () => ({ x, y })),
      }));

    let strands = createStrands(pointer.x, pointer.y);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      lastMoveTime = performance.now();
      if (!active) {
        active = true;
        strands = createStrands(pointer.x, pointer.y);
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !active) return;
      lastMoveTime = performance.now();
      // 点击时给每条光丝一个向外的径向弹性脉冲
      strands.forEach((s, i) => {
        const angle = (i / STRAND_COUNT) * Math.PI * 2 + tick * 0.08;
        const impulse = 9 + Math.random() * 4;
        s.vx += Math.cos(angle) * impulse;
        s.vy += Math.sin(angle) * impulse;
      });
    };

    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        lastMoveTime = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('resize', resize);

    let raf = 0;
    let running = true;

    const loop = () => {
      if (!running) return;
      tick++;
      if (tick % 30 === 0) hue = readHue();

      const idleMs = performance.now() - lastMoveTime;
      const targetOpacity = active && idleMs < 1400 ? 1 : 0;
      opacity += (targetOpacity - opacity) * (targetOpacity > opacity ? 0.16 : 0.05);

      ctx.clearRect(0, 0, width, height);

      if (opacity > 0.01) {
        const dark = document.documentElement.classList.contains('dark');
        ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const waveShift = Math.sin(tick * 0.015) * 18;

        for (const s of strands) {
          const head = s.points[0];
          const wobbleX = Math.sin(tick * 0.055 + s.phase) * 6.5;
          const wobbleY = Math.cos(tick * 0.048 + s.phase) * 6.5;

          s.vx = (s.vx + (pointer.x + wobbleX - head.x) * s.spring) * s.friction;
          s.vy = (s.vy + (pointer.y + wobbleY - head.y) * s.spring) * s.friction;
          head.x += s.vx;
          head.y += s.vy;

          for (let i = 1; i < s.points.length; i++) {
            const prev = s.points[i - 1];
            const curr = s.points[i];
            curr.x += (prev.x - curr.x) * 0.48;
            curr.y += (prev.y - curr.y) * 0.48;
          }

          const strandHue = (hue + s.hueOffset + waveShift + 360) % 360;
          const lightness = dark ? 66 : 52;
          const baseAlpha = (dark ? 0.56 : 0.46) * opacity;

          // 使用渐变从光丝头部到尾部自然隐去
          const tail = s.points[s.points.length - 1];
          const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
          grad.addColorStop(0, `hsla(${strandHue}, 92%, ${lightness}%, ${baseAlpha})`);
          grad.addColorStop(0.65, `hsla(${(strandHue + 24) % 360}, 90%, ${lightness}%, ${baseAlpha * 0.55})`);
          grad.addColorStop(1, `hsla(${(strandHue + 42) % 360}, 90%, ${lightness}%, 0)`);

          ctx.beginPath();
          ctx.moveTo(head.x, head.y);
          for (let i = 1; i < s.points.length - 1; i++) {
            const xc = (s.points[i].x + s.points[i + 1].x) / 2;
            const yc = (s.points[i].y + s.points[i + 1].y) / 2;
            ctx.quadraticCurveTo(s.points[i].x, s.points[i].y, xc, yc);
          }
          ctx.lineTo(tail.x, tail.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = s.width;
          ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over';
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
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[70]"
      aria-hidden="true"
    />
  );
}
