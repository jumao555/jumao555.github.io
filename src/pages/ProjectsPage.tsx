import { motion } from 'framer-motion';
import {
  FolderGit2,
  Github,
  ExternalLink,
  Sparkles,
  Smartphone,
  CheckCircle2,
  LayoutGrid,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { TiltCard } from '../components/TiltCard';
import { PhoneMockup } from '../components/PhoneMockup';
import { SunnyWeatherScreen, TronClassScreen } from '../components/AppScreens';
import { usePageTitle } from '../lib/usePageTitle';

const MOCK_SCREENS = {
  tronclass: <TronClassScreen />,
  sunnyweather: <SunnyWeatherScreen />,
};

export function ProjectsPage() {
  usePageTitle('精选项目');
  const showcases = SITE_CONFIG.appShowcase
    .map((item) => ({
      item,
      project: SITE_CONFIG.projects.find((p) => p.name === item.project),
    }))
    .filter((s) => s.project);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-24 sm:pt-28">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38 }}
        className="mb-8"
      >
        <div className="inline-flex items-center gap-2 text-accent text-xs font-medium mb-2">
          <FolderGit2 className="w-4 h-4" />
          <span>SELECTED WORKS</span>
        </div>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          精选项目
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          一些正在打磨的开源仓库、Android 客户端实践与 AI Agent 学习项目。
        </p>
      </motion.div>

      {/* App 展示 */}
      {showcases.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-2 mb-5">
            <Smartphone className="w-5 h-5 text-accent" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">App 展示</h2>
          </div>

          <div className="space-y-6">
            {showcases.map(({ item, project }, idx) => {
              if (!project) return null;
              const reversed = idx % 2 === 1;
              return (
                <motion.div
                  key={item.project}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-card rounded-[2rem] p-6 sm:p-10 relative overflow-hidden"
                >
                  <div
                    className="absolute -top-24 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
                    style={{
                      backgroundColor: `hsl(${project.accentHue}, 85%, 60%)`,
                      ...(reversed ? { left: '-6rem' } : { right: '-6rem' }),
                    }}
                  />
                  <div
                    className={`relative flex flex-col items-center gap-8 md:gap-12 ${
                      reversed ? 'md:flex-row-reverse' : 'md:flex-row'
                    }`}
                  >
                    <div className="phone-float">
                      <PhoneMockup
                        screenshots={item.screenshots}
                        fallback={MOCK_SCREENS[item.mock]}
                        alt={project.name}
                      />
                    </div>

                    <div className="flex-1 min-w-0 text-center md:text-left">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-medium">
                        <Smartphone className="w-3.5 h-3.5" />
                        Android App
                      </span>
                      <h3 className="mt-3 font-serif-title text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                        {project.name}
                      </h3>
                      <p className="mt-1.5 text-accent font-medium">{item.tagline}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.description}
                      </p>

                      <ul className="mt-4 space-y-2 inline-block text-left">
                        {item.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2 text-sm text-[var(--text-primary)]">
                            <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                            {h}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex items-center justify-center md:justify-start flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2.5 py-0.5 rounded-lg bg-black/4 dark:bg-white/6 text-[var(--text-secondary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 flex items-center justify-center md:justify-start gap-2">
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          <Github className="w-4 h-4" />
                          查看源码
                        </a>
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent-soft text-accent text-sm font-medium hover:opacity-85 transition-opacity"
                          >
                            <ExternalLink className="w-4 h-4" />
                            下载 / 访问
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 全部项目 */}
      <div className="flex items-center gap-2 mb-5">
        <LayoutGrid className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-[var(--text-primary)]">全部项目</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {SITE_CONFIG.projects.map((project, idx) => (
          <motion.div
            key={project.name}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: idx * 0.06 }}
            className="h-full"
          >
            <TiltCard className="glass-card rounded-3xl p-6 sm:p-7 h-full flex flex-col justify-between relative overflow-hidden group">
              {/* 右上角柔和色相光晕 */}
              <div
                className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-25 group-hover:opacity-45 transition-opacity pointer-events-none"
                style={{ backgroundColor: `hsl(${project.accentHue}, 85%, 60%)` }}
              />

              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 rounded-2xl flex items-center justify-center text-white shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, hsl(${project.accentHue}, 82%, 58%), hsl(${project.accentHue + 28}, 85%, 65%))`,
                      }}
                    >
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-accent transition-colors">
                      {project.name}
                    </h3>
                  </div>

                  <span
                    className={`text-[11px] font-mono-code px-2.5 py-0.5 rounded-full ${
                      project.status === 'Active'
                        ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 flex-wrap relative z-10">
                <div className="flex items-center flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-0.5 rounded-lg bg-black/4 dark:bg-white/6 text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/8 hover:bg-accent-soft text-xs font-medium text-[var(--text-secondary)] hover:text-accent transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    源码
                  </a>
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent-soft text-accent text-xs font-medium hover:opacity-85 transition-opacity"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      访问
                    </a>
                  )}
                </div>
              </div>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
