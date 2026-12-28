#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const POSTS_DIR = path.resolve(__dirname, '../src/content/posts');

// 与 src/config/site.ts 中的 SITE_CONFIG.categories 保持同步
const PRESET_CATEGORIES = [
  { name: '技术专栏', desc: '成体系的原理剖析、架构实践、性能调优与项目复盘' },
  { name: '学习笔记', desc: '系统记录 Android 客户端与 AI Agent 的知识积累' },
  { name: '踩坑实录', desc: '真实报错现场、排查思路与根因总结' },
  { name: '成长随笔', desc: '阶段复盘、学习方法与个人思考感悟' },
];
const DEFAULT_CATEGORY_INDEX = 1; // 默认「学习笔记」

function resolveCategory(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return PRESET_CATEGORIES[DEFAULT_CATEGORY_INDEX].name;
  const num = Number(trimmed);
  if (Number.isInteger(num) && num >= 1 && num <= PRESET_CATEGORIES.length) {
    return PRESET_CATEGORIES[num - 1].name;
  }
  return trimmed;
}

function formatToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 将标题或自定义名称转为跨平台安全的文件名（不含扩展名） */
function toSafeSlug(raw, dateStr) {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!cleaned) return `post-${dateStr}`;
  // 如果仅包含 ASCII 字母数字、下划线和连字符，直接使用；否则加上日期前缀避免重名且便于排序
  if (/^[a-z0-9_-]+$/.test(cleaned)) return cleaned;
  return `${dateStr}-${cleaned}`;
}

