import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate } from 'framer-motion';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { useEffects } from '../../context/EffectsContext';
import { usePrefersReducedMotion } from '../../lib/useMediaQuery';

interface Phrase {
  text: string;
  action?: 'terminal';
}

function timeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return '夜深啦，主人说熬夜写代码会掉头发的，早点休息喵～';
  if (hour < 11) return '早上好！今天也要元气满满地写代码喵 ☀️';
  if (hour < 14) return '中午好～吃饱了才有力气调 Bug 喵。';
  if (hour < 18) return '下午好！来杯咖啡，继续冲鸭 ☕';
  if (hour < 22) return '晚上好～欢迎来到 Jumao 的小窝喵。';
  return '夜深了，看完这一篇就去睡觉吧 🌙';
}

const PHRASES: Phrase[] = [
  { text: '喵～我是这里的看门猫，负责守护这个博客。' },
  { text: '偷偷告诉你：按下键盘左上角的 ` 键，可以打开隐藏终端哦。', action: 'terminal' },
  { text: '右上角的魔法棒可以开关鼠标特效、飘雪，还有……我。' },
  { text: '我家主人主攻 Android，最近还在偷偷学 AI Agent。' },
  { text: '去「项目」页看看主人写的 App 吧，有手机界面展示喵！' },
  { text: '「路线」页记录了主人的学习进度，催更请去那里 (｀・ω・´)' },
  { text: '在终端里输入 neofetch 试试？' },
  { text: '再摸我就要收费了喵！一次一个小鱼干 🐟' },
];

const SHY_PHRASE: Phrase = { text: '别、别戳了！我会害羞的 >_<' };
const IDLE_SLEEP_MS = 25000;

