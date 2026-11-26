import { lazy, StrictMode, Suspense, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useMatch, useParams } from 'react-router-dom';
import { Button, CssBaseline, IconButton, ThemeProvider, createTheme } from '@mui/material';
import { CertContext, useCert } from './cert';
import { certificationById, defaultCertification, type Certification } from './certifications';
import { byId } from './data/bank';
import { CertDashboard, CertificationsIndex, Home } from './Home';
import { Catalogue, ComparisonLab, Lesson } from './Learn';
const MemoryCity = lazy(() => import('./MemoryCity').then((m) => ({ default: m.MemoryCity })));
import { paths } from './paths';
const Playground = lazy(() => import('./Playground').then((m) => ({ default: m.Playground })));
const TutorialPage = lazy(() => import('./Tutorial').then((m) => ({ default: m.TutorialPage })));
const TutorialsIndex = lazy(() => import('./Tutorial').then((m) => ({ default: m.TutorialsIndex })));
import { tutorialBySlug } from './tutorials';
const Mocks = lazy(() => import('./Questions').then((m) => ({ default: m.Mocks })));
const Practice = lazy(() => import('./Questions').then((m) => ({ default: m.Practice })));
const Flashcards = lazy(() => import('./Recall').then((m) => ({ default: m.Flashcards })));
const Games = lazy(() => import('./Recall').then((m) => ({ default: m.Games })));
const CheatSheets = lazy(() => import('./Revision').then((m) => ({ default: m.CheatSheets })));
const Planner = lazy(() => import('./Revision').then((m) => ({ default: m.Planner })));
const Revision = lazy(() => import('./Revision').then((m) => ({ default: m.Revision })));
const Settings = lazy(() => import('./Revision').then((m) => ({ default: m.Settings })));
const WeakTopics = lazy(() => import('./Revision').then((m) => ({ default: m.WeakTopics })));
import { metaFor, RouteMeta } from './seo';
import { site } from './site';
import { ProgressStore, useProgress } from './store';
import { Empty, Go, Icon } from './ui';
import './styles.css';

type NavLinkItem = [to: string, label: string, icon: string];

function navigationFor(cert: Certification): { title: string; links: NavLinkItem[] }[] {
  const to = (sub = '') => paths.cert(cert.id, sub);
  return [
    { title: 'Start', links: [[paths.home, 'Home', 'home'], [paths.tutorials, 'Interactive tutorials', 'games']] },
    { title: cert.code, links: [[to(), `Dashboard`, 'target'], [to('planner'), 'Study planner', 'calendar'],
      ...(cert.tutorials ?? []).flatMap((slug): NavLinkItem[] => { const t = tutorialBySlug(slug); return t ? [[paths.tutorial(slug), t.title, 'city']] : []; })] },
    { title: 'Exam domains', links: cert.domains.map((d) => [to(`domain/${d.id}`), `D${d.id} · ${d.title}`, d.glyph]) },
    { title: 'Practice', links: [[to('flashcards'), 'Flashcards', 'cards'], [to('games'), 'Learning games', 'games'],
      [to('practice'), 'Practice questions', 'target'], [to('mocks'), 'Mock exams', 'timer']] },
    { title: 'Revise', links: [[to('revision'), 'Rapid revision', 'bolt'], [to('weak'), 'My weak topics', 'chart'], [to('cheat-sheets'), 'Cheat sheets', 'printer']] },
    { title: 'AWS knowledge base', links: [[paths.services, 'Service encyclopedia', 'book'], [paths.concepts, 'Concept library', 'cloud'],
      [paths.compare(), 'Comparison lab', 'flask'], [paths.memoryCity, 'Memory City', 'city'], [paths.playground, 'Architecture playground', 'stack']] },
    { title: 'You', links: [[paths.settings, 'Settings', 'settings']] },
  ];
}

const notFound = <Empty>This page does not exist. <Go to={paths.home}>Back to home</Go></Empty>;

function CertLayout() {
  const { certId } = useParams();
  return certId && certificationById.has(certId) ? <Outlet /> : notFound;
}
function DomainRoute() { const { domain } = useParams(); return <Catalogue key={domain} domainOnly />; }
function PracticeRoute() { const { search } = useLocation(); return <Practice key={new URLSearchParams(search).has('incorrect') ? 'incorrect' : 'all'} />; }
function LessonRoute({ kind }: { kind: 'service' | 'concept' }) {
  const { id = '' } = useParams();
  const entry = byId.get(id);
  // A concept requested under /services (or vice versa) moves to its canonical URL.
  if (entry && entry.kind !== kind) return <Navigate to={paths.entry(id)} replace />;
  return <Lesson key={id} />;
}

function Breadcrumbs() {
  const { pathname } = useLocation();
  const crumbs = metaFor(pathname).crumbs;
  if (crumbs.length < 2) return null;
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><ol>
    {crumbs.map((crumb, i) => <li key={crumb.path}>{i === crumbs.length - 1
      ? <span aria-current="page">{crumb.name}</span>
      : <Link to={crumb.path}>{crumb.name}</Link>}</li>)}
  </ol></nav>;
}

