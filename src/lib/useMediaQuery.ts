import { useEffect, useState } from 'react';

/** 订阅 CSS 媒体查询，返回当前是否匹配 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** 用户是否在系统中开启了「减少动态效果」 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/** 是否为可悬停的精确指针设备（鼠标 / 触控板） */
export function useFinePointer(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

/** 读取当前主题色相（来自 :root 的 --hue） */
export function readHue(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--hue');
  const hue = Number(value);
  return Number.isFinite(hue) && value.trim() !== '' ? hue : 210;
}
