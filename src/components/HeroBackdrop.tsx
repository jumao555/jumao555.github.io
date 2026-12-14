import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { usePrefersReducedMotion } from '../lib/useMediaQuery';

/**
 * 首页极简线条工程风背景（Architectural Grid & Orbits）：
 * - 实时跟随主题色相 (--hue) 与浅色 / 暗黑模式无缝适配
 * - 极细工程坐标网格 + 虚线准星 + 同心轨道微光节点 + 轻柔鼠标视差
 * - 标签页切后台自动暂停，系统「减少动态效果」时保持优雅静态绘制
 */
export function HeroBackdrop() {
  const { isDark, hue } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef({ isDark, hue });
  themeRef.current = { isDark, hue };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = parent.clientWidth || 960;
    let height = parent.clientHeight || 350;

    const resize = () => {
      width = Math.max(240, parent.clientWidth);
      height = Math.max(220, parent.clientHeight);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: 0.72, y: 0.48, tx: 0.72, ty: 0.48 };
    let tick = 0;

    const draw = () => {
      const { isDark: dark, hue: h } = themeRef.current;
      ctx.clearRect(0, 0, width, height);

      // 右侧柔和主题色氛围光晕
      const glowX = width * 0.78;
      const glowY = height * 0.36;
      const glow = ctx.createRadialGradient(glowX, glowY, 12, glowX, glowY, width * 0.46);
      glow.addColorStop(0, `hsla(${h}, 90%, ${dark ? 58 : 65}%, ${dark ? 0.2 : 0.22})`);
      glow.addColorStop(0.55, `hsla(${(h + 36) % 360}, 85%, ${dark ? 55 : 70}%, ${dark ? 0.07 : 0.09})`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 极细工程坐标网格
      const gap = width < 640 ? 32 : 40;
      ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.045)' : `hsla(${h}, 38%, 45%, 0.075)`;
      ctx.lineWidth = 1;
      for (let x = gap; x < width; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = gap; y < height; y += gap) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 轨道中心（移动端偏右上，桌面端偏右侧留出左侧文字阅读区）
      const anchorX = width < 640 ? 0.82 : 0.77;
      const anchorY = width < 640 ? 0.32 : 0.48;
      const cx = width * anchorX + (mouse.x - 0.5) * 18;
      const cy = height * anchorY + (mouse.y - 0.5) * 14;
      const scale = Math.min(1, Math.max(0.68, width / 960));

      // 虚线十字准星
      ctx.strokeStyle = `hsla(${h}, 80%, ${dark ? 68 : 48}%, ${dark ? 0.24 : 0.2})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(cx - 240 * scale, cy);
      ctx.lineTo(cx + 240 * scale, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 190 * scale);
      ctx.lineTo(cx, cy + 190 * scale);
      ctx.stroke();
      ctx.setLineDash([]);

      // 中心微光小原点
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${h}, 85%, ${dark ? 70 : 50}%, ${dark ? 0.65 : 0.55})`;
      ctx.fill();

      // 同心黄金比例轨道 + 旋转微光节点
      const radii = [56, 102, 152, 208].map((r) => r * scale);
      radii.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        const alpha = (dark ? 0.34 : 0.28) - idx * 0.048;
        ctx.strokeStyle = `hsla(${(h + idx * 16) % 360}, 80%, ${dark ? 68 : 48}%, ${Math.max(0.08, alpha)})`;
        ctx.lineWidth = idx === 1 ? 1.4 : 0.9;
        ctx.stroke();

        const angle = tick * (0.007 - idx * 0.0012) * (idx % 2 === 0 ? 1 : -1) + idx * 1.45;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;

        // 节点外圈淡晕
        ctx.beginPath();
        ctx.arc(px, py, idx === 1 ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${(h + idx * 20) % 360}, 88%, ${dark ? 68 : 52}%, ${dark ? 0.2 : 0.16})`;
        ctx.fill();

        // 节点实心核
        ctx.beginPath();
        ctx.arc(px, py, idx === 1 ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${(h + idx * 20) % 360}, 85%, ${dark ? 72 : 50}%)`;
        ctx.fill();
      });

      // 45° 细斜切构图辅助线
      ctx.beginPath();
      ctx.moveTo(cx - 148 * scale, cy + 148 * scale);
      ctx.lineTo(cx + 168 * scale, cy - 168 * scale);
      ctx.strokeStyle = `hsla(${(h + 30) % 360}, 80%, ${dark ? 68 : 50}%, ${dark ? 0.2 : 0.16})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // 左上角微小十字坐标点缀
      const markX = gap * 2;
      const markY = gap * 2;
      ctx.strokeStyle = `hsla(${h}, 75%, ${dark ? 70 : 48}%, ${dark ? 0.32 : 0.28})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(markX - 5, markY);
      ctx.lineTo(markX + 5, markY);
      ctx.moveTo(markX, markY - 5);
      ctx.lineTo(markX, markY + 5);
      ctx.stroke();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = parent.getBoundingClientRect();
      mouse.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      mouse.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    const onLeave = () => {
      mouse.tx = 0.72;
      mouse.ty = 0.48;
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw();
    });
    ro.observe(parent);

    if (reducedMotion) {
      draw();
      return () => ro.disconnect();
    }

    parent.addEventListener('pointermove', onMove, { passive: true });
    parent.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let running = true;

    const loop = () => {
      if (!running) return;
      tick++;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      draw();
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
      ro.disconnect();
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  // 当系统开启减少动态效果且主题切换时，确保画布也立刻重绘
  useEffect(() => {
    if (!reducedMotion) return;
    window.dispatchEvent(new Event('resize'));
  }, [isDark, hue, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block pointer-events-none"
      aria-hidden="true"
    />
  );
}
