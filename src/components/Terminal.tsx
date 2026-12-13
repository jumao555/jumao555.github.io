import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useEffects, type EffectKey } from '../context/EffectsContext';
import { useTheme } from '../context/ThemeContext';
import { getAllPosts } from '../lib/posts';

type LineKind = 'input' | 'output' | 'error' | 'system';

interface Line {
  id: number;
  kind: LineKind;
  content: React.ReactNode;
}

const PROMPT = 'guest@jumao:~$';

const PAGES: Record<string, string> = {
  home: '/',
  archives: '/archives',
  projects: '/projects',
  roadmap: '/roadmap',
  about: '/about',
};

const HELP: [string, string][] = [
  ['help', '查看所有命令'],
  ['whoami', '我是谁'],
  ['neofetch', '展示系统信息（彩蛋）'],
  ['skills', '常用技术栈'],
  ['projects', '项目列表'],
  ['open <项目名>', '在新标签页打开项目仓库'],
  ['roadmap', '学习路线进度'],
  ['posts', '文章列表'],
  ['goto <页面>', 'home / archives / projects / roadmap / about'],
  ['theme <参数>', 'dark / light / random / 0-360 色相'],
  ['snow | cursor | cat [on|off]', '开关飘雪 / 鼠标特效 / 猫咪'],
  ['github', '打开我的 GitHub'],
  ['date', '当前时间'],
  ['echo <文本>', '复读机'],
  ['history', '命令历史'],
  ['clear', '清屏（Ctrl + L）'],
  ['exit', '关闭终端（Esc）'],
];

const COMMAND_NAMES = [
  'help', 'whoami', 'neofetch', 'skills', 'projects', 'open', 'roadmap', 'posts', 'goto',
  'theme', 'snow', 'cursor', 'cat', 'github', 'date', 'echo', 'history', 'clear', 'exit', 'sudo',
];

const TOGGLE_LABELS: Record<EffectKey, string> = {
  snow: '飘雪',
  cursor: '鼠标特效',
  pet: '猫咪桌宠',
};

const CAT_ART = String.raw` /\_/\
( o.o )
 > ^ <`;

function isEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}

function roadmapProgress() {
  return SITE_CONFIG.roadmap.map((track) => {
    const score = track.stages.reduce(
      (sum, s) => sum + (s.status === 'done' ? 1 : s.status === 'doing' ? 0.5 : 0),
      0
    );
    return { track, percent: Math.round((score / track.stages.length) * 100) };
  });
}

