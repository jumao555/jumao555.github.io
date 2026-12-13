import { useEffect, useRef } from 'react';
import { MessageSquareHeart, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useTheme } from '../context/ThemeContext';

interface GiscusCommentsProps {
  title?: string;
}

/**
 * 基于 GitHub Discussions 的 Giscus 评论系统：
 * - 自动跟随博客亮 / 暗主题切换（postMessage 实时同步，无需刷新页面）
 * - 未填写 categoryId 时展示简洁的启用指引卡片
 */
export function GiscusComments({ title = '评论交流' }: GiscusCommentsProps) {
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const { repo, repoId, category, categoryId } = SITE_CONFIG.giscus;
  const configured = Boolean(repo && repoId && category && categoryId);
  const giscusTheme = isDark ? 'dark_dimmed' : 'light';

  // 挂载 Giscus 脚本
  useEffect(() => {
    if (!configured || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', 'pathname');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', giscusTheme);
    script.setAttribute('data-lang', 'zh-CN');
    script.setAttribute('data-loading', 'lazy');

    container.appendChild(script);
  }, [configured, repo, repoId, category, categoryId]);

  // 动态同步亮暗主题到已加载的 Giscus iframe
  useEffect(() => {
    if (!configured) return;
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
    iframe?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme: giscusTheme } } },
      'https://giscus.app'
    );
  }, [configured, giscusTheme]);

  return (
    <section className="glass-card rounded-[2rem] p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-4">
        <MessageSquareHeart className="w-5 h-5 text-accent" />
        <h2 className="text-lg font-bold text-[var(--text-primary)]">{title}</h2>
      </div>

      {configured ? (
        <div ref={containerRef} className="min-h-[160px]" />
      ) : (
        <div className="rounded-2xl bg-black/3 dark:bg-white/4 border border-[var(--border-subtle)] p-5 text-xs sm:text-sm text-[var(--text-secondary)] space-y-2.5">
          <p className="font-medium text-[var(--text-primary)]">
            Giscus 评论组件已就绪，只需最后一步开启 GitHub Discussions：
          </p>
          <ol className="list-decimal pl-5 space-y-1.5 leading-relaxed">
            <li>
              在仓库{' '}
              <span className="font-mono-code text-accent">{repo}</span> 的{' '}
              <strong>Settings → Features</strong> 中勾选 <strong>Discussions</strong>，并安装{' '}
              <a
                href="https://github.com/apps/giscus"
                target="_blank"
                rel="noreferrer"
                className="text-accent underline underline-offset-2 inline-flex items-center gap-0.5"
              >
                giscus App
                <ExternalLink className="w-3 h-3" />
              </a>
              。
            </li>
            <li>
              前往{' '}
              <a
                href="https://giscus.app/zh-CN"
                target="_blank"
                rel="noreferrer"
                className="text-accent underline underline-offset-2 inline-flex items-center gap-0.5"
              >
                giscus.app
                <ExternalLink className="w-3 h-3" />
              </a>{' '}
              选择分类后复制生成的 <code className="font-mono-code text-accent">categoryId</code>，填入{' '}
              <code className="font-mono-code text-accent">src/config/site.ts</code>（
              <code className="font-mono-code">repoId</code> 已预填好）。
            </li>
          </ol>
        </div>
      )}
    </section>
  );
}
