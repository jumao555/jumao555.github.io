import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  X,
  ArrowDown,
  BookOpen,
  Milestone,
  Award,
  Bug,
  Feather,
  Layers,
  ArrowUpRight,
  BookMarked,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SITE_CONFIG, type CategoryConfig } from '../config/site';
import {
  getAllPosts,
  getAllSeries,
  getCategories,
  getCategoryMeta,
  getFeaturedPosts,
} from '../lib/posts';
import { Sidebar } from '../components/Sidebar';
import { PostCard } from '../components/PostCard';
import { Typewriter } from '../components/Typewriter';
import { TiltCard } from '../components/TiltCard';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { usePageTitle } from '../lib/usePageTitle';

function renderCategoryIcon(icon: CategoryConfig['icon'], className = 'w-3.5 h-3.5') {
  switch (icon) {
    case 'sparkles':
      return <Award className={className} />;
    case 'bug':
      return <Bug className={className} />;
    case 'feather':
      return <Feather className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category');
  const activeTag = searchParams.get('tag');
  const activeSeries = searchParams.get('series');
  const [expandedSeries, setExpandedSeries] = useState<string | null>(null);
  const allPosts = getAllPosts();
  const categories = getCategories();
  const featuredPosts = getFeaturedPosts();
  const allSeries = getAllSeries();
  const activeCategoryMeta = activeCategory ? getCategoryMeta(activeCategory) : undefined;

  usePageTitle(
    activeSeries || activeCategory || (activeTag ? `#${activeTag}` : undefined)
  );

  const filteredPosts = useMemo(() => {
    const list = allPosts.filter((post) => {
      if (activeCategory && post.category !== activeCategory) return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (activeSeries && post.series !== activeSeries) return false;
      return true;
    });
    if (activeSeries) {
      return [...list].sort((a, b) => (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999));
    }
    return list;
  }, [allPosts, activeCategory, activeTag, activeSeries]);

  const showFeaturedSection =
    !activeCategory && !activeTag && !activeSeries && featuredPosts.length > 0;
  const showSeriesShelf = !activeTag && !activeSeries && allSeries.length > 0;

  const selectCategory = (categoryName: string | null) => {
    if (!categoryName) {
      setSearchParams({});
    } else {
      setSearchParams({ category: categoryName });
    }
  };

  const selectSeries = (seriesName: string) => {
    setSearchParams({ series: seriesName });
  };

  const clearFilter = () => {
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-22 sm:pt-24">
      {/* 顶部极简几何轨道网格 Hero Banner（自适应主题色相与亮暗模式） */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card relative rounded-[2rem] overflow-hidden mb-8 sm:mb-10"
      >
        <div className="relative h-[260px] sm:h-[320px] md:h-[350px] w-full overflow-hidden">
          <HeroBackdrop />

          {/* Hero 内容 */}
          <div className="relative z-10 h-full p-6 sm:p-10 md:p-12 flex flex-col justify-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-soft border border-accent/25 text-accent text-xs font-medium mb-4 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Welcome to my digital garden</span>
              </div>

              <h1 className="font-serif-title text-3xl sm:text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight">
                {SITE_CONFIG.title}
              </h1>

              <p className="mt-3 text-sm sm:text-base md:text-[17px] text-[var(--text-secondary)] leading-relaxed max-w-xl min-h-[1.75em]">
                <Typewriter phrases={SITE_CONFIG.typingPhrases} />
              </p>

              <div className="mt-5 flex items-center flex-wrap gap-3">
                <a
                  href="#posts-feed"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent hover:opacity-90 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>开始阅读</span>
                  <ArrowDown className="w-3.5 h-3.5 opacity-80" />
                </a>
                <Link
                  to="/roadmap"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] hover:bg-accent-soft border border-[var(--border-subtle)] hover:border-accent/30 text-[var(--text-primary)] hover:text-accent text-xs sm:text-sm font-medium backdrop-blur-md transition-all hover:-translate-y-0.5"
                >
                  <Milestone className="w-4 h-4" />
                  <span>学习路线</span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] hover:bg-accent-soft border border-[var(--border-subtle)] hover:border-accent/30 text-[var(--text-primary)] hover:text-accent text-xs sm:text-sm font-medium backdrop-blur-md transition-all hover:-translate-y-0.5"
                >
                  关于我
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 主体双栏区域 */}
      <div
        id="posts-feed"
        className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-6 xl:gap-8 items-start scroll-mt-24"
      >
        {/* 左侧边栏（桌面在左，移动端在下方） */}
        <div className="order-2 lg:order-1">
          <Sidebar activeCategory={activeCategory} activeTag={activeTag} />
        </div>

        {/* 右侧文章列表流 */}
        <main className="order-1 lg:order-2 space-y-5 min-w-0">
          {/* 方案 A 上半区：精选「技术专栏」代表作（0 篇时自动隐藏，有文章时自动浮现于首页最上方） */}
          {showFeaturedSection && (
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="glass-card rounded-3xl p-5 sm:p-6 border border-accent/30 relative overflow-hidden"
            >
              <div
                className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-25 pointer-events-none"
                style={{ backgroundColor: 'hsl(var(--hue), 85%, 60%)' }}
              />
              <div className="relative flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-accent text-white flex items-center justify-center shadow-sm">
                    <Award className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-primary)] leading-tight">
                      技术专栏 · 精选代表作
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      成体系的原理剖析、架构实践与项目复盘
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectCategory('技术专栏')}
                  className="text-xs font-medium text-accent hover:underline cursor-pointer shrink-0"
                >
                  全部 {featuredPosts.length} 篇 →
                </button>
              </div>

              <div
                className={`relative grid grid-cols-1 ${
                  featuredPosts.length > 1 ? 'md:grid-cols-2' : ''
                } gap-3.5`}
              >
                {featuredPosts.slice(0, 4).map((post) => (
                  <TiltCard
                    key={post.slug}
                    maxTilt={4}
                    className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.05] border border-[var(--border-subtle)] hover:border-accent/40 transition-colors relative overflow-hidden"
                  >
                    <Link
                      to={`/posts/${post.slug}`}
                      className="block p-4 h-full relative z-10 group"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code text-[var(--text-muted)]">
                        <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent font-sans font-medium">
                          精选技术
                        </span>
                        <span>{post.date}</span>
                      </div>
                      <h3 className="mt-2.5 text-[15px] font-bold text-[var(--text-primary)] group-hover:text-accent transition-colors line-clamp-1">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                        {post.summary}
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent">
                        <span>阅读全文</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  </TiltCard>
                ))}
              </div>
            </motion.section>
          )}

          {/* 方案 A 下半区顶部：固定大版块切换 Tab */}
          <div className="glass-card rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => selectCategory(null)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                !activeCategory && !activeTag && !activeSeries
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:bg-black/4 dark:hover:bg-white/6 hover:text-[var(--text-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>全部</span>
              <span
                className={`text-[11px] font-mono-code px-1.5 py-0.5 rounded-md ${
                  !activeCategory && !activeTag && !activeSeries
                    ? 'bg-white/20 text-white'
                    : 'bg-black/5 dark:bg-white/8 text-[var(--text-muted)]'
                }`}
              >
                {allPosts.length}
              </span>
            </button>

            {categories.map((cat) => {
              const active = activeCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => selectCategory(active ? null : cat.name)}
                  title={cat.description}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-accent text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-black/4 dark:hover:bg-white/6 hover:text-[var(--text-primary)]'
                  }`}
                >
                  {renderCategoryIcon(cat.icon)}
                  <span>{cat.name}</span>
                  <span
                    className={`text-[11px] font-mono-code px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-black/5 dark:bg-white/8 text-[var(--text-muted)]'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 系列专题合集卡片（自动收拢成体系的系列笔记，方便按顺序直达） */}
          {showSeriesShelf && (
            <section className="space-y-3">
              {allSeries.map((series) => {
                const isExpanded = expandedSeries === series.name;
                return (
                  <div
                    key={series.name}
                    className="glass-card rounded-3xl p-4 sm:p-5 border border-accent/20"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                          <BookMarked className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm sm:text-[15px] font-bold text-[var(--text-primary)]">
                              专题系列 · {series.name}
                            </span>
                            <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full bg-accent-soft text-accent">
                              共 {series.count} 篇
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                            从「{series.posts[0]?.title}」到「{series.posts[series.posts.length - 1]?.title}」
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSeries((prev) => (prev === series.name ? null : series.name))
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/4 dark:bg-white/6 hover:bg-accent-soft text-xs font-medium text-[var(--text-secondary)] hover:text-accent transition-colors cursor-pointer"
                        >
                          <span>{isExpanded ? '收起目录' : '展开目录'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => selectSeries(series.name)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent text-white text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <span>按序阅读</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <ol className="mt-3.5 pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {series.posts.map((post, idx) => (
                          <li key={post.slug}>
                            <Link
                              to={`/posts/${post.slug}`}
                              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs sm:text-[13px] text-[var(--text-secondary)] hover:text-accent hover:bg-accent-soft/70 transition-colors"
                            >
                              <span className="font-mono-code text-[11px] text-accent/80 w-5 shrink-0">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="truncate">{post.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {/* 当前标签 / 系列筛选提示 */}
          {(activeTag || activeSeries) && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl px-5 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="text-sm text-[var(--text-secondary)] flex items-center gap-2 flex-wrap">
                <span>正在浏览</span>
                {activeSeries && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-accent-soft text-accent font-medium">
                    <BookMarked className="w-3.5 h-3.5" />
                    系列：{activeSeries}（已按学习顺序排列）
                  </span>
                )}
                {activeTag && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-accent-soft text-accent font-medium">
                    #{activeTag}
                  </span>
                )}
                <span className="text-xs text-[var(--text-muted)]">
                  （共 {filteredPosts.length} 篇）
                </span>
              </div>
              <button
                type="button"
                onClick={clearFilter}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-xl bg-black/5 dark:bg-white/10 text-[var(--text-secondary)] hover:text-accent transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                清除筛选
              </button>
            </motion.div>
          )}

          {/* 文章流 */}
          {filteredPosts.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center">
              <p className="text-[var(--text-primary)] font-medium text-sm">
                {allPosts.length === 0
                  ? '暂时还没有发布文章，新的思考正在路上 ✨'
                  : activeCategory
                    ? `「${activeCategory}」版块暂时还没有文章`
                    : '当前筛选条件下还没有文章。'}
              </p>
              {activeCategoryMeta?.description && (
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {activeCategoryMeta.description}
                </p>
              )}
              {allPosts.length > 0 && (
                <button
                  type="button"
                  onClick={clearFilter}
                  className="mt-4 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium cursor-pointer"
                >
                  查看全部文章
                </button>
              )}
            </div>
          ) : (
            filteredPosts.map((post, idx) => (
              <PostCard key={post.slug} post={post} index={idx} />
            ))
          )}
        </main>
      </div>
    </div>
  );
}
