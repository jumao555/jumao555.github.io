import React, { useEffect, useId, useState } from 'react';
import { Code2, Copy, Check, Eye, Workflow } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface MermaidBlockProps {
  chart: string;
}

interface CachedDiagram {
  /** 纯 SVG 转成的 Blob URL（浏览器按静态矢量图渲染，滚动与叠加动效时绝对不抖动） */
  imgUrl: string | null;
  /** 兜底内联 SVG（当图表包含 foreignObject 时使用） */
  rawSvg: string;
}

/** 按「主题 + 图表源码」持久缓存渲染结果，避免重复计算与闪烁 */
const diagramCache = new Map<string, CachedDiagram>();

function buildCachedDiagram(renderedSvg: string): CachedDiagram {
  // 补齐 xmlns 并将未自闭合的 <br> 规范为 XML 合法形式
  let normalizedSvg = renderedSvg.includes('xmlns=')
    ? renderedSvg
    : renderedSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  normalizedSvg = normalizedSvg.replace(/<br\s*>/gi, '<br/>');

  // 含 foreignObject 的 SVG 在 <img> 中会被浏览器安全策略忽略，自动回退内联 SVG
  if (/<foreignObject/i.test(normalizedSvg)) {
    return { imgUrl: null, rawSvg: normalizedSvg };
  }

  // 从 viewBox 提取精确固有宽高写入根 <svg>，防止 <img> 在 flex 容器下被压成 0px 或 300x150
  const vbMatch = normalizedSvg.match(/viewBox="[\d.\s-]+\s+([\d.]+)\s+([\d.]+)"/i);
  if (vbMatch) {
    const vbWidth = Math.ceil(Number(vbMatch[1]));
    const vbHeight = Math.ceil(Number(vbMatch[2]));
    if (vbWidth > 0 && vbHeight > 0) {
      normalizedSvg = normalizedSvg.replace(/<svg\b([^>]*)>/i, (_full, attrs: string) => {
        const cleaned = attrs
          .replace(/\s+width="[^"]*"/gi, '')
          .replace(/\s+height="[^"]*"/gi, '');
        return `<svg${cleaned} width="${vbWidth}" height="${vbHeight}">`;
      });
    }
  }

  const blob = new Blob([normalizedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const imgUrl = URL.createObjectURL(blob);
  return { imgUrl, rawSvg: normalizedSvg };
}

/**
 * 按需加载 Mermaid 并将代码块渲染为自适应亮 / 暗主题的稳定矢量图表：
 * - 关闭 htmlLabels 使用纯原生 SVG 文本，并通过 Blob URL 静态图像化，彻底消除滚动及上层动效引起的抖动
 * - 自动跟随博客明暗主题切换并带内存缓存
 * - 支持在「图表视图」和「源码视图」间切换并一键复制
 */
export const MermaidBlock = React.memo(function MermaidBlock({ chart }: MermaidBlockProps) {
  const { isDark } = useTheme();
  const rawId = useId();
  const safeBaseId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const cacheKey = `${isDark ? 'dark' : 'light'}:${chart}`;
  const initialHit = diagramCache.get(cacheKey) ?? null;

  const [diagram, setDiagram] = useState<CachedDiagram | null>(initialHit);
  const [imgFallback, setImgFallback] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(!initialHit);
  const [showCode, setShowCode] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const hit = diagramCache.get(cacheKey);
    setImgFallback(false);
    if (hit) {
      setDiagram(hit);
      setError('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setError('');
    setLoading((prev) => (diagram ? prev : true));

    (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          htmlLabels: false,
          theme: isDark ? 'dark' : 'default',
          fontFamily: "'PingFang SC', 'Microsoft YaHei', 'Inter', sans-serif",
          flowchart: {
            useMaxWidth: true,
            htmlLabels: false,
            curve: 'basis',
          },
        });

        const renderId = `${safeBaseId}-${isDark ? 'dark' : 'light'}-${Date.now()}`;
        const { svg: renderedSvg } = await mermaid.render(renderId, chart);
        const built = buildCachedDiagram(renderedSvg);
        diagramCache.set(cacheKey, built);

        if (!cancelled) {
          setDiagram(built);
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
      ) : loading || !diagram ? (
        <div className="py-10 text-center text-xs text-[var(--text-muted)]">
          正在渲染流程图...
        </div>
      ) : diagram.imgUrl && !imgFallback ? (
        <div className="mermaid-diagram p-4 sm:p-6 overflow-x-auto flex justify-center">
          <img
            src={diagram.imgUrl}
            alt="Mermaid 流程图"
            draggable={false}
            onError={() => setImgFallback(true)}
            className="block max-w-full h-auto select-none"
          />
        </div>
      ) : (
        <div
          className="mermaid-diagram p-4 sm:p-6 overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: diagram.rawSvg }}
        />
      )}
    </div>
  );
});
