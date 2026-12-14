import React, { useEffect, useId, useState } from 'react';
import { Code2, Copy, Check, Eye, Workflow } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface MermaidBlockProps {
  chart: string;
}

/** 按「主题 + 图表源码」缓存渲染后的 SVG，避免重复计算与闪烁 */
const svgCache = new Map<string, string>();

/**
 * 按需加载 Mermaid 并将代码块渲染为自适应亮 / 暗主题的 SVG 图表：
 * - 首屏零体积开销（仅当文章包含 mermaid 代码块时动态 import）
 * - 自动跟随博客明暗主题重新渲染，并带内存缓存防止反复闪烁
 * - 支持在「图表视图」和「源码视图」间切换并一键复制
 */
export const MermaidBlock = React.memo(function MermaidBlock({ chart }: MermaidBlockProps) {
  const { isDark } = useTheme();
  const rawId = useId();
  const safeBaseId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const cacheKey = `${isDark ? 'dark' : 'light'}:${chart}`;
  const cachedSvg = svgCache.get(cacheKey) ?? '';

  const [svg, setSvg] = useState<string>(cachedSvg);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(!cachedSvg);
  const [showCode, setShowCode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const hit = svgCache.get(cacheKey);
    if (hit) {
      setSvg(hit);
      setError('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setError('');
    setLoading((prev) => (svg ? prev : true));

    (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: isDark ? 'dark' : 'default',
          fontFamily: "'Inter', 'Noto Sans SC', sans-serif",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis',
          },
        });

        // 每次主题切换使用不同 renderId，避免缓存冲突
        const renderId = `${safeBaseId}-${isDark ? 'dark' : 'light'}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(renderId, chart);
        svgCache.set(cacheKey, renderedSvg);
        if (!cancelled) {
          setSvg(renderedSvg);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Mermaid 图表渲染失败');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cacheKey, chart, isDark, safeBaseId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(chart);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-6 rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-strong)] shadow-sm">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-black/[0.03] dark:bg-white/[0.04] border-b border-[var(--border-subtle)]">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <Workflow className="w-3.5 h-3.5 text-accent" />
          <span className="font-mono-code uppercase tracking-wider">Mermaid</span>
        </div>

        <div className="flex items-center gap-1.5">
          {!error && (
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[var(--text-secondary)] hover:text-accent hover:bg-accent-soft transition-colors cursor-pointer"
            >
              {showCode ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>查看图表</span>
                </>
              ) : (
                <>
                  <Code2 className="w-3.5 h-3.5" />
                  <span>查看源码</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[var(--text-secondary)] hover:text-accent hover:bg-accent-soft transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>复制</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 图表 / 源码内容 */}
      {showCode || error ? (
        <div className="bg-[#131926] text-slate-200">
          {error && (
            <div className="px-4 py-2 text-xs text-rose-300 bg-rose-500/10 border-b border-rose-500/20">
              图表解析失败，已切换为源码视图：{error}
            </div>
          )}
          <pre className="p-4 sm:p-5 overflow-x-auto text-[13.5px] leading-relaxed font-mono-code m-0">
            <code>{chart}</code>
          </pre>
        </div>
      ) : loading ? (
        <div className="py-10 text-center text-xs text-[var(--text-muted)]">
          正在渲染流程图...
        </div>
      ) : (
        <div
          className="mermaid-diagram p-4 sm:p-6 overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  );
});
