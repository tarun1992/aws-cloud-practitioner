import { Link } from 'react-router-dom';
import { LinearProgress } from '@mui/material';
import { useCert } from './cert';
import { certificationById, certifications, plannedCertifications } from './certifications';
import { comparisons, concepts, services } from './data/bank';
import { CityPreview } from './MemoryCity';
import { paths } from './paths';
import { daysUntil, isMastered, stats, studyOrder, weaknesses } from './progress';
import { site } from './site';
import { tutorials } from './tutorials';
import { useProgress } from './store';
import { Go, Icon, PageTitle } from './ui';

/** Site landing page: what the academy is, which certifications it covers, and the shared knowledge base. */
export function Home() {
  const featured = comparisons.slice(0, 6);
  return <div className="stack dashboard">
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy"><span className="hero-kicker"><Icon name="city" size={16} /> FREE · NO SIGN-UP · INTERACTIVE</span>
        <h1 id="home-title" className="hero-title">Grok tech<br />by doing.</h1>
        <p>{site.tagline} Pictures, stories and hands-on simulations instead of walls of text. Learn for free, right in your browser.</p>
        <div className="actions"><Go to={paths.tutorial(tutorials[0].slug)} primary>Play {tutorials[0].title}</Go><Go to={paths.certifications}>Browse certifications</Go></div>
      </div>
      <div className="hero-art" aria-hidden="true"><CityPreview /></div>
    </section>

    <section className="stack" aria-labelledby="certs-title">
      <div><p className="eyebrow">CERTIFICATION STUDY GUIDES</p><h2 id="certs-title">Choose your certification</h2></div>
      <CertificationCards />
    </section>

    <section className="stack" aria-labelledby="tutorials-title">
      <div><p className="eyebrow">INTERACTIVE TUTORIALS</p><h2 id="tutorials-title">Learn by doing, not by scrolling</h2>
        <p className="muted">Story-driven chapters where you sort, slide, order and switch your way to understanding, and earn badges along the way.</p></div>
      <div className="card-grid">{tutorials.map((t) => <Link key={t.slug} to={paths.tutorial(t.slug)} className="panel entry-card">
        <span className="tutorial-emoji" aria-hidden="true">{t.chapters.map((c) => c.emoji).join(' ')}</span>
        <h3>{t.title}</h3><p className="muted">{t.description}</p><small>{t.chapters.length} chapters · {certificationById.get(t.certId)?.code}</small>
      </Link>)}</div>
    </section>

    <section className="stack" aria-labelledby="kb-title">
      <div><p className="eyebrow">AWS KNOWLEDGE BASE</p><h2 id="kb-title">Learn AWS, one picture at a time</h2>
        <p className="muted">Shared by every certification: learn a service once and it counts everywhere.</p></div>
      <div className="summary-grid">
        {([
          [paths.services, 'book', 'AWS Service Encyclopedia', `${services.length} services with analogies, mnemonics and exam clue words`],
          [paths.concepts, 'cloud', 'Cloud Concept Library', `${concepts.length} core ideas, from shared responsibility to pricing models`],
          [paths.compare(), 'flask', 'Comparison Lab', `${comparisons.length} side-by-side labs for services people confuse`],
          [paths.memoryCity, 'city', 'Memory City', 'AWS as a city map: hide the labels and test your recall'],
          [paths.playground, 'stack', 'Architecture Playground', 'Interactive simulations of real AWS architectures'],
        ] as const).map(([to, icon, title, note]) => <Link key={to} to={to} className="panel metric">
          <span className="entry-art"><Icon name={icon} size={19} /></span><div><h3>{title}</h3><p className="muted">{note}</p></div>
        </Link>)}
      </div>
    </section>

    <section className="panel stack" aria-labelledby="popular-title">
      <h2 id="popular-title">Popular comparisons</h2>
      <ul className="link-list">{featured.map((lab) => <li key={lab.id}><Link to={paths.compare(lab.id)}>{lab.title}</Link></li>)}</ul>
      <div><Go to={paths.compare()}>All comparisons</Go></div>
    </section>

    <section className="panel stack" aria-labelledby="roadmap-title">
      <h2 id="roadmap-title">Coming to Grokpath</h2>
      <p className="muted">Grokpath is growing beyond certifications. Next up, in the same visual, hands-on style:</p>
      <ul className="link-list">
        <li>Agentic AI deep dives: build and evaluate agents, MCP and multi-agent patterns</li>
        <li>Software engineering: system design, testing and architecture, visually explained</li>
        <li>Research digests: important AI papers turned into interactive explainers</li>
        <li>More AWS certifications: Solutions Architect and Developer Associate</li>
      </ul>
    </section>

    <section className="split" aria-label="How it works">
      {[
        ['Picture it', 'Every service gets an everyday analogy, a mnemonic and an official AWS icon, so it sticks.'],
        ['Tell look-alikes apart', 'Exams test which service fits a scenario. Comparison labs and decision trees train exactly that.'],
        ['Prove it', 'Spaced-repetition flashcards, scenario questions and timed mock exams show when you are ready.'],
      ].map(([title, text]) => <article key={title} className="panel"><h3>{title}</h3><p className="muted">{text}</p></article>)}
    </section>
  </div>;
}

