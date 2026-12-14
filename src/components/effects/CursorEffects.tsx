import { useEffect, useRef } from 'react';
import { useEffects } from '../../context/EffectsContext';
import { readHue, useFinePointer, usePrefersReducedMotion } from '../../lib/useMediaQuery';

/** 条状粒子：沿速度方向绘制的一小段发光线条 */
interface Streak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  width: number;
  life: number;
  decay: number;
  hue: number;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

const MAX_STREAKS = 420;

/**
 * 鼠标特效：
 * 1. 鼠标划过时留下一条渐隐的彩色流光拖尾
 * 2. 沿移动方向不断甩出条状粒子，速度越快越密、越长
 * 3. 点击时向四周迸射一圈条状粒子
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

    const streaks: Streak[] = [];
    const trail: TrailPoint[] = [];
    let hue = readHue();
    let hueTimer = 0;
    let last: { x: number; y: number } | null = null;
    let colorShift = 0;

    const emit = (x: number, y: number, dx: number, dy: number, speed: number) => {
      const count = Math.min(6, 1 + Math.floor(speed / 9));
      const dirLen = Math.hypot(dx, dy) || 1;
      const ux = dx / dirLen;
      const uy = dy / dirLen;
      for (let i = 0; i < count; i++) {
        // 粒子大致朝鼠标运动的反方向甩出，并带一定的随机散射
        const spread = (Math.random() - 0.5) * 1.1;
        const cos = Math.cos(spread);
        const sin = Math.sin(spread);
        const bx = -(ux * cos - uy * sin);
        const by = -(ux * sin + uy * cos);
        const v = 0.6 + Math.random() * Math.min(5, speed * 0.12);
        const t = Math.random();
        streaks.push({
          x: x - dx * t,
          y: y - dy * t,
          vx: bx * v + (Math.random() - 0.5) * 0.6,
          vy: by * v + (Math.random() - 0.5) * 0.6,
          length: 6 + Math.random() * Math.min(26, speed * 0.9),
          width: 1 + Math.random() * 1.6,
          life: 1,
          decay: 0.018 + Math.random() * 0.025,
          hue: hue + colorShift + (Math.random() * 60 - 30),
        });
      }
      if (streaks.length > MAX_STREAKS) streaks.splice(0, streaks.length - MAX_STREAKS);
    };

    const burst = (x: number, y: number) => {
      const count = 22;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
        const v = 3 + Math.random() * 4.5;
        streaks.push({
          x,
          y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          length: 12 + Math.random() * 18,
          width: 1.4 + Math.random() * 1.4,
          life: 1,
          decay: 0.02 + Math.random() * 0.02,
          hue: hue + (Math.random() * 90 - 45),
        });
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX;
      const y = e.clientY;
      trail.push({ x, y, life: 1 });
      if (trail.length > 40) trail.shift();
      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const speed = Math.hypot(dx, dy);
        if (speed > 1.5) emit(x, y, dx, dy, speed);
      }
      last = { x, y };
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      burst(e.clientX, e.clientY);
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) last = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('resize', resize);

    let raf = 0;
    const loop = () => {
      // 每隔一段时间重新读取主题色相，跟随调色盘变化
      if (++hueTimer % 30 === 0) hue = readHue();
      colorShift = (colorShift + 0.6) % 360;

      ctx.clearRect(0, 0, width, height);
      // 暗色模式用叠加混合让光效更亮，浅色模式用普通混合保证对比度
      const dark = document.documentElement.classList.contains('dark');
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.lineCap = 'round';

      // 流光拖尾
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= 0.045;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const t = i / trail.length;
        const alpha = Math.min(a.life, b.life) * t;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `hsla(${hue + colorShift * 0.5 + t * 50}, 90%, 62%, ${alpha * 0.85})`;
        ctx.lineWidth = 0.8 + t * 3.2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `hsla(${hue}, 95%, 60%, ${alpha})`;
        ctx.stroke();
      }

      // 条状粒子
      ctx.shadowBlur = 6;
      for (let i = streaks.length - 1; i >= 0; i--) {
        const p = streaks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy = p.vy * 0.95 + 0.04;
        p.life -= p.decay;
        if (p.life <= 0) {
          streaks.splice(i, 1);
          continue;
        }
        const speed = Math.hypot(p.vx, p.vy) || 1;
        const len = p.length * p.life;
        const tx = p.x - (p.vx / speed) * len;
        const ty = p.y - (p.vy / speed) * len;

        const gradient = ctx.createLinearGradient(p.x, p.y, tx, ty);
        gradient.addColorStop(0, `hsla(${p.hue}, 95%, 68%, ${p.life})`);
        gradient.addColorStop(1, `hsla(${p.hue + 30}, 95%, 60%, 0)`);

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = p.width;
        ctx.shadowColor = `hsla(${p.hue}, 95%, 60%, ${p.life * 0.8})`;
        ctx.stroke();
      }

      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('resize', resize);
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
