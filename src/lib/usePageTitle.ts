import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/site';

/** 根据当前页面动态更新浏览器标签页标题 */
export function usePageTitle(pageTitle?: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = pageTitle
      ? `${pageTitle} · ${SITE_CONFIG.title}`
      : `${SITE_CONFIG.title} · Android & AI Agent 技术博客`;
    return () => {
      document.title = prev;
    };
  }, [pageTitle]);
}
