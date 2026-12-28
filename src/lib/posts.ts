import { SITE_CONFIG, type CategoryConfig } from '../config/site';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  series?: string;
  seriesOrder?: number;
  cover?: string;
  pinned?: boolean;
  content: string;
  wordCount: number;
  readingMinutes: number;
  headings: TocHeading[];
}

export interface SeriesInfo {
  name: string;
  posts: Post[];
  latestDate: string;
  count: number;
}

export interface SeriesContext {
  name: string;
  posts: Post[];
  index: number;
  total: number;
  prev?: Post;
  next?: Post;
}

// Vite 编译期自动扫描 src/content/posts/ 下的所有 .md 文章
const rawModules = import.meta.glob('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[] | boolean>;
  content: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized.trim() };
  }

  const [, frontmatterBlock, body] = match;
  const data: Record<string, string | string[] | boolean> = {};

  for (const line of frontmatterBlock.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      const inner = rawValue.slice(1, -1).trim();
      data[key] = inner
        ? inner
            .split(',')
            .map((item) => stripQuotes(item))
            .filter(Boolean)
        : [];
    } else if (rawValue === 'true' || rawValue === 'false') {
      data[key] = rawValue === 'true';
    } else {
      data[key] = stripQuotes(rawValue);
    }
  }

  return { data, content: body.trim() };
}

// 与 rehype-slug / github-slugger 保持一致的中文友好标题锚点生成
export function slugifyHeading(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/ /g, '-');
}

function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();
  let inCodeBlock = false;

  for (const line of markdown.split('\n')) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[*_`~]/g, '').trim();
    const baseId = slugifyHeading(text);
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;

    headings.push({ id, text, level });
  }
  return headings;
}

function countWords(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`[\]()!-]/g, ' ');
  const cnChars = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
  const enWords = (plain.match(/[A-Za-z0-9_]+/g) || []).length;
  return cnChars + enWords;
}

