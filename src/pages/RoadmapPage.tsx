import { motion } from 'framer-motion';
import { Milestone, Smartphone, Bot, CheckCircle2, CircleDot, Circle } from 'lucide-react';
import { SITE_CONFIG, type RoadmapStatus, type RoadmapTrack } from '../config/site';
import { usePageTitle } from '../lib/usePageTitle';

const STATUS_META: Record<RoadmapStatus, { label: string; className: string }> = {
  done: { label: '已完成', className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' },
  doing: { label: '进行中', className: 'bg-amber-500/12 text-amber-600 dark:text-amber-400' },
  todo: { label: '计划中', className: 'bg-black/5 dark:bg-white/8 text-[var(--text-muted)]' },
};

function trackPercent(track: RoadmapTrack) {
  const score = track.stages.reduce(
    (sum, s) => sum + (s.status === 'done' ? 1 : s.status === 'doing' ? 0.5 : 0),
    0
  );
  return Math.round((score / track.stages.length) * 100);
}

function StatusNode({ status, hue }: { status: RoadmapStatus; hue: number }) {
  const color = `hsl(${hue}, 75%, 50%)`;
  if (status === 'done') {
    return <CheckCircle2 className="w-5 h-5" style={{ color }} />;
  }
  if (status === 'doing') {
    return (
      <span className="relative flex items-center justify-center w-5 h-5">
        <span
          className="absolute inset-0 rounded-full animate-ping opacity-40"
          style={{ backgroundColor: color }}
        />
        <CircleDot className="w-5 h-5 relative" style={{ color }} />
      </span>
    );
  }
  return <Circle className="w-5 h-5 text-[var(--text-muted)]/60" />;
}

function TrackCard({ track, delay }: { track: RoadmapTrack; delay: number }) {
  const percent = trackPercent(track);
  const Icon = track.icon === 'android' ? Smartphone : Bot;
  const hue = track.accentHue;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden"
    >
      <div
        className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: `hsl(${hue}, 80%, 60%)` }}
      />

      <div className="relative flex items-center gap-3">
        <span
          className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md"
          style={{
            background: `linear-gradient(135deg, hsl(${hue}, 75%, 52%), hsl(${hue + 30}, 80%, 62%))`,
          }}
        >
          <Icon className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{track.name}</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{track.subtitle}</p>
        </div>
      </div>

      {/* 总进度 */}
      <div className="relative mt-6">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[var(--text-secondary)]">整体进度</span>
          <span className="font-mono-code font-semibold" style={{ color: `hsl(${hue}, 70%, 48%)` }}>
            {percent}%
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-black/6 dark:bg-white/8 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1.1, delay: delay + 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, hsl(${hue}, 75%, 52%), hsl(${hue + 35}, 85%, 62%))`,
            }}
          />
        </div>
      </div>

      {/* 时间轴 */}
      <ol className="relative mt-7 space-y-5">
        {track.stages.map((stage, i) => {
          const meta = STATUS_META[stage.status];
          const isLast = i === track.stages.length - 1;
          return (
            <motion.li
              key={stage.title}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: delay + 0.15 + i * 0.07 }}
              className="relative pl-9"
            >
              {!isLast && (
                <span
                  className="absolute left-[9.5px] top-6 bottom-[-1.25rem] w-px"
                  style={{
                    background:
                      stage.status === 'done'
                        ? `hsl(${hue}, 70%, 55%)`
                        : 'var(--border-subtle)',
                  }}
                />
              )}
              <span className="absolute left-0 top-0.5">
                <StatusNode status={stage.status} hue={hue} />
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  className={`text-[15px] font-semibold ${
                    stage.status === 'todo' ? 'text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {stage.title}
                </h3>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${meta.className}`}>
                  {meta.label}
                </span>
                {stage.period && (
                  <span className="text-[11px] font-mono-code text-[var(--text-muted)]">
                    {stage.period}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stage.items.map((item) => (
                  <span
                    key={item}
                    className="text-xs px-2.5 py-1 rounded-lg bg-black/4 dark:bg-white/6 text-[var(--text-secondary)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </motion.section>
  );
}

export function RoadmapPage() {
  usePageTitle('学习路线');
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 sm:pt-28">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 text-accent text-xs font-medium mb-2">
          <Milestone className="w-4 h-4" />
          <span>LEARNING ROADMAP</span>
        </div>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          学习路线
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          主攻 Android 客户端，兼修 AI Agent。记录走过的路，也提醒自己下一步该去哪里。
        </p>
        <div className="mt-4 flex items-center gap-3 flex-wrap text-xs">
          {(Object.keys(STATUS_META) as RoadmapStatus[]).map((status) => (
            <span key={status} className={`px-2.5 py-1 rounded-full ${STATUS_META[status].className}`}>
              {STATUS_META[status].label}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {SITE_CONFIG.roadmap.map((track, i) => (
          <TrackCard key={track.id} track={track} delay={i * 0.1} />
        ))}
      </div>
    </div>
  );
}
