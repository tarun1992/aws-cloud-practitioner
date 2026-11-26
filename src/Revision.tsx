import { useEffect, useRef, useState } from 'react';
import { Alert, Button, MenuItem, TextField } from '@mui/material';
import { Link } from 'react-router-dom';
import { CertContext, useCert } from './cert';
import { certifications, type Certification } from './certifications';
import { services } from './data/bank';
import type { Domain } from './data/schema';
import { EntryArt } from './Learn';
import { paths } from './paths';
import { daysUntil, readProgress, studyOrder, validDate, weaknesses, type Stored } from './progress';
import { useProgress } from './store';
import { Empty, Go, PageTitle } from './ui';


const views = ['timed', 'services', 'keywords', 'memory'] as const;
type View = typeof views[number];
export function Revision() {
  const [view, setView] = useState<View>('timed');
  const { cert, to, link } = useCert();
  const plans = cert.revisionPlans;
  const [duration, setDuration] = useState<number>(plans[0].minutes);
  const active = plans.find((plan) => plan.minutes === duration) ?? plans[0];
  return <div className="stack">
    <PageTitle eyebrow={`${cert.code} / Rapid revision`} title="Rapid Revision" lead="Review high-yield clues, service differences and previous mistakes." />
    <div className="actions">
      {views.map((item, i) => <Button key={item} variant={view === item ? 'contained' : 'outlined'}
        aria-pressed={view === item} onClick={() => setView(item)}>{['Timed plans', 'All services', 'Exam keywords', 'Memory tricks'][i]}</Button>)}
      <Go to={paths.compare()}>Frequently confused services</Go><Go to={to('practice?incorrect=1')}>Previously incorrect</Go><Go to={to('weak')}>Weakest topics first</Go>
    </div>
    {view === 'timed' ? <section className="panel stack">
      <div className="actions">{plans.map((plan) => <Button variant={duration === plan.minutes ? 'contained' : 'outlined'} aria-pressed={duration === plan.minutes}
        key={plan.minutes} onClick={() => setDuration(plan.minutes)}>{plan.minutes} minutes</Button>)}</div>
      <h2>{active.title}</h2><ol className="decision-tree">{active.blocks.map(([time, title, url]) => <li key={title}><strong>{time}:</strong> <Link to={link(url)}>{title}</Link></li>)}</ol>
    </section> : <section className="panel table-scroll"><table><thead><tr><th>Topic</th><th>{view === 'services' ? 'Purpose' : view === 'keywords' ? 'Exam keywords' : 'Memory trick'}</th></tr></thead><tbody>
      {(view === 'services' ? services : cert.entries).map((entry) => <tr key={entry.id}><th scope="row"><Link to={paths.entry(entry.id)}>{entry.name}</Link></th>
        <td>{view === 'services' ? entry.definition : view === 'keywords' ? entry.keywords.join(', ') : entry.mnemonic}</td></tr>)}</tbody></table></section>}
  </div>;
}

export function CheatSheets() {
  const { cert } = useCert();
  const [domain, setDomain] = useState<Domain>(cert.domains[0].id);
  const current = cert.domains.find((item) => item.id === domain)!;
  const picks = (cert.cheatSheetTopics[domain] ?? []).flatMap((id) => cert.entries.filter((entry) => entry.id === id));
  const rows = [...new Set([...picks, ...cert.entries.filter((entry) => entry.domain === domain)])].slice(0, 16);
  return <div className="stack">
    <div className="no-print"><PageTitle eyebrow={`${cert.code} / Printable`} title="A4 Cheat Sheets" lead="Choose a domain and print its concise, one-page review." action={<Button variant="contained" onClick={() => window.print()}>Print selected sheet</Button>} /></div>
    <div className="actions no-print">{cert.domains.map((d) => <Button key={d.id} variant={d.id === domain ? 'contained' : 'outlined'}
      aria-pressed={d.id === domain} onClick={() => setDomain(d.id)}>Domain {d.id}</Button>)}</div>
    <article className="panel printable"><p className="eyebrow">{cert.code} / Domain {domain} / {current.weight}%</p><h1>{current.title}</h1>
      <div className="print-grid">{rows.map((entry) => <section key={entry.id}><div className="inline"><EntryArt entry={entry} /><h2>{entry.name}</h2></div>
        <p>{entry.definition}</p><p><strong>Remember:</strong> {entry.mnemonic}</p><p><strong>Clues:</strong> {entry.keywords.join(', ')}</p>
        <p><strong>Don’t confuse:</strong> {entry.avoid}</p></section>)}</div>
    </article>
  </div>;
}

