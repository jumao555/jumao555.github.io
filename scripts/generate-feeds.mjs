import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'src/content/posts');
const DIST_DIR = path.join(ROOT, 'dist');

const SITE_URL = 'https://jumao555.github.io';
const SITE_TITLE = "Jumao's Space";
const SITE_DESC =
  '大二 Android 客户端开发者的个人数字花园，记录 Kotlin、Android、AI Agent 学习笔记与项目实战。';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripQuotes(v) {
  const t = v.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parsePost(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const slug = path.basename(filePath, '.md');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = {};
  const body = match ? match[2].trim() : raw.trim();

  if (match) {
    for (const line of match[1].split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf(':');
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (val.startsWith('[') && val.endsWith(']')) {
        data[key] = val
          .slice(1, -1)
          .split(',')
          .map((s) => stripQuotes(s))
          .filter(Boolean);
      } else {
        data[key] = stripQuotes(val);
      }
    }
  }

  const fallbackSummary = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s+.*$/gm, '')
    .replace(/[#>*`[\]()!-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);

  return {
    slug,
    title: data.title || slug,
    date: data.date || new Date().toISOString().slice(0, 10),
    category: data.category || '学习笔记',
    summary: data.summary || fallbackSummary,
  };
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.warn('dist 目录不存在，跳过 RSS / Sitemap 生成。');
    return;
  }

  const files = fs.existsSync(POSTS_DIR)
    ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'))
    : [];

  const posts = files
    .map((f) => parsePost(path.join(POSTS_DIR, f)))
    .sort((a, b) => b.date.localeCompare(a.date));

  const nowRfc822 = new Date().toUTCString();
  const todayIso = new Date().toISOString().slice(0, 10);

  // 生成 RSS 2.0
  const rssItems = posts
    .map((post) => {
      const link = `${SITE_URL}/posts/${encodeURIComponent(post.slug)}`;
      const pubDate = new Date(`${post.date}T00:00:00+08:00`).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.summary)}</description>
    </item>`;
    })
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESC)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${nowRfc822}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;

  // 生成 Sitemap
  const staticRoutes = ['', '/archives', '/projects', '/roadmap', '/about'];
  const urlEntries = [
    ...staticRoutes.map(
      (route) => `  <url>
    <loc>${SITE_URL}${route || '/'}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>${route === '' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${route === '' ? '1.0' : '0.7'}</priority>
  </url>`
    ),
    ...posts.map(
      (post) => `  <url>
    <loc>${escapeXml(`${SITE_URL}/posts/${encodeURIComponent(post.slug)}`)}</loc>
    <lastmod>${post.date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ].join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

  fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`✓ Generated dist/rss.xml & dist/sitemap.xml (${posts.length} posts)`);
}

main();
