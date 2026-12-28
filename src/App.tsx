import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { EffectsProvider } from './context/EffectsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { Terminal } from './components/Terminal';
import { BackToTop } from './components/BackToTop';
import { CursorEffects } from './components/effects/CursorEffects';
import { SnowEffect } from './components/effects/SnowEffect';
import { CatPet } from './components/effects/CatPet';
import { HomePage } from './pages/HomePage';

// 非首屏路由按需懒加载，显著减小首页主 JS 体积
const PostDetailPage = lazy(() =>
  import('./pages/PostDetailPage').then((m) => ({ default: m.PostDetailPage }))
);
const ArchivesPage = lazy(() =>
  import('./pages/ArchivesPage').then((m) => ({ default: m.ArchivesPage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);

function PageLoadingFallback() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-28 pb-16">
      <div className="glass-card rounded-3xl p-10 flex items-center justify-center gap-3 text-sm text-[var(--text-muted)]">
        <span className="w-4 h-4 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        <span>页面加载中...</span>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-32 pb-16 text-center">
      <div className="glass-card rounded-3xl p-12">
        <p className="text-5xl font-bold font-mono-code text-accent">404</p>
        <h1 className="mt-3 text-xl font-bold text-[var(--text-primary)]">
          页面走丢了
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          你访问的地址不存在，回到首页继续逛逛吧。
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium"
        >
          返回首页
        </Link>
      </div>
    </div>
  );
}

function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* 全站柔和流动氛围背景 */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      <ScrollToTop />
      <CursorEffects />
      <SnowEffect />
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Terminal />

      <div className="flex-1">
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/posts/:slug" element={<PostDetailPage />} />
            <Route path="/archives" element={<ArchivesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>

      <CatPet />
      <BackToTop />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <EffectsProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </EffectsProvider>
    </ThemeProvider>
  );
}