function bar(percent: number, width = 20) {
  const filled = Math.round((percent / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

/** 网页终端彩蛋：按 ` 键唤出 */
export function Terminal() {
  const { terminalOpen, setTerminalOpen, settings, setEffect } = useEffects();
  const { isDark, toggleTheme, setHue } = useTheme();
  const navigate = useNavigate();

  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const print = useCallback((content: React.ReactNode, kind: LineKind = 'output') => {
    setLines((prev) => [...prev, { id: idRef.current++, kind, content }]);
  }, []);

  // 全局快捷键：` 打开 / 关闭
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const isBackquote = e.key === '`' || e.key === '·' || e.code === 'Backquote';
      if (isBackquote && !isEditable(e.target)) {
        e.preventDefault();
        setTerminalOpen(!terminalOpen);
      } else if (e.key === 'Escape' && terminalOpen) {
        setTerminalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [terminalOpen, setTerminalOpen]);

  // 首次打开时显示欢迎语
  useEffect(() => {
    if (!terminalOpen) return;
    if (lines.length === 0) {
      print(`Jumao's Space Terminal v1.0 · ${new Date().toLocaleString('zh-CN')}`, 'system');
      print('输入 help 查看可用命令，按 Tab 自动补全，Esc 关闭。', 'system');
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [terminalOpen, lines.length, print]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const handleToggle = (key: EffectKey, arg?: string) => {
    const next = arg === 'on' ? true : arg === 'off' ? false : !settings[key];
    setEffect(key, next);
    print(`${TOGGLE_LABELS[key]}已${next ? '开启 ✓' : '关闭'}`);
  };

  const run = (raw: string) => {
    const trimmed = raw.trim();
    print(
      <span>
        <span className="text-emerald-400">{PROMPT}</span> {trimmed}
      </span>,
      'input'
    );
    if (!trimmed) return;

    setHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    const [rawCmd, ...args] = trimmed.split(/\s+/);
    const cmd = rawCmd.toLowerCase();
    const arg = args.join(' ');

    switch (cmd) {
      case 'help':
        print(
          <div className="grid grid-cols-[minmax(0,13rem)_1fr] gap-x-4 gap-y-0.5">
            {HELP.map(([name, desc]) => (
              <React.Fragment key={name}>
                <span className="text-accent">{name}</span>
                <span className="text-slate-400">{desc}</span>
              </React.Fragment>
            ))}
          </div>
        );
        break;

      case 'whoami':
        print(
          <div>
            <div>
              <span className="text-accent font-semibold">{SITE_CONFIG.author}</span>{' '}
              <span className="text-slate-500">{SITE_CONFIG.handle}</span>
            </div>
            <div className="text-slate-300">{SITE_CONFIG.bio}</div>
          </div>
        );
        break;

      case 'neofetch': {
        const info: [string, string][] = [
          ['OS', 'Jumao\'s Space (React 19 + Vite)'],
          ['Host', 'GitHub Pages'],
          ['Role', '大二学生 · Android 开发'],
          ['Learning', 'AI Agent'],
          ['Shell', 'jumao-sh 1.0'],
          ['Theme', `${isDark ? 'Dark' : 'Light'} · hue ${document.documentElement.style.getPropertyValue('--hue') || SITE_CONFIG.defaultHue}°`],
          ['Projects', String(SITE_CONFIG.projects.length)],
          ['Posts', String(getAllPosts().length)],
        ];
        print(
          <div className="flex gap-6 flex-wrap">
            <pre className="text-accent leading-tight m-0">{CAT_ART}</pre>
            <div>
              <div className="text-accent font-semibold">
                guest<span className="text-slate-400">@</span>jumao
              </div>
              <div className="text-slate-600">-----------------</div>
              {info.map(([k, v]) => (
                <div key={k}>
                  <span className="text-accent font-semibold">{k}</span>
                  <span className="text-slate-400">: </span>
                  <span>{v}</span>
                </div>
              ))}
              <div className="flex gap-1 mt-1.5">
                {[0, 40, 90, 160, 210, 262, 330].map((h) => (
                  <span key={h} className="w-4 h-3 rounded-sm" style={{ background: `hsl(${h}, 80%, 60%)` }} />
                ))}
              </div>
            </div>
          </div>
        );
        break;
      }

      case 'skills':
        print(
          <div className="flex flex-wrap gap-1.5">
            {SITE_CONFIG.techStack.map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-md bg-white/8 text-accent">
                {t}
              </span>
            ))}
          </div>
        );
        break;

      case 'projects':
        print(
          <div className="space-y-1">
            {SITE_CONFIG.projects.map((p) => (
              <div key={p.name}>
                <span className="text-accent font-semibold">{p.name}</span>{' '}
                <span className={p.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'}>
                  [{p.status}]
                </span>{' '}
                <span className="text-slate-400">{p.tags.join(' · ')}</span>
              </div>
            ))}
            <div className="text-slate-500">提示：输入 open &lt;项目名&gt; 打开仓库</div>
          </div>
        );
        break;

      case 'open': {
        if (!arg) {
          print('用法：open <项目名>，例如 open sunny', 'error');
          break;
        }
        const project = SITE_CONFIG.projects.find((p) =>
          p.name.toLowerCase().includes(arg.toLowerCase())
        );
        if (!project) {
          print(`找不到项目：${arg}`, 'error');
          break;
        }
        window.open(project.repoUrl, '_blank', 'noopener,noreferrer');
        print(`正在打开 ${project.name} → ${project.repoUrl}`);
        break;
      }

      case 'roadmap':
        print(
          <div className="space-y-1">
            {roadmapProgress().map(({ track, percent }) => (
              <div key={track.id}>
                <span className="inline-block w-28 text-accent">{track.name}</span>
                <span className="text-emerald-400">{bar(percent)}</span>
                <span className="text-slate-300"> {percent}%</span>
              </div>
            ))}
            <div className="text-slate-500">输入 goto roadmap 查看详情</div>
          </div>
        );
        break;

      case 'posts': {
        const posts = getAllPosts();
        if (posts.length === 0) {
          print('还没有文章，主人正在努力码字中…… ✍️');
        } else {
          print(
            <div className="space-y-0.5">
              {posts.map((p) => (
                <div key={p.slug}>
                  <span className="text-slate-500">{p.date}</span>{' '}
                  <span className="text-accent">{p.title}</span>
                </div>
              ))}
            </div>
          );
        }
        break;
      }

      case 'goto':
      case 'cd': {
        const key = arg.replace(/^\/+/, '').toLowerCase() || 'home';
        const path = PAGES[key] ?? (key === '~' ? '/' : undefined);
        if (!path) {
          print(`没有这个页面：${arg}（可选：${Object.keys(PAGES).join(' / ')}）`, 'error');
          break;
        }
        print(`正在前往 ${path} ...`);
        navigate(path);
        window.setTimeout(() => setTerminalOpen(false), 250);
        break;
      }

      case 'theme': {
        const value = arg.toLowerCase();
        if (value === 'dark' || value === 'light') {
          if ((value === 'dark') !== isDark) toggleTheme();
          print(`已切换为${value === 'dark' ? '暗色' : '浅色'}模式`);
        } else if (value === 'random') {
          const h = Math.floor(Math.random() * 361);
          setHue(h);
          print(`随机主题色相：${h}°`);
        } else if (value !== '' && Number.isFinite(Number(value))) {
          const h = Math.max(0, Math.min(360, Math.round(Number(value))));
          setHue(h);
          print(`主题色相已设为 ${h}°`);
        } else {
          print('用法：theme dark | light | random | 0-360', 'error');
        }
        break;
      }

      case 'snow':
        handleToggle('snow', arg);
        break;
      case 'cursor':
        handleToggle('cursor', arg);
        break;
      case 'cat':
        handleToggle('pet', arg);
        break;

      case 'github':
        window.open(`https://github.com/${SITE_CONFIG.githubUsername}`, '_blank', 'noopener,noreferrer');
        print(`正在打开 github.com/${SITE_CONFIG.githubUsername}`);
        break;

      case 'date':
        print(new Date().toLocaleString('zh-CN', { dateStyle: 'full', timeStyle: 'medium' }));
        break;

      case 'echo':
        print(arg || '');
        break;

      case 'history':
        print(
          history.length === 0
            ? '（暂无历史）'
            : history.map((h, i) => `${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n')
        );
        break;

      case 'clear':
        setLines([]);
        break;

      case 'exit':
      case 'quit':
        setTerminalOpen(false);
        break;

      case 'sudo':
        print('权限不足：这里只有猫咪拥有 root 权限 🐱', 'error');
        break;

      case 'rm':
        print('rm: 想删库跑路？先问问猫咪同不同意 😼', 'error');
        break;

      default:
        print(`command not found: ${rawCmd}，输入 help 查看可用命令`, 'error');
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      run(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const value = input.trimStart();
      if (!value || value.includes(' ')) {
        const [c, partial = ''] = value.split(/\s+/);
        if (c === 'goto' || c === 'cd') {
          const match = Object.keys(PAGES).filter((p) => p.startsWith(partial.toLowerCase()));
          if (match.length === 1) setInput(`${c} ${match[0]}`);
        }
        return;
      }
      const matches = COMMAND_NAMES.filter((c) => c.startsWith(value.toLowerCase()));
      if (matches.length === 1) {
        setInput(`${matches[0]} `);
      } else if (matches.length > 1) {
        print(matches.join('    '), 'system');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === 'Escape') {
      setTerminalOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {terminalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setTerminalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl overflow-hidden bg-[#0d121c]/95 border border-white/10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
            role="dialog"
            aria-label="网页终端"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.04] border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTerminalOpen(false)}
                  aria-label="关闭终端"
                  className="w-3 h-3 rounded-full bg-rose-400/90 hover:bg-rose-400 cursor-pointer"
                />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-xs font-mono-code text-slate-400">guest@jumao: ~</span>
              </div>
              <button
                type="button"
                onClick={() => setTerminalOpen(false)}
                aria-label="关闭终端"
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={bodyRef}
              onClick={() => inputRef.current?.focus()}
              className="terminal-body h-[min(60vh,440px)] overflow-y-auto px-4 py-3 font-mono-code text-[13px] leading-relaxed text-slate-200"
            >
              {lines.map((line) => (
                <div
                  key={line.id}
                  className={`whitespace-pre-wrap break-words mb-1 ${
                    line.kind === 'error'
                      ? 'text-rose-400'
                      : line.kind === 'system'
                        ? 'text-slate-500'
                        : ''
                  }`}
                >
                  {line.content}
                </div>
              ))}
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 shrink-0">{PROMPT}</span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoComplete="off"
                  aria-label="终端命令输入"
                  className="flex-1 min-w-0 bg-transparent outline-none text-slate-100 caret-[var(--primary)]"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
