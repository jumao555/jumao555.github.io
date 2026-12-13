import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Clock, Eye, Users, Heart, Terminal } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useEffects } from '../context/EffectsContext';

function formatUptime(launchIso: string, nowMs: number) {
  const start = new Date(launchIso).getTime();
  const diff = Math.max(0, Math.floor((nowMs - start) / 1000));
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return { days, hours, minutes, seconds };
}

export function Footer() {
  const location = useLocation();
  const { setTerminalOpen } = useEffects();
  const [now, setNow] = useState(() => Date.now());
  const [statsReady, setStatsReady] = useState(false);
  const pvRef = useRef<HTMLSpanElement>(null);
  const uvRef = useRef<HTMLSpanElement>(null);

  const currentYear = new Date().getFullYear();
  const yearLabel =
    currentYear > SITE_CONFIG.startYear
      ? `${SITE_CONFIG.startYear} - ${currentYear}`
      : `${SITE_CONFIG.startYear}`;

  // 每秒刷新运行时间
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // 加载 Vercount / 不蒜子访问统计（路由变化时自动更新）
  useEffect(() => {
    const scriptId = 'vercount-busuanzi-script';
    document.getElementById(scriptId)?.remove();

    const checkFilled = () => {
      const pvText = pvRef.current?.textContent?.trim() ?? '';
      if (pvText && /^\d+$/.test(pvText)) {
        setStatsReady(true);
      }
    };

    const observer = new MutationObserver(checkFilled);
    if (pvRef.current) {
      observer.observe(pvRef.current, { childList: true, characterData: true, subtree: true });
    }

    const loadScript = (src: string, fallbackSrc?: string) => {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = src;
      script.async = true;
      if (fallbackSrc) {
        script.onerror = () => {
          script.remove();
          loadScript(fallbackSrc);
        };
      }
      document.body.appendChild(script);
    };

    loadScript(
      'https://vercount.one/js',
      'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js'
    );

    return () => {
      observer.disconnect();
    };
  }, [location.pathname]);

  const uptime = formatUptime(SITE_CONFIG.launchDate, now);
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <footer className="mt-16 pb-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl glass-card rounded-3xl px-6 py-5 flex flex-col gap-3 text-xs sm:text-sm text-[var(--text-muted)]">
        {/* 第一行：运行时间 + 访问统计 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pb-3 border-b border-[var(--border-subtle)]">
          <div className="inline-flex items-center gap-2 flex-wrap justify-center">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Clock className="w-3.5 h-3.5 text-accent" />
            <span>本站已运行</span>
            <span className="font-mono-code text-[var(--text-primary)] font-medium tabular-nums">
              {uptime.days} 天 {pad(uptime.hours)} 时 {pad(uptime.minutes)} 分 {pad(uptime.seconds)} 秒
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center">
            <div
              className={`inline-flex items-center gap-3 transition-opacity duration-300 ${
                statsReady ? 'opacity-100' : 'opacity-0 pointer-events-none h-0 overflow-hidden sm:h-auto'
              }`}
              aria-hidden={!statsReady}
            >
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-accent" />
                <span>总访问</span>
                <span
                  id="busuanzi_value_site_pv"
                  ref={pvRef}
                  className="font-mono-code text-[var(--text-primary)] font-medium tabular-nums"
                />
                <span>次</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-accent" />
                <span>访客</span>
                <span
                  id="busuanzi_value_site_uv"
                  ref={uvRef}
                  className="font-mono-code text-[var(--text-primary)] font-medium tabular-nums"
                />
                <span>人</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              title="按 ` 键打开网页终端"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/4 dark:bg-white/6 hover:bg-accent-soft hover:text-accent transition-colors cursor-pointer font-mono-code text-xs"
            >
              <Terminal className="w-3.5 h-3.5 text-accent" />
              <span>终端 `</span>
            </button>
          </div>
        </div>

        {/* 第二行：版权与署名 */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            <span>© {yearLabel}</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {SITE_CONFIG.author}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" /> &amp;
              Glassmorphism
            </span>
          </div>

          <span>Powered by Vite + React · GitHub Pages</span>
        </div>
      </div>
    </footer>
  );
}