/** 角落里的猫咪桌宠：眼睛跟随鼠标、点击说话、长时间不动会睡着 */
export function CatPet() {
  const { settings, setEffect, setTerminalOpen } = useEffects();
  const reducedMotion = usePrefersReducedMotion();
  const [phrase, setPhrase] = useState<Phrase | null>(null);
  const [sleeping, setSleeping] = useState(false);
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const hideTimer = useRef<number>(0);
  const idleTimer = useRef<number>(0);
  const lastIndex = useRef(-1);
  const clickTimes = useRef<number[]>([]);
  const sleepingRef = useRef(false);
  sleepingRef.current = sleeping;

  const say = useCallback((next: Phrase, duration = 4200) => {
    window.clearTimeout(hideTimer.current);
    setPhrase(next);
    hideTimer.current = window.setTimeout(() => setPhrase(null), duration);
  }, []);

  // 首次进入时打招呼（每个会话一次）
  useEffect(() => {
    if (!settings.pet) return;
    let greeted = false;
    try {
      greeted = sessionStorage.getItem('cat-greeted') === '1';
      sessionStorage.setItem('cat-greeted', '1');
    } catch {
      // ignore
    }
    if (greeted) return;
    const timer = window.setTimeout(() => say({ text: timeGreeting() }, 5000), 1600);
    return () => window.clearTimeout(timer);
  }, [settings.pet, say]);

  // 眼睛跟随鼠标 + 闲置睡觉
  useEffect(() => {
    if (!settings.pet) return;
    let raf = 0;
    let pending: { x: number; y: number } | null = null;

    const resetIdle = () => {
      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => setSleeping(true), IDLE_SLEEP_MS);
    };

    const update = () => {
      raf = 0;
      const svg = svgRef.current;
      const eyes = eyesRef.current;
      if (!svg || !eyes || !pending) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.45;
      const dx = pending.x - cx;
      const dy = pending.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(1, dist / 160);
      const ox = (dx / dist) * 3 * strength;
      const oy = (dy / dist) * 2.4 * strength;
      eyes.setAttribute('transform', `translate(${ox.toFixed(2)} ${oy.toFixed(2)})`);
    };

    const onMove = (e: PointerEvent) => {
      pending = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(update);
      if (sleepingRef.current) {
        setSleeping(false);
        say({ text: '唔……被你吵醒了喵 (=´ω｀=)' }, 2600);
      }
      resetIdle();
    };

    resetIdle();
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idleTimer.current);
      window.removeEventListener('pointermove', onMove);
    };
  }, [settings.pet, say]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  if (!settings.pet) return null;

  const handleClick = () => {
    if (!reducedMotion && scope.current) {
      animate(scope.current, { y: [0, -16, 0], rotate: [0, -4, 0] }, { duration: 0.45 });
    }
    setSleeping(false);

    const now = Date.now();
    clickTimes.current = clickTimes.current.filter((t) => now - t < 2500).concat(now);
    if (clickTimes.current.length >= 5) {
      clickTimes.current = [];
      say(SHY_PHRASE);
      return;
    }

    let index = Math.floor(Math.random() * PHRASES.length);
    if (index === lastIndex.current) index = (index + 1) % PHRASES.length;
    lastIndex.current = index;
    say(PHRASES[index], 5000);
  };

  return (
    <div className="fixed bottom-4 left-4 z-30 hidden sm:block group select-none">
      <AnimatePresence>
        {phrase && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="glass-popover absolute bottom-[104px] left-1 w-56 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]"
          >
            {phrase.text}
            {phrase.action === 'terminal' && (
              <button
                type="button"
                onClick={() => {
                  setPhrase(null);
                  setTerminalOpen(true);
                }}
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-accent-soft text-accent font-medium hover:opacity-85 cursor-pointer"
              >
                <TerminalIcon className="w-3 h-3" />
                现在打开
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setEffect('pet', false)}
        aria-label="隐藏猫咪"
        title="隐藏猫咪（可在右上角魔法棒中重新开启）"
        className="absolute -top-1 right-0 z-10 w-5 h-5 rounded-full glass-popover flex items-center justify-center text-[var(--text-muted)] hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>

      {sleeping && (
        <div className="absolute -top-2 left-[70px] pointer-events-none" aria-hidden="true">
          <span className="cat-zzz font-mono-code text-accent text-sm font-bold">z</span>
          <span className="cat-zzz cat-zzz-2 font-mono-code text-accent text-xs font-bold">z</span>
        </div>
      )}

      <button
        ref={scope}
        type="button"
        onClick={handleClick}
        aria-label="和猫咪互动"
        className="block w-[92px] h-[86px] cursor-pointer focus:outline-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.18)]"
      >
        <svg ref={svgRef} viewBox="0 0 120 112" className="w-full h-full overflow-visible">
          {/* 尾巴 */}
          <path
            className={reducedMotion ? '' : 'cat-tail'}
            d="M86 94 C110 92 114 66 100 56"
            fill="none"
            stroke="#e8914a"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* 身体 */}
          <ellipse cx="60" cy="90" rx="31" ry="20" fill="#f4a259" />
          <ellipse cx="60" cy="95" rx="20" ry="14" fill="#fff8f0" />
          {/* 爪子 */}
          <ellipse cx="47" cy="106" rx="8" ry="5" fill="#fff8f0" />
          <ellipse cx="73" cy="106" rx="8" ry="5" fill="#fff8f0" />

          {/* 耳朵 */}
          <path d="M32 40 L28 12 L52 28 Z" fill="#f4a259" />
          <path d="M88 40 L92 12 L68 28 Z" fill="#f4a259" />
          <path d="M35 34 L33 19 L46 28 Z" fill="#ffc2c7" />
          <path d="M85 34 L87 19 L74 28 Z" fill="#ffc2c7" />

          {/* 头 */}
          <ellipse cx="60" cy="52" rx="33" ry="27" fill="#f4a259" />
          <path d="M52 27 q2 7 0 12 M60 25 q0 8 0 13 M68 27 q-2 7 0 12" stroke="#d9772f" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <ellipse cx="60" cy="63" rx="20" ry="13" fill="#fff8f0" />

          {/* 腮红 */}
          <ellipse cx="38" cy="61" rx="5.5" ry="3.2" fill="#ff8fa3" opacity="0.45" />
          <ellipse cx="82" cy="61" rx="5.5" ry="3.2" fill="#ff8fa3" opacity="0.45" />

          {/* 眼睛 */}
          {sleeping ? (
            <g stroke="#1f2937" strokeWidth="2.4" strokeLinecap="round" fill="none">
              <path d="M42 51 q6 5 12 0" />
              <path d="M66 51 q6 5 12 0" />
            </g>
          ) : (
            <g ref={eyesRef}>
              <g className={reducedMotion ? '' : 'cat-eyes'}>
                <ellipse cx="48" cy="50" rx="5.6" ry="6.6" fill="#1f2937" />
                <ellipse cx="72" cy="50" rx="5.6" ry="6.6" fill="#1f2937" />
                <circle cx="50" cy="47.5" r="2" fill="#fff" />
                <circle cx="74" cy="47.5" r="2" fill="#fff" />
              </g>
            </g>
          )}

          {/* 鼻子与嘴 */}
          <path d="M57 59 h6 l-3 3.4 Z" fill="#ff8fa3" />
          <path d="M60 62.5 q-3 4 -7 1.5 M60 62.5 q3 4 7 1.5" stroke="#1f2937" strokeWidth="1.6" strokeLinecap="round" fill="none" />

          {/* 胡须 */}
          <g stroke="#9a5b2c" strokeWidth="1.2" strokeLinecap="round" opacity="0.7">
            <path d="M30 58 L16 55" />
            <path d="M30 63 L16 64" />
            <path d="M90 58 L104 55" />
            <path d="M90 63 L104 64" />
          </g>
        </svg>
      </button>
    </div>
  );
}
