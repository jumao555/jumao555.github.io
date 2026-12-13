import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PhoneMockupProps {
  /** 真实截图，优先展示；多张时自动轮播 */
  screenshots?: string[];
  /** 无截图时展示的示意界面 */
  fallback: React.ReactNode;
  alt: string;
  className?: string;
}

/** 安卓手机外框 */
export function PhoneMockup({ screenshots = [], fallback, alt, className = '' }: PhoneMockupProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (screenshots.length <= 1) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % screenshots.length), 3600);
    return () => window.clearInterval(timer);
  }, [screenshots.length]);

  return (
    <div className={`relative w-[228px] h-[466px] shrink-0 ${className}`}>
      {/* 侧边按键 */}
      <span className="absolute -right-[3px] top-24 w-[3px] h-12 rounded-r bg-slate-700" />
      <span className="absolute -right-[3px] top-40 w-[3px] h-20 rounded-r bg-slate-700" />

      <div className="absolute inset-0 rounded-[2.6rem] bg-gradient-to-b from-slate-800 to-slate-950 p-[9px] shadow-[0_30px_60px_-20px_rgba(15,23,42,0.55)] ring-1 ring-white/10">
        <div className="relative w-full h-full rounded-[2.1rem] overflow-hidden bg-white">
          {screenshots.length > 0 ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={screenshots[index]}
                src={screenshots[index]}
                alt={`${alt} 截图 ${index + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
          ) : (
            <div className="w-full h-full" role="img" aria-label={`${alt} 示意界面`}>
              {fallback}
            </div>
          )}

          {/* 打孔摄像头 */}
          <span className="absolute top-2 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-slate-950 ring-2 ring-slate-800/60" />
          {/* 底部手势条 */}
          <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-20 h-1 rounded-full bg-slate-900/30" />
        </div>
      </div>

      {screenshots.length > 1 && (
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
          {screenshots.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`查看第 ${i + 1} 张截图`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === index ? 'w-4 bg-accent' : 'w-1.5 bg-[var(--text-muted)]/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