/** 当文章未手写 summary 时，跳过标题、代码块与分隔线，提取干净的正文首段 */
function extractAutoSummary(markdown: string, maxLen = 115): string {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '\n');
  const lines = withoutCode
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s+/.test(line)) return false;
      if (/^[-*_]{3,}$/.test(line)) return false;
      if (/^!\[.*\]\(.*\)$/.test(line)) return false;
      if (/^\|.*\|$/.test(line)) return false;
      return true;
    })
    .map((line) =>
      line
        .replace(/^>\s*/, '')
        .replace(/^[-*+]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[`*_~]/g, '')
        .trim()
    )
    .filter(Boolean);

  const joined = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (!joined) return '点击阅读全文…';
  return joined.length > maxLen ? `${joined.slice(0, maxLen).trim()}…` : joined;
}

const categoryConfigMap = new Map<string, CategoryConfig>(
  SITE_CONFIG.categories.map((cat) => [cat.name, cat])
);

export function getCategoryMeta(category: string): CategoryConfig | undefined {
  return categoryConfigMap.get(category);
}

export function isFeaturedCategory(category: string): boolean {
  return Boolean(categoryConfigMap.get(category)?.featured);
}

function getCategoryPriority(category: string): number {
  return categoryConfigMap.get(category)?.priority ?? 0;
}

const parsedPosts: Post[] = Object.entries(rawModules)
  .map(([filePath, raw]) => {
    const fileName = filePath.split('/').pop() ?? 'untitled.md';
    const slug = fileName.replace(/\.md$/, '');
    const { data, content } = parseFrontmatter(raw);
    const wordCount = countWords(content);
    const readingMinutes = Math.max(1, Math.ceil(wordCount / 320));

    const parsedOrder =
      data.seriesOrder !== undefined && Number.isFinite(Number(data.seriesOrder))
        ? Number(data.seriesOrder)
        : undefined;

    return {
      slug,
      title: String(data.title || slug),
      date: String(data.date || '2026-11-24'),
      summary: data.summary ? String(data.summary) : extractAutoSummary(content),
      category: String(data.category || '学习笔记'),
      tags: Array.isArray(data.tags) ? data.tags : [],
      series: data.series ? String(data.series) : undefined,
      seriesOrder: parsedOrder,
      cover: data.cover ? String(data.cover) : undefined,
      pinned: Boolean(data.pinned),
      content,
      wordCount,
      readingMinutes,
      headings: extractHeadings(content),
    };
  })
  .sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    const priorityDiff = getCategoryPriority(b.category) - getCategoryPriority(a.category);
    if (priorityDiff !== 0) return priorityDiff;
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    if (a.series && a.series === b.series) {
      return (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999);
    }
    return a.title.localeCompare(b.title, 'zh-CN');
  });

const seriesMap = new Map<string, SeriesInfo>();
for (const post of parsedPosts) {
  if (!post.series) continue;
  const existing = seriesMap.get(post.series);
  if (existing) {
    existing.posts.push(post);
    if (post.date > existing.latestDate) existing.latestDate = post.date;
  } else {
    seriesMap.set(post.series, {
      name: post.series,
      posts: [post],
      latestDate: post.date,
      count: 0,
    });
  }
}

const allSeriesList: SeriesInfo[] = Array.from(seriesMap.values())
  .map((info) => {
    const sorted = [...info.posts].sort((a, b) => {
      const orderDiff = (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999);
      if (orderDiff !== 0) return orderDiff;
      return a.date.localeCompare(b.date);
    });
    return { ...info, posts: sorted, count: sorted.length };
  })
  .sort((a, b) => b.latestDate.localeCompare(a.latestDate));

export function getAllPosts(): Post[] {
  return parsedPosts;
}

export function getFeaturedPosts(): Post[] {
  return parsedPosts.filter((p) => isFeaturedCategory(p.category));
}

export function getAllSeries(): SeriesInfo[] {
  return allSeriesList;
}

export function getSeriesInfo(seriesName: string): SeriesInfo | undefined {
  return allSeriesList.find((s) => s.name === seriesName);
}

export function getSeriesContext(post: Post): SeriesContext | undefined {
  if (!post.series) return undefined;
  const info = getSeriesInfo(post.series);
  if (!info || info.posts.length < 2) return undefined;
  const index = info.posts.findIndex((p) => p.slug === post.slug);
  if (index === -1) return undefined;
  return {
    name: info.name,
    posts: info.posts,
    index,
    total: info.posts.length,
    prev: index > 0 ? info.posts[index - 1] : undefined,
    next: index < info.posts.length - 1 ? info.posts[index + 1] : undefined,
  };
}

export function getPostBySlug(slug: string): Post | undefined {
  return parsedPosts.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): { prev?: Post; next?: Post } {
  const index = parsedPosts.findIndex((p) => p.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? parsedPosts[index - 1] : undefined,
    next: index < parsedPosts.length - 1 ? parsedPosts[index + 1] : undefined,
  };
}

export interface CategorySummary {
  name: string;
  description: string;
  icon: CategoryConfig['icon'];
  featured?: boolean;
  count: number;
}

export function getCategories(): CategorySummary[] {
  const countMap = new Map<string, number>();
  for (const post of parsedPosts) {
    countMap.set(post.category, (countMap.get(post.category) || 0) + 1);
  }

  // 先按 site.ts 中配置的固定版块顺序输出（即便 0 篇也保留）
  const result: CategorySummary[] = SITE_CONFIG.categories.map((cat) => ({
    name: cat.name,
    description: cat.description,
    icon: cat.icon,
    featured: cat.featured,
    count: countMap.get(cat.name) || 0,
  }));

  // 兼容文章中可能存在的其他自定义分类
  for (const [name, count] of countMap.entries()) {
    if (!categoryConfigMap.has(name)) {
      result.push({
        name,
        description: '',
        icon: 'book',
        count,
      });
    }
  }

  return result;
}

export function getTags(): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of parsedPosts) {
    for (const tag of post.tags) {
      map.set(tag, (map.get(tag) || 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function searchPosts(query: string): Post[] {
  const q = query.trim().toLowerCase();
  if (!q) return parsedPosts.slice(0, 6);
  return parsedPosts.filter((post) => {
    const haystack = [
      post.title,
      post.summary,
      post.category,
      post.series || '',
      post.tags.join(' '),
      post.content,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
