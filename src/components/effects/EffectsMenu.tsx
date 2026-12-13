import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Wand2, MousePointerClick, Snowflake, Cat, Terminal as TerminalIcon } from 'lucide-react';
import { useEffects, type EffectKey } from '../../context/EffectsContext';

const OPTIONS: { key: EffectKey; label: string; desc: string; icon: typeof Wand2 }[] = [
  { key: 'cursor', label: '鼠标特效', desc: '光晕跟随 + 点击粒子', icon: MousePointerClick },
  { key: 'snow', label: '飘雪', desc: '冬季限定，随鼠标起风', icon: Snowflake },
  { key: 'pet', label: '猫咪桌宠', desc: '左下角的看门猫', icon: Cat },
];

/** 导航栏「魔法棒」：集中开关各类趣味特效 */
export function EffectsMenu() {
  const { settings, toggleEffect, setTerminalOpen } = useEffects();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="趣味特效设置"
        title="趣味特效"
        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
          open
            ? 'bg-accent-soft text-accent'
            : 'text-[var(--text-secondary)] hover:text-accent hover:bg-black/5 dark:hover:bg-white/8'
        }`}
      >
        <Wand2 className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="glass-popover absolute right-0 mt-3 w-72 rounded-2xl p-3 z-50"
          >
            <div className="px-1.5 pb-2 text-sm font-semibold text-[var(--text-primary)]">
              趣味特效
            </div>
            <div className="space-y-1">
              {OPTIONS.map(({ key, label, desc, icon: Icon }) => {
                const on = settings[key];
                return (
                  <button
                    key={key}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggleEffect(key)}
                    className="w-full flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-black/4 dark:hover:bg-white/6 transition-colors cursor-pointer text-left"
                  >
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        on ? 'bg-accent text-white' : 'bg-black/5 dark:bg-white/8 text-[var(--text-muted)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium text-[var(--text-primary)]">{label}</span>
                      <span className="block text-[11px] text-[var(--text-muted)]">{desc}</span>
                    </span>
                    <span
                      className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${
                        on ? 'bg-accent' : 'bg-black/12 dark:bg-white/15'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                          on ? 'translate-x-4' : ''
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setTerminalOpen(true);
              }}
              className="mt-2 w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#0f1420] text-slate-200 hover:bg-[#151c2c] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs font-mono-code">
                <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
                打开网页终端
              </span>
              <kbd className="text-[11px] font-mono-code px-1.5 py-0.5 rounded bg-white/10 text-slate-300">`</kbd>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