function parseTags(raw) {
  if (!raw) return [];
  return raw
    .split(/[,，、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function escapeYaml(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function printHelp() {
  console.log(`
用法：
  npm run new                             交互式引导创建新文章（推荐）
  npm run new "文章标题" [选项]            命令行快捷创建新文章

选项（兼容 PowerShell / CMD / Bash，无需额外加 --）：
  category=<分类|1-4> 或 -c <分类>         文章版块（1.技术专栏 2.学习笔记 3.踩坑实录 4.成长随笔，默认：学习笔记）
  tags=<标签>         或 -t <标签>         文章标签，用逗号分隔，例如 tags="Android,Kotlin"
  series=<系列名>     或 --series <系列名>  所属系列专题，例如 series="Kotlin 系统学习"
  order=<序号>        或 --order <序号>     系列内排序号（数字）
  slug=<文件名>       或 -s <文件名>       自定义文件名（不含 .md 后缀）
  summary=<摘要>      或 --summary <摘要>  文章摘要
  pinned=true         或 --pinned          设为置顶文章
  help                或 --help            显示帮助信息

示例：
  npm run new "Kotlin 协程入门笔记"
  npm run new "Handler 消息机制源码剖析" category=1 tags="Android,Framework" slug=handler-deep-dive
  npm run new "Jetpack Compose 布局实战" category=学习笔记 tags="Android,Compose" slug=compose-layout
`);
}

function parseArgs(argv) {
  const opts = {
    title: '',
    category: '',
    tags: '',
    series: '',
    order: '',
    slug: '',
    summary: '',
    pinned: false,
    help: false,
  };

  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help' || arg === 'help') {
      opts.help = true;
    } else if (arg === '--pinned' || arg === 'pinned=true') {
      opts.pinned = true;
    } else if (arg.startsWith('category=')) {
      opts.category = arg.slice('category='.length);
    } else if (arg.startsWith('tags=')) {
      opts.tags = arg.slice('tags='.length);
    } else if (arg.startsWith('series=')) {
      opts.series = arg.slice('series='.length);
    } else if (arg.startsWith('order=')) {
      opts.order = arg.slice('order='.length);
    } else if (arg.startsWith('slug=')) {
      opts.slug = arg.slice('slug='.length);
    } else if (arg.startsWith('summary=')) {
      opts.summary = arg.slice('summary='.length);
    } else if (arg === '-c' || arg === '--category') {
      opts.category = argv[++i] ?? '';
    } else if (arg === '-t' || arg === '--tags') {
      opts.tags = argv[++i] ?? '';
    } else if (arg === '--series') {
      opts.series = argv[++i] ?? '';
    } else if (arg === '--order') {
      opts.order = argv[++i] ?? '';
    } else if (arg === '-s' || arg === '--slug') {
      opts.slug = argv[++i] ?? '';
    } else if (arg === '--summary') {
      opts.summary = argv[++i] ?? '';
    } else if (!arg.startsWith('-')) {
      positionals.push(arg);
    }
  }

  if (positionals.length > 0) {
    opts.title = positionals.join(' ').trim();
  }
  return opts;
}

async function promptInteractive(initial) {
  const rl = readline.createInterface({ input, output });
  try {
    console.log('\n✍️  创建新博客文章（直接回车使用括号中的默认值）\n');

    let title = initial.title;
    while (!title) {
      title = (await rl.question('文章标题（必填）：')).trim();
      if (!title) console.log('  ↳ 标题不能为空，请重新输入。');
    }

    console.log('\n请选择文章版块分类：');
    PRESET_CATEGORIES.forEach((cat, idx) => {
      const marker = idx === DEFAULT_CATEGORY_INDEX ? '（默认）' : '';
      console.log(`  ${idx + 1}. ${cat.name}${marker} - ${cat.desc}`);
    });
    const categoryInput = (
      await rl.question(`输入编号 1-${PRESET_CATEGORIES.length} 或自定义名称（默认 ${DEFAULT_CATEGORY_INDEX + 1}）：`)
    ).trim();
    const category = resolveCategory(categoryInput);

    const tagsInput = (
      await rl.question('文章标签（用逗号分隔，如 Android,Kotlin,Room，可留空）：')
    ).trim();

    const series = (
      await rl.question('所属系列专题（例如 Kotlin 系统学习，可留空）：')
    ).trim();

    const order = series
      ? (await rl.question('系列内排序编号（数字，可留空）：')).trim()
      : '';

    const summary = (await rl.question('一句话摘要（可留空，留空会自动提取正文首段）：')).trim();

    const dateStr = formatToday();
    const suggestedSlug = toSafeSlug(title, dateStr);
    const slugInput = (await rl.question(`文件名 slug（默认 ${suggestedSlug}）：`)).trim();

    const pinnedInput = (await rl.question('是否置顶？[y/N]：')).trim().toLowerCase();
    const pinned = pinnedInput === 'y' || pinnedInput === 'yes';

    return {
      title,
      category,
      tags: parseTags(tagsInput),
      series,
      order,
      summary,
      slug: slugInput ? toSafeSlug(slugInput, dateStr) : suggestedSlug,
      pinned,
      date: dateStr,
    };
  } finally {
    rl.close();
  }
}

function buildMarkdown({ title, date, category, tags, series, order, summary, pinned }) {
  const lines = [
    '---',
    `title: "${escapeYaml(title)}"`,
    `date: ${date}`,
    `category: "${escapeYaml(category)}"`,
    `tags: [${tags.map((t) => `"${escapeYaml(t)}"`).join(', ')}]`,
  ];

  if (series) {
    lines.push(`series: "${escapeYaml(series)}"`);
    if (order && Number.isFinite(Number(order))) {
      lines.push(`seriesOrder: ${Number(order)}`);
    }
  }
  if (summary) {
    lines.push(`summary: "${escapeYaml(summary)}"`);
  }
  if (pinned) {
    lines.push('pinned: true');
  }

  lines.push(
    '---',
    '',
    '在这里写下文章的开头引言，简述背景或你想记录的核心问题。',
    '',
    '## 核心内容',
    '',
    '展开你的思路、实现步骤或踩坑记录：',
    '',
    '```kotlin',
    '// 可以在这里放代码示例',
    '```',
    '',
    '## 小结',
    '',
    '总结收获、注意事项或后续计划。',
    ''
  );

  return lines.join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const dateStr = formatToday();
  let meta;

  if (args.title) {
    meta = {
      title: args.title,
      category: resolveCategory(args.category),
      tags: parseTags(args.tags),
      series: args.series.trim(),
      order: args.order.trim(),
      summary: args.summary.trim(),
      slug: args.slug ? toSafeSlug(args.slug, dateStr) : toSafeSlug(args.title, dateStr),
      pinned: args.pinned,
      date: dateStr,
    };
  } else {
    meta = await promptInteractive(args);
  }

  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const targetPath = path.join(POSTS_DIR, `${meta.slug}.md`);

  if (fs.existsSync(targetPath)) {
    console.error(`\n❌ 文件已存在：${path.relative(process.cwd(), targetPath)}`);
    console.error('请更换标题，或使用 -s / --slug 指定不同的文件名。');
    process.exit(1);
  }

  const content = buildMarkdown(meta);
  fs.writeFileSync(targetPath, content, 'utf8');

  const relPath = path.relative(process.cwd(), targetPath).replace(/\\/g, '/');
  console.log(`\n✅ 新文章已创建：${relPath}`);
  console.log(`   标题：${meta.title}`);
  console.log(`   分类：${meta.category}${meta.tags.length ? ` · 标签：${meta.tags.join(', ')}` : ''}`);
  console.log('\n接下来你可以：');
  console.log(`  1. 打开 ${relPath} 开始写作`);
  console.log('  2. 运行 npm run dev 本地预览效果');
  console.log('  3. git add . && git commit -m "post: ' + meta.title + '" && git push 发布上线\n');
}

main().catch((err) => {
  console.error('❌ 创建文章失败：', err);
  process.exit(1);
});
