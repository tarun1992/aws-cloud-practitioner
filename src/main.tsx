import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { Button, CssBaseline, IconButton, LinearProgress, ThemeProvider, createTheme } from '@mui/material';
import { catalogue, questions, services } from './data/bank';
import { domains, guide } from './data/schema';
import { Catalogue, ComparisonLab, Lesson } from './Learn';
import { CityPreview, MemoryCity } from './MemoryCity';
import { Playground } from './Playground';
import { Mocks, Practice } from './Questions';
import { Flashcards, Games } from './Recall';
import { CheatSheets, Planner, Revision, Settings, WeakTopics } from './Revision';
import { daysUntil, isMastered, stats, studyOrder, weaknesses } from './progress';
import { ProgressStore, useProgress } from './store';
import { RouteMeta } from './seo';
import { Empty, Go, Icon } from './ui';
import './styles.css';

const navigation = [
  { title: 'Overview', links: [['/', 'Dashboard', 'home'], ['/planner', 'Study Planner', 'calendar']] },
  { title: 'Learn', links: [
    ...domains.map((d) => [`/domain/${d.id}`, `D${d.id} · ${d.title}`, d.glyph]),
    ['/services', 'Service Encyclopedia', 'book'], ['/city', 'Memory City', 'city'],
    ['/playground', 'Architecture Playground', 'stack'], ['/comparisons', 'Comparison Lab', 'flask'],
  ] },
  { title: 'Practice', links: [['/flashcards', 'Flashcards', 'cards'], ['/games', 'Learning Games', 'games'],
    ['/practice', 'Practice Questions', 'target'], ['/mocks', 'Mock Examinations', 'timer']] },
  { title: 'Revise', links: [['/revision', 'Rapid Revision', 'bolt'], ['/weak', 'My Weak Topics', 'chart'],
    ['/cheat-sheets', 'Cheat Sheets', 'printer'], ['/settings', 'Settings', 'settings']] },
];

