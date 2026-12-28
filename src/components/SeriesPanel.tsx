import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import type { SeriesContext } from '../lib/posts';

interface SeriesPanelProps {
  context: SeriesContext;
  currentSlug: string;
}

/**
 * 文章详情页内的系列专题目录卡片：
 * 展示「系列名 · 第 X / N 篇」，支持一键展开/折叠并快速跳转到同系列任意章节
 */
export function SeriesPanel({ context, currentSlug }: SeriesPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="mb-8 rounded-2xl border border-accent/25 bg-accent-soft/50 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-accent-soft/60 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-accent text-white flex items-center justify-center shrink-0 shadow-xs">
            <BookMarked className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                系列专题：{context.name}
              </span>
              <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-full bg-accent text-white">
                第 {context.index + 1} / {context.total} 篇
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              按推荐学习顺序整理，点击可快速切换本系列其他章节
            </p>
          </div>
        </div>
        <span className="text-[var(--text-muted)] shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {expanded && (
        <ol className="px-3 sm:px-4 pb-3.5 pt-1 space-y-1 border-t border-accent/15">
          {context.posts.map((item, idx) => {
            const isCurrent = item.slug === currentSlug;
            const isBefore = idx < context.index;
            return (
              <li key={item.slug}>
                {isCurrent ? (
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-accent text-white text-xs sm:text-sm font-medium shadow-xs">
                    <span className="font-mono-code text-[11px] opacity-90 w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate flex-1">{item.title}</span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-white/20 shrink-0">
                      当前阅读
                    </span>
                  </div>
                ) : (
                  <Link
                    to={`/posts/${item.slug}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm text-[var(--text-secondary)] hover:text-accent hover:bg-white/60 dark:hover:bg-white/6 transition-colors"
                  >
                    <span className="font-mono-code text-[11px] text-[var(--text-muted)] w-5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate flex-1">{item.title}</span>
                    {isBefore && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/80 shrink-0" />
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