export function WeakTopics() {
  const { progress } = useProgress();
  const { cert, to, domain } = useCert();
  const weak = weaknesses(progress.attempts);
  const latest = new Map(progress.attempts.map((a) => [a.id, a]));
  return <div className="stack"><PageTitle eyebrow="Analytics / What to review" title="My Weak Topics" lead="Tasks with the most unresolved misses come first. The most recent attempt decides whether a question is still a miss."
    action={<Go to={to('practice?incorrect=1')}>Retry incorrect questions</Go>} />
    {!weak.length && <Empty>No weak tasks detected yet. Answer a few practice questions to get recommendations.</Empty>}
    {weak.map((item) => <section className="panel stack" key={item.task}><h2>Task {item.task} · {domain(item.domain)?.title}</h2>
      <p className="muted">{item.misses} missed out of {item.count} distinct items · {Array.from(item.topics).join(', ')}</p>
      <div className="actions">{cert.questions.filter((q) => q.task === item.task && latest.get(q.id)?.ok === false).slice(0, 4)
        .map((q) => <Go key={q.id} to={to(`practice?question=${q.id}`)}>{q.topic}</Go>)}</div>
    </section>)}
  </div>;
}

export function Planner() {
  const { progress } = useProgress();
  const { cert, to } = useCert();
  const left = daysUntil(progress.examDate);
  const ordered = studyOrder(progress.attempts, cert.domains);
  const dailyMinutes = progress.dailyMinutes;
  const schedule = left >= 0 ? Array.from({ length: Math.min(left + 1, 7) }, (_, i) => i) : [];
  if (left >= 7) schedule.push(left);
  return <div className="stack"><PageTitle eyebrow={`${cert.code} / Plan`} title="Study Planner"
    lead={`Target: ${progress.examDate}. ${dailyMinutes} minutes per day. Domain weighting and your latest misses shape the order.`} action={<Go to={paths.settings}>Change schedule</Go>} />
    {!schedule.length && <Empty>The saved exam date has passed. <Go to={paths.settings}>Set a new date</Go></Empty>}
    {schedule.map((day) => {
      const current = new Date();
      current.setDate(current.getDate() + day);
      const final = day === left;
      const primary = ordered[day % ordered.length];
      const secondary = ordered[(day + 1) % ordered.length];
      const mock = !final && dailyMinutes >= cert.mock.minutes + 15 && (day % 2 === 1 || left < 2);
      const morning = Math.floor(dailyMinutes * 0.4);
      return <section className="panel stack" key={day}>
        <div className="inline spread"><h2>{final ? 'Exam day' : day === 0 ? 'Today' : current.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><span className="eyebrow">{final ? 'Light review' : `${dailyMinutes} min`}</span></div>
        <div className="split narrow"><div><h3>Morning</h3><p>{final ? 'Skim the domain cheat sheets and recall the distinctions you tend to mix up.' :
          mock ? `${dailyMinutes - cert.mock.minutes} min · Flashcards, then retry incorrect answers.` : `${morning} min · Due flashcards and recall of ${primary.title}.`}</p>
          <div className="actions"><Go to={to(final ? 'cheat-sheets' : 'flashcards')}>{final ? 'Open cheat sheets' : 'Study flashcards'}</Go>
            {!final && mock && <Go to={to('practice?incorrect=1')}>Review mistakes</Go>}</div></div>
          <div><h3>Evening</h3><p>{final ? 'No new topics. Take a short cue-word pass before your sitting if useful.' : mock ? `${cert.mock.minutes} min · Sit a timed mock test, then save the results for tomorrow.` :
            `${dailyMinutes - morning} min · ${secondary.title}, an interactive exercise and incorrect-answer review.`}</p>
            <div className="actions"><Go to={to(final ? 'revision' : mock ? 'mocks' : `domain/${secondary.id}`)}>{final ? 'Rapid revision' : mock ? 'Start a mock' : 'Open domain'}</Go>
              {!final && !mock && <><Go to={paths.playground}>Run a lab</Go><Go to={to('practice?incorrect=1')}>Review mistakes</Go></>}</div></div></div>
      </section>;
    })}
    {left > 6 && <p className="muted">The next seven days and exam day are shown. The plan rolls forward automatically.</p>}
  </div>;
}

/** Exam date and daily time for one certification. Reused once per certification on the Settings page. */
function ScheduleForm({ cert }: { cert: Certification }) {
  const { progress, update } = useProgress();
  const [date, setDate] = useState(progress.examDate);
  const [daily, setDaily] = useState(String(progress.dailyMinutes));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { setDate(progress.examDate); setDaily(String(progress.dailyMinutes)); }, [progress.examDate, progress.dailyMinutes]);
  return <form className="panel stack" aria-labelledby={`schedule-${cert.id}`} onSubmit={(event) => {
    event.preventDefault();
    const minutes = Number(daily);
    if (!validDate(date) || !Number.isInteger(minutes) || minutes < 15 || minutes > 720) {
      setMessage({ ok: false, text: 'Enter a valid exam date and a whole number between 15 and 720 minutes.' }); return;
    }
    update((p) => ({
      ...p, examDate: date, dailyMinutes: minutes,
      cards: Object.fromEntries(Object.entries(p.cards).map(([id, card]) => {
        const now = Date.now();
        const days = daysUntil(date, new Date(now));
        return [id, days >= 0 ? { ...card, due: Math.min(card.due, now + Math.max(600_000, days * 43_200_000)) } : card];
      })),
    }));
    setMessage({ ok: true, text: 'Study schedule saved.' });
  }}>
    <h2 id={`schedule-${cert.id}`}>Exam schedule · {cert.code}</h2>
    {message && <Alert severity={message.ok ? 'success' : 'error'}>{message.text}</Alert>}
    <div className="filters">
      <TextField label="Exam date" type="date" value={date} required onChange={(e) => setDate(e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
      <TextField label="Minutes per day" type="number" value={daily} required onChange={(e) => setDaily(e.target.value)} slotProps={{ htmlInput: { min: 15, max: 720 } }} />
      <Button type="submit" variant="contained">Save schedule</Button></div>
  </form>;
}

export function Settings() {
  const { progress, update, stored, replaceAll } = useProgress();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [backup, setBackup] = useState<Stored | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(stored, null, 2)], { type: 'application/json' }));
    const anchor = Object.assign(document.createElement('a'), { href: url, download: 'cloud-visual-academy-progress.json' });
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function load(file: File) {
    setBackup(null);
    try {
      const data = readProgress(JSON.parse(await file.text()));
      if (!data) throw new Error('Unsupported or invalid academy progress file.');
      setBackup(data); setMessage({ ok: true, text: 'Backup validated. Choose Replace progress to apply it.' });
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : 'Backup could not be read.' });
    }
  }
  return <div className="stack">
    <PageTitle eyebrow="Academy / Personalize" title="Settings" lead="The app stores progress in this browser. You do not need an account, sign-in or API key." />
    {message && <Alert severity={message.ok ? 'success' : 'error'}>{message.text}</Alert>}
    {certifications.map((cert) => <CertContext.Provider key={cert.id} value={cert}><ScheduleForm cert={cert} /></CertContext.Provider>)}
    <section className="panel stack"><h2>Appearance</h2><div className="filters">
      <TextField size="small" select label="Theme" value={progress.theme} onChange={(e) => update((p) => ({ ...p, theme: e.target.value === 'light' ? 'light' : 'dark' }))}>
        <MenuItem value="dark">Dark</MenuItem><MenuItem value="light">Light</MenuItem>
      </TextField>
      <Button aria-pressed={progress.focus} onClick={() => update((p) => ({ ...p, focus: !p.focus }))}>{progress.focus ? 'Exit focus mode' : 'Enter focus mode'}</Button>
    </div></section>
    <section className="panel stack"><h2>Back up your progress</h2><div className="actions">
      <Button variant="outlined" onClick={download}>Export progress</Button>
      <Button onClick={() => fileInput.current?.click()}>Choose a progress file</Button>
      <input ref={fileInput} hidden type="file" accept=".json,application/json" aria-label="Progress backup file" onChange={(e) => {
        const file = e.currentTarget.files?.[0]; if (file) void load(file); e.currentTarget.value = '';
      }} />
      {backup && <Button color="warning" variant="contained" onClick={() => {
        replaceAll(backup); setBackup(null); setMessage({ ok: true, text: 'Progress replaced from your backup.' });
      }}>Replace progress</Button>}
    </div><p className="muted">Private browsing, clearing storage, or using a different browser may make previous progress unavailable.</p></section>
  </div>;
}