function Dashboard() {
  const { progress } = useProgress();
  const days = daysUntil(progress.examDate);
  const scores = stats(progress.attempts);
  const cards = catalogue.filter((entry) => isMastered(progress.cards[entry.id]));
  const now = Date.now();
  const due = catalogue.filter((entry) => progress.cards[entry.id] && progress.cards[entry.id].due <= now).length;
  const studied = catalogue.filter((entry) => progress.studied.includes(entry.id)).length;
  const priorities = studyOrder(progress.attempts);
  const weak = weaknesses(progress.attempts);
  const recommend = catalogue.find((entry) => entry.task === weak[0]?.task && !progress.studied.includes(entry.id))
    ?? catalogue.find((entry) => entry.domain === priorities[0].id && !progress.studied.includes(entry.id))
    ?? catalogue.find((entry) => !progress.studied.includes(entry.id));
  const examDate = new Date(`${progress.examDate}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return <div className="stack dashboard">
    <header className="dash-intro inline spread"><div><p className="eyebrow">YOUR CLF-C02 STUDY SPACE</p><h1>AWS Visual Learning Academy</h1>
      <p className="muted">Learn to tell similar AWS services apart before exam day.</p></div>
      <Link to="/planner" className="countdown panel"><Icon name="calendar" /><div><strong>{days > 0 ? `${days} day${days === 1 ? '' : 's'} to go` : days === 0 ? 'Exam day' : 'Exam date passed'}</strong><small>{examDate}</small></div></Link>
    </header>
    <section className="hero">
      <div className="hero-copy"><span className="hero-kicker"><Icon name="city" size={16} /> THE MEMORY CITY</span>
        <h2>Walk through the<br />AWS landscape.</h2><p>Visit a storage warehouse, a security checkpoint, and a migration airport. Hide the labels to see what you remember.</p>
        <div className="actions"><Go to="/city" primary>Explore Memory City</Go><Go to="/playground">Try a simulation</Go></div>
      </div>
      <div className="hero-art" aria-hidden="true"><CityPreview /></div>
    </section>
    <div className="summary-grid">
      {[
        ['book', 'Learning content', `${catalogue.length}`, `${services.length} listed service cards`],
        ['target', 'Practice accuracy', scores.accuracy === null ? '—' : `${scores.accuracy}%`, `${progress.attempts.filter((a) => a.source === 'practice').length} practice attempts`],
        ['cards', 'Flashcards mastered', `${cards.length}`, `${due} scheduled reviews due`],
        ['bolt', 'Learning XP', `${scores.xp}`, `${scores.streak} correct streak`],
      ].map(([icon, label, value, note]) => <section key={label} className="panel metric">
        <span className="entry-art"><Icon name={icon} size={19} /></span><div><h2>{label}</h2><strong>{value}</strong><p className="muted">{note}</p></div>
      </section>)}
    </div>
    <section className="stack"><div className="inline spread"><div><p className="eyebrow">SYLLABUS PROGRESS</p><h2>Four exam domains</h2></div>
      <span className="muted">Studied {studied} / {catalogue.length} lessons</span></div>
      <div className="summary-grid">{domains.map((d) => {
        const total = catalogue.filter((entry) => entry.domain === d.id);
        const opened = total.filter((entry) => progress.studied.includes(entry.id)).length;
        const mastered = cards.filter((entry) => entry.domain === d.id).length;
        const accuracy = stats(progress.attempts.filter((a) => a.domain === d.id)).accuracy;
        return <Link to={`/domain/${d.id}`} className="panel domain-card stack" key={d.id} data-domain={d.id}>
          <div className="inline spread"><span className="entry-art" data-domain={d.id}><Icon name={d.glyph} /></span><strong>{d.weight}% exam</strong></div>
          <div><small>DOMAIN {d.id}</small><h3>{d.title}</h3></div>
          <div><LinearProgress variant="determinate" value={total.length ? 100 * opened / total.length : 0} aria-label={`${d.title} lessons studied`} />
            <p className="muted">{opened}/{total.length} studied · {mastered} mastered</p><p className="muted">Accuracy: {accuracy === null ? 'not measured' : `${accuracy}%`}</p></div>
        </Link>;
      })}</div>
    </section>
    <div className="split">
      <section className="panel stack"><p className="eyebrow">NEXT UP</p><h2>{recommend?.name ?? 'Review your weak topics'}</h2>
        <p>{recommend?.definition ?? 'Use practice results and scheduled flashcards to choose your next step.'}</p>
        <p className="muted">About {Math.ceil(due * 0.75) + Math.max(0, Math.min(20, catalogue.length - studied) * 2)} min for due cards and up to 20 unread lessons.</p>
        <div className="actions"><Go to={recommend ? `/learn/${recommend.id}` : '/weak'} primary>{recommend ? 'Open recommended lesson' : 'Review weak topics'}</Go>
          <Go to="/planner">Study plan</Go></div></section>
      <section className="panel stack"><p className="eyebrow">YOUR EXAM READINESS</p><h2>Practice and review</h2>
        <p>{weak.length ? `First revisit task ${weak[0].task}: ${Array.from(weak[0].topics).slice(0, 3).join(', ')}.` : 'Answer practice questions to see which tasks need more review.'}</p>
        <p className="muted">{progress.mocks.length ? `Latest: mock ${progress.mocks.at(-1)!.form + 1} · ${progress.mocks.at(-1)!.score}/50 scored correct.` : 'No mock exams completed yet.'}</p>
        <p className="success-text">{scores.best >= 5 ? 'Achievement: five correct in a row' : scores.correct ? 'Achievement: first correct answer' : 'Earn your first achievement by answering correctly.'}</p>
        <div className="actions"><Go to="/practice">Browse {questions.length} questions</Go><Go to="/mocks">Mock history</Go></div>
      </section>
    </div>
  </div>;
}

function DomainRoute() { const { domain } = useParams(); return <Catalogue key={domain} domainOnly />; }
function PracticeRoute() { const { search } = useLocation(); return <Practice key={new URLSearchParams(search).has('incorrect') ? 'incorrect' : 'all'} />; }
function LessonRoute() { const { id } = useParams(); return <Lesson key={id} />; }

function Shell() {
  const { progress, update } = useProgress();
  const [sidebar, setSidebar] = useState(false);
  const location = useLocation();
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
  return <ThemeProvider theme={theme}><CssBaseline /><RouteMeta /><div className={`app ${progress.focus ? 'focus-mode' : ''}`} data-theme={progress.theme}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    {!progress.focus && <>
      {sidebar && <button className="nav-scrim" tabIndex={-1} aria-label="Close navigation" onClick={() => setSidebar(false)} />}
      <aside className={`sidebar ${sidebar ? 'visible' : ''}`} id="app-navigation">
        <Link className="brand" to="/"><img src={`${import.meta.env.BASE_URL}academy.svg`} alt="" /><span>Cloud Practitioner<small>VISUAL LEARNING ACADEMY</small></span></Link>
        <nav aria-label="Academy">
          {navigation.map((group) => <section key={group.title}><h2>{group.title}</h2>
            {group.links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} size={17} />{label}</NavLink>)}</section>)}
        </nav>
        <a className="sidebar-source" href={guide} target="_blank" rel="noreferrer">Official AWS exam guide ↗</a>
      </aside>
    </>}
    <div className="workspace">
      <header className="topbar">
        <div className="inline">{!progress.focus && <IconButton id="menu-toggle" className="menu-toggle" aria-label="Toggle navigation" aria-expanded={sidebar}
          aria-controls="app-navigation" onClick={() => setSidebar(!sidebar)}><Icon name="menu" /></IconButton>}
          <Link className="exam-tag" to="/">CLF-C02</Link><span className="top-title muted">Visual Learning Academy</span></div>
        <div className="actions"><Button size="small" onClick={() => update((p) => ({ ...p, focus: !p.focus }))}>{progress.focus ? 'Exit focus' : 'Focus'}</Button>
          <IconButton aria-label={`Switch to ${progress.theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() => update((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}><Icon name={progress.theme === 'dark' ? 'sun' : 'moon'} size={19} /></IconButton></div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Dashboard />} /><Route path="/domain/:domain" element={<DomainRoute />} />
          <Route path="/services" element={<Catalogue />} /><Route path="/learn/:id" element={<LessonRoute />} />
          <Route path="/city" element={<MemoryCity />} /><Route path="/playground" element={<Playground />} />
          <Route path="/comparisons/:id?" element={<ComparisonLab />} /><Route path="/flashcards" element={<Flashcards />} />
          <Route path="/games" element={<Games />} /><Route path="/practice" element={<PracticeRoute />} /><Route path="/mocks" element={<Mocks />} />
          <Route path="/revision" element={<Revision />} /><Route path="/cheat-sheets" element={<CheatSheets />} />
          <Route path="/weak" element={<WeakTopics />} /><Route path="/planner" element={<Planner />} /><Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Empty>This page does not exist. <Go to="/">Back to dashboard</Go></Empty>} />
        </Routes>
      </main>
      <footer>Independent study aid · Runs locally · No AWS resources are provisioned</footer>
    </div>
  </div></ThemeProvider>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><ProgressStore><BrowserRouter basename={import.meta.env.BASE_URL}><Shell /></BrowserRouter></ProgressStore></StrictMode>);