function Shell() {
  const { progress, update } = useProgress();
  const { cert, to } = useCert();
  const [sidebar, setSidebar] = useState(false);
  const location = useLocation();
  const inCert = location.pathname.startsWith(paths.certifications + '/');
  const theme = useMemo(() => createTheme({
    palette: {
      mode: progress.theme,
      primary: progress.theme === 'dark' ? { main: '#ffac50', contrastText: '#1c1005' } : { main: '#a34706', contrastText: '#fff' },
      background: { paper: progress.theme === 'dark' ? '#152137' : '#fff', default: progress.theme === 'dark' ? '#0d1627' : '#f5f7fb' },
    },
    typography: { fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif', button: { textTransform: 'none', fontWeight: 700 } },
    shape: { borderRadius: 10 },
    components: { MuiButton: { defaultProps: { disableElevation: true } } },
  }), [progress.theme]);
  useEffect(() => {
    setSidebar(false);
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [location.pathname]);
  useEffect(() => {
    if (!sidebar) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setSidebar(false); document.getElementById('menu-toggle')?.focus(); } };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [sidebar]);
  useEffect(() => { document.documentElement.dataset.theme = progress.theme; }, [progress.theme]);
  return <ThemeProvider theme={theme}><CssBaseline /><RouteMeta /><div className={`app ${progress.focus ? 'focus-mode' : ''}`} data-theme={progress.theme}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    {!progress.focus && <>
      {sidebar && <button className="nav-scrim" tabIndex={-1} aria-label="Close navigation" onClick={() => setSidebar(false)} />}
      <aside className={`sidebar ${sidebar ? 'visible' : ''}`} id="app-navigation">
        <Link className="brand" to={paths.home}><img src={`${import.meta.env.BASE_URL}academy.svg`} alt="" /><span>{site.name}<small>GROK TECH BY DOING</small></span></Link>
        <nav aria-label="Main">
          {navigationFor(cert).map((group) => <section key={group.title}><h2>{group.title}</h2>
            {group.links.map(([href, label, icon]) => <NavLink key={href} to={href} end={href === paths.home || href === to()}><Icon name={icon} size={17} />{label}</NavLink>)}</section>)}
        </nav>
        <a className="sidebar-source" href={cert.guideUrl} target="_blank" rel="noreferrer">Official {cert.code} exam guide ↗</a>
      </aside>
    </>}
    <div className="workspace">
      <header className="topbar">
        <div className="inline">{!progress.focus && <IconButton id="menu-toggle" className="menu-toggle" aria-label="Toggle navigation" aria-expanded={sidebar}
          aria-controls="app-navigation" onClick={() => setSidebar(!sidebar)}><Icon name="menu" /></IconButton>}
          {inCert ? <Link className="exam-tag" to={to()}>{cert.code}</Link> : <Link className="exam-tag" to={paths.home}>LEARN</Link>}
          <span className="top-title muted">{inCert ? cert.name : site.name}</span></div>
        <div className="actions"><Button size="small" aria-pressed={progress.focus} onClick={() => update((p) => ({ ...p, focus: !p.focus }))}>{progress.focus ? 'Exit focus' : 'Focus'}</Button>
          <IconButton aria-label={`Switch to ${progress.theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() => update((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}><Icon name={progress.theme === 'dark' ? 'sun' : 'moon'} size={19} /></IconButton></div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Breadcrumbs />
        <Suspense fallback={<p className="muted" role="status">Loading…</p>}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/certifications" element={<CertificationsIndex />} />
          <Route path="/certifications/:certId" element={<CertLayout />}>
            <Route index element={<CertDashboard />} />
            <Route path="domain/:domain" element={<DomainRoute />} />
            <Route path="practice" element={<PracticeRoute />} /><Route path="mocks" element={<Mocks />} />
            <Route path="flashcards" element={<Flashcards />} /><Route path="games" element={<Games />} />
            <Route path="revision" element={<Revision />} /><Route path="cheat-sheets" element={<CheatSheets />} />
            <Route path="weak" element={<WeakTopics />} /><Route path="planner" element={<Planner />} />
            <Route path="*" element={notFound} />
          </Route>
          <Route path="/aws/services" element={<Catalogue kind="service" />} /><Route path="/aws/services/:id" element={<LessonRoute kind="service" />} />
          <Route path="/tutorials" element={<TutorialsIndex />} /><Route path="/tutorials/:slug/:chapter?" element={<TutorialPage />} />
          <Route path="/concepts" element={<Catalogue key="concepts" kind="concept" />} /><Route path="/concepts/:id" element={<LessonRoute kind="concept" />} />
          <Route path="/compare/:id?" element={<ComparisonLab />} />
          <Route path="/memory-city" element={<MemoryCity />} /><Route path="/playground" element={<Playground />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={notFound} />
        </Routes></Suspense>
      </main>
      <footer>
        <p>{site.name} is a free, independent learning site. It is not affiliated with or endorsed by Amazon Web Services or any other vendor.</p>
        <p><Link to={paths.tutorials}>Tutorials</Link> · <Link to={paths.certifications}>Certifications</Link> · <Link to={paths.services}>AWS services</Link> · <Link to={paths.compare()}>Comparisons</Link> · <a href={site.repository} target="_blank" rel="noreferrer">Open source on GitHub ↗</a></p>
      </footer>
    </div>
  </div></ThemeProvider>;
}

/** Picks the active certification from the URL so every page, including the shell, studies the same exam. */
function ActiveCertification() {
  const match = useMatch('/certifications/:certId/*');
  const cert = certificationById.get(match?.params.certId ?? '') ?? defaultCertification;
  return <CertContext.Provider value={cert}><Shell /></CertContext.Provider>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><ProgressStore><BrowserRouter basename={import.meta.env.BASE_URL}><ActiveCertification /></BrowserRouter></ProgressStore></StrictMode>);