function CertificationCards() {
  return <div className="card-grid">
    {certifications.map((cert) => <Link key={cert.id} to={paths.cert(cert.id)} className="panel entry-card cert-card">
      <div className="inline spread"><span className="exam-tag">{cert.code}</span><small>{cert.level}</small></div>
      <h3>{cert.name}</h3><p className="muted">{cert.summary}</p>
      <small>{cert.domains.length} domains · {cert.entries.length} lessons · {cert.questions.length} questions · {cert.mock.forms} mock exams</small>
    </Link>)}
    {plannedCertifications.map((cert) => <article key={cert.code} className="panel entry-card cert-card planned" aria-label={`${cert.name}, coming soon`}>
      <div className="inline spread"><span className="exam-tag">{cert.code}</span><small>{cert.level}</small></div>
      <h3>{cert.name}</h3><p className="muted">Coming soon.</p>
    </article>)}
  </div>;
}

export function CertificationsIndex() {
  return <div className="stack">
    <PageTitle eyebrow="Study guides" title="Free AWS certification study guides"
      lead="Each guide follows the official exam outline with visual lessons, practice questions and mock exams. More certifications are on the way." />
    <CertificationCards />
  </div>;
}

/** Hub page for one certification: exam facts, readiness, domain progress and the next recommended step. */
export function CertDashboard() {
  const { cert, to } = useCert();
  const { progress } = useProgress();
  const catalogue = cert.entries;
  const days = daysUntil(progress.examDate);
  const scores = stats(progress.attempts);
  const cards = catalogue.filter((entry) => isMastered(progress.cards[entry.id]));
  const now = Date.now();
  const due = catalogue.filter((entry) => progress.cards[entry.id] && progress.cards[entry.id].due <= now).length;
  const studied = catalogue.filter((entry) => progress.studied.includes(entry.id)).length;
  const priorities = studyOrder(progress.attempts, cert.domains);
  const weak = weaknesses(progress.attempts);
  const recommend = catalogue.find((entry) => entry.task === weak[0]?.task && !progress.studied.includes(entry.id))
    ?? catalogue.find((entry) => entry.domain === priorities[0].id && !progress.studied.includes(entry.id))
    ?? catalogue.find((entry) => !progress.studied.includes(entry.id));
  const examDate = new Date(`${progress.examDate}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const lastMock = progress.mocks.at(-1);
  return <div className="stack dashboard">
    <header className="dash-intro inline spread"><div><p className="eyebrow">{cert.code} · {cert.level.toUpperCase()} · FREE STUDY GUIDE</p><h1>{cert.name}</h1>
      <p className="muted">{cert.summary}</p></div>
      <Link to={to('planner')} className="countdown panel"><Icon name="calendar" /><div><strong>{days > 0 ? `${days} day${days === 1 ? '' : 's'} to go` : days === 0 ? 'Exam day' : 'Exam date passed'}</strong><small>{examDate}</small></div></Link>
    </header>
    {(cert.tutorials ?? []).flatMap((slug) => tutorials.filter((t) => t.slug === slug)).map((t) => <Link key={t.slug} to={paths.tutorial(t.slug)} className="panel featured-tutorial">
      <span className="tutorial-emoji" aria-hidden="true">{t.chapters.map((c) => c.emoji).join(' ')}</span>
      <div><p className="eyebrow">NEW · INTERACTIVE TUTORIAL</p><h2>{t.title}</h2><p className="muted">{t.description}</p></div>
    </Link>)}
    <section className="panel stack" aria-labelledby="exam-facts">
      <h2 id="exam-facts">About the {cert.code} exam</h2>
      <dl className="facts">
        <div><dt>Questions</dt><dd>{cert.exam.questions}</dd></div>
        <div><dt>Time</dt><dd>{cert.exam.minutes} minutes</dd></div>
        <div><dt>Passing score</dt><dd>{cert.exam.passingScore}</dd></div>
        <div><dt>Cost</dt><dd>{cert.exam.cost}</dd></div>
        <div><dt>Format</dt><dd>{cert.exam.format}</dd></div>
      </dl>
      <p className="muted">Based on the <a href={cert.guideUrl} target="_blank" rel="noreferrer">official exam guide ↗</a> (version {cert.guideVersion}). Always check it before you book.</p>
    </section>
    <div className="summary-grid">
      {[
        ['book', 'Learning content', `${catalogue.length}`, `${catalogue.filter((e) => e.kind === 'service').length} services · ${catalogue.filter((e) => e.kind === 'concept').length} concepts`],
        ['target', 'Practice accuracy', scores.accuracy === null ? '—' : `${scores.accuracy}%`, `${progress.attempts.filter((a) => a.source === 'practice').length} practice attempts`],
        ['cards', 'Flashcards mastered', `${cards.length}`, `${due} scheduled reviews due`],
        ['bolt', 'Learning XP', `${scores.xp}`, `${scores.streak} correct streak`],
      ].map(([icon, label, value, note]) => <section key={label} className="panel metric">
        <span className="entry-art"><Icon name={icon} size={19} /></span><div><h2>{label}</h2><strong>{value}</strong><p className="muted">{note}</p></div>
      </section>)}
    </div>
    <section className="stack" aria-labelledby="domains-title"><div className="inline spread"><div><p className="eyebrow">SYLLABUS PROGRESS</p><h2 id="domains-title">{cert.domains.length} exam domains</h2></div>
      <span className="muted">Studied {studied} / {catalogue.length} lessons</span></div>
      <div className="summary-grid">{cert.domains.map((d) => {
        const total = catalogue.filter((entry) => entry.domain === d.id);
        const opened = total.filter((entry) => progress.studied.includes(entry.id)).length;
        const mastered = cards.filter((entry) => entry.domain === d.id).length;
        const accuracy = stats(progress.attempts.filter((a) => a.domain === d.id)).accuracy;
        return <Link to={to(`domain/${d.id}`)} className="panel domain-card stack" key={d.id} data-domain={d.id}>
          <div className="inline spread"><span className="entry-art" data-domain={d.id}><Icon name={d.glyph} /></span><strong>{d.weight}% of exam</strong></div>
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
        <div className="actions"><Go to={recommend ? paths.entry(recommend.id) : to('weak')} primary>{recommend ? 'Open recommended lesson' : 'Review weak topics'}</Go>
          <Go to={to('planner')}>Study plan</Go></div></section>
      <section className="panel stack"><p className="eyebrow">YOUR EXAM READINESS</p><h2>Practice and review</h2>
        <p>{weak.length ? `First revisit task ${weak[0].task}: ${Array.from(weak[0].topics).slice(0, 3).join(', ')}.` : 'Answer practice questions to see which tasks need more review.'}</p>
        <p className="muted">{lastMock ? `Latest: mock ${lastMock.form + 1} · ${lastMock.score}/${cert.mock.scored} scored correct.` : 'No mock exams completed yet.'}</p>
        <p className="success-text">{scores.best >= 5 ? 'Achievement: five correct in a row' : scores.correct ? 'Achievement: first correct answer' : 'Earn your first achievement by answering correctly.'}</p>
        <div className="actions"><Go to={to('practice')}>Browse {cert.questions.length} questions</Go><Go to={to('mocks')}>Mock exams</Go></div>
      </section>
    </div>
  </div>;
}
