import React, { useRef } from 'react';
import { useFinePointer, usePrefersReducedMotion } from '../lib/useMediaQuery';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** 最大倾斜角度（度） */
  maxTilt?: number;
}

/** 鼠标悬停时 3D 倾斜，并带有跟随指针的高光 */
export function TiltCard({ children, className = '', style, maxTilt = 7 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const finePointer = useFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const enabled = finePointer && !reducedMotion;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!enabled || !el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--rx', `${((0.5 - py) * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * maxTilt * 2).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.classList.add('is-tilting');
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.classList.remove('is-tilting');
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`tilt-card ${className}`}
      style={style}
    >
      {children}
      {enabled && <span className="tilt-glare" aria-hidden="true" />}
    </div>
  );
}
