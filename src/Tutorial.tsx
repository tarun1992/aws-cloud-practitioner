import { useMemo, useState, type ReactNode } from 'react';
import { Button, Slider } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import { byId } from './data/bank';
import { paths } from './paths';
import { useProgress } from './store';
import { tutorialBySlug, tutorials } from './tutorials';
import type { Chapter, Step, Tone } from './tutorials/types';
import { Empty, Go, PageTitle } from './ui';

/* ---------- Shared bits ---------- */

function Feedback({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <div className={`tutorial-feedback ${tone}`} role="status">{children}</div>;
}

/** Deterministic shuffle so prerendered HTML and the first client render match. */
function scramble<T>(items: readonly T[], salt: string): T[] {
  let seed = Array.from(salt).reduce((s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0, 7);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join() === items.join() && out.length > 1 ? [...out.slice(1), out[0]] : out;
}

/* ---------- Step renderers ---------- */

function QuizStep({ step, id }: { step: Extract<Step, { kind: 'quiz' }>; id: string }) {
  const multi = step.options.filter((o) => o.correct).length > 1;
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const correct = step.options.flatMap((o, i) => (o.correct ? [i] : []));
  const ok = checked && picked.length === correct.length && correct.every((i) => picked.includes(i));
  return <fieldset className="tutorial-quiz">
    <legend>{step.prompt}</legend>
    {step.options.map((option, i) => <label key={option.label} className={`answer ${picked.includes(i) ? 'selected' : ''}`}>
      <input type={multi ? 'checkbox' : 'radio'} name={id} checked={picked.includes(i)} disabled={checked}
        onChange={() => setPicked(multi ? (picked.includes(i) ? picked.filter((p) => p !== i) : [...picked, i]) : [i])} />
      <span>{option.label}</span>
    </label>)}
    <div className="actions">
      {!checked ? <Button variant="contained" disabled={!picked.length} onClick={() => setChecked(true)}>Check answer</Button>
        : <Button onClick={() => { setChecked(false); setPicked([]); }}>Try again</Button>}
    </div>
    {checked && <Feedback tone={ok ? 'good' : 'bad'}>
      <strong>{ok ? 'Nice, that\'s right!' : 'Not quite. Here\'s why:'}</strong>
      <ul>{step.options.map((o, i) => (picked.includes(i) || o.correct) && <li key={o.label}><strong>{o.correct ? '✓' : '✗'} {o.label}:</strong> {o.why}</li>)}</ul>
    </Feedback>}
  </fieldset>;
}

function OrderStep({ step, id }: { step: Extract<Step, { kind: 'order' }>; id: string }) {
  const [items, setItems] = useState(() => scramble(step.items, id));
  const [checked, setChecked] = useState(false);
  const move = (from: number, to: number) => { const next = [...items]; [next[from], next[to]] = [next[to], next[from]]; setItems(next); setChecked(false); };
  const right = items.filter((item, i) => item === step.items[i]).length;
  return <div className="stack">
    <p>{step.prompt}</p>
    <ol className="order-list" aria-label={step.title}>
      {items.map((item, i) => <li key={item} className={checked ? (item === step.items[i] ? 'good' : 'bad') : ''}>
        <span>{item}</span>
        <span className="order-buttons">
          <Button size="small" disabled={i === 0} aria-label={`Move "${item}" up`} onClick={() => move(i, i - 1)}>↑</Button>
          <Button size="small" disabled={i === items.length - 1} aria-label={`Move "${item}" down`} onClick={() => move(i, i + 1)}>↓</Button>
        </span>
      </li>)}
    </ol>
    <div className="actions"><Button variant="contained" onClick={() => setChecked(true)}>Check order</Button></div>
    {checked && <Feedback tone={right === items.length ? 'good' : 'warn'}>
      <strong>{right === items.length ? 'Perfect order!' : `${right} of ${items.length} in the right place.`}</strong> {right === items.length && step.explain}
    </Feedback>}
  </div>;
}

function SortStep({ step, id }: { step: Extract<Step, { kind: 'sort' }>; id: string }) {
  const order = useMemo(() => scramble(step.items, id), [step.items, id]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const score = order.filter((item) => choice[item.label] === item.bucket).length;
  return <div className="stack">
    <p>{step.prompt}</p>
    <div className="sort-grid">
      {order.map((item, i) => <fieldset key={item.label} className={`sort-item ${checked ? (choice[item.label] === item.bucket ? 'good' : 'bad') : ''}`}>
        <legend>{item.label}</legend>
        <div className="sort-buckets">{step.buckets.map((bucket) => <label key={bucket} className={choice[item.label] === bucket ? 'selected' : ''}>
          <input type="radio" name={`${id}-${i}`} checked={choice[item.label] === bucket} onChange={() => { setChoice({ ...choice, [item.label]: bucket }); setChecked(false); }} />
          {bucket}
        </label>)}</div>
        {checked && <p className="muted">{choice[item.label] === item.bucket ? '✓ ' : `✗ Answer: ${item.bucket}. `}{item.why}</p>}
      </fieldset>)}
    </div>
    <div className="actions"><Button variant="contained" disabled={Object.keys(choice).length < order.length} onClick={() => setChecked(true)}>Check answers</Button></div>
    {checked && <Feedback tone={score === order.length ? 'good' : 'warn'}><strong>{score} of {order.length} correct.</strong> {score === order.length ? 'Great sorting!' : 'Read the notes under each item, then adjust and check again.'}</Feedback>}
  </div>;
}

function SliderStep({ step, id }: { step: Extract<Step, { kind: 'slider' }>; id: string }) {
  const [value, setValue] = useState(step.initial);
  const stop = step.stops.find((s) => value <= s.max) ?? step.stops[step.stops.length - 1];
  return <div className="stack">
    <p>{step.prompt}</p>
    <div className="tutorial-slider">
      <span id={`${id}-label`}>{step.label}: <strong>{value}</strong></span>
      <Slider value={value} min={step.min} max={step.max} step={step.step} marks onChange={(_, v) => setValue(v as number)}
        aria-labelledby={`${id}-label`} getAriaValueText={(v) => `${v}: ${step.stops.find((s) => v <= s.max)?.title ?? ''}`} />
    </div>
    <Feedback tone={stop.tone}><strong>{stop.title}</strong> {stop.text}</Feedback>
  </div>;
}

function TogglesStep({ step }: { step: Extract<Step, { kind: 'toggles' }> }) {
  const [on, setOn] = useState<string[]>([]);
  return <div className="stack">
    <p>{step.prompt}</p>
    <div className="toggle-grid">{step.toggles.map((t) => <Button key={t.id} variant={on.includes(t.id) ? 'contained' : 'outlined'} aria-pressed={on.includes(t.id)}
      onClick={() => setOn(on.includes(t.id) ? on.filter((x) => x !== t.id) : [...on, t.id])} title={t.description}>
      {on.includes(t.id) ? '🛡️ ' : ''}{t.label}
    </Button>)}</div>
    <ul className="muted toggle-help">{step.toggles.map((t) => <li key={t.id}><strong>{t.label}:</strong> {t.description}</li>)}</ul>
    <blockquote className="bot-reply" aria-live="polite">
      <span className="eyebrow">Café bot says</span>
      <p>{step.segments.map((s, i) => s.blockedBy && on.includes(s.blockedBy)
        ? <mark key={i} className="blocked">{s.replacement}</mark>
        : <span key={i} className={s.blockedBy ? 'risky' : ''}>{s.text}</span>)}</p>
    </blockquote>
    <Feedback tone={on.length === step.toggles.length ? 'good' : 'warn'}>
      {on.length === step.toggles.length ? 'All policies on: the reply is now safe to show customers.' : `${step.toggles.length - on.length} risky part(s) still visible. Underlined text is risky.`}
    </Feedback>
  </div>;
}

/* ---------- Widgets ---------- */

const fraudData: [score: number, fraud: boolean][] = [
  [0.97, true], [0.93, true], [0.88, true], [0.84, false], [0.79, true], [0.72, true], [0.66, false], [0.61, true], [0.55, false], [0.48, true],
  [0.42, false], [0.38, false], [0.33, false], [0.29, true], [0.24, false], [0.19, false], [0.14, false], [0.09, false], [0.06, false], [0.03, false],
];
function ConfusionMatrix() {
  const [threshold, setThreshold] = useState(0.5);
  const flagged = (s: number) => s >= threshold;
  const tp = fraudData.filter(([s, f]) => f && flagged(s)).length;
  const fp = fraudData.filter(([s, f]) => !f && flagged(s)).length;
  const fn = fraudData.filter(([s, f]) => f && !flagged(s)).length;
  const tn = fraudData.length - tp - fp - fn;
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return <div className="stack">
    <div className="tutorial-slider"><span id="threshold-label">Flag as fraud when score ≥ <strong>{threshold.toFixed(2)}</strong></span>
      <Slider value={threshold} min={0.05} max={0.95} step={0.05} onChange={(_, v) => setThreshold(v as number)} aria-labelledby="threshold-label" /></div>
    <div className="split narrow">
      <table className="matrix"><caption>Confusion matrix for 20 transactions (8 are fraud)</caption>
        <thead><tr><td /><th scope="col">Actually fraud</th><th scope="col">Actually genuine</th></tr></thead>
        <tbody>
          <tr><th scope="row">Flagged</th><td className="good">{tp} true positives</td><td className="bad">{fp} false positives</td></tr>
          <tr><th scope="row">Not flagged</th><td className="bad">{fn} false negatives</td><td className="good">{tn} true negatives</td></tr>
        </tbody></table>
      <dl className="facts">
        <div><dt>Accuracy</dt><dd>{pct((tp + tn) / fraudData.length)}</dd></div>
        <div><dt>Precision</dt><dd>{pct(precision)}</dd></div>
        <div><dt>Recall</dt><dd>{pct(recall)}</dd></div>
        <div><dt>F1 score</dt><dd>{f1.toFixed(2)}</dd></div>
      </dl>
    </div>
    <Feedback tone="good">Precision = of the transactions flagged, how many were really fraud (fewer annoyed customers). Recall = of all fraud, how much was caught. Raising the threshold usually raises precision and lowers recall. F1 balances both. Accuracy can look good even when fraud is missed, because most transactions are genuine.</Feedback>
  </div>;
}

function TokenCost() {
  const [prompt, setPrompt] = useState('You are Café Cumulus\'s friendly assistant. Using the menu below, answer the customer in two sentences.\nMENU: oat latte $4.50, croissant $3.20, cold brew $4.00...\nCUSTOMER: Do you have anything dairy-free?');
  const [reply, setReply] = useState(120);
  const [requests, setRequests] = useState(2000);
  const input = Math.ceil(prompt.length / 4);
  const inPrice = 0.0008, outPrice = 0.0032; // illustrative USD per 1,000 tokens
  const perRequest = (input / 1000) * inPrice + (reply / 1000) * outPrice;
  const month = perRequest * requests * 30;
  return <div className="stack">
    <label className="stack token-label">Prompt sent with every request
      <textarea className="token-input" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)} /></label>
    <div className="split narrow">
      <div className="tutorial-slider"><span id="reply-label">Answer length: <strong>{reply} tokens</strong></span>
        <Slider value={reply} min={20} max={1000} step={20} onChange={(_, v) => setReply(v as number)} aria-labelledby="reply-label" /></div>
      <div className="tutorial-slider"><span id="req-label">Requests per day: <strong>{requests.toLocaleString()}</strong></span>
        <Slider value={requests} min={100} max={50000} step={100} onChange={(_, v) => setRequests(v as number)} aria-labelledby="req-label" /></div>
    </div>
    <dl className="facts">
      <div><dt>Input tokens (≈ chars ÷ 4)</dt><dd>{input}</dd></div>
      <div><dt>Output tokens</dt><dd>{reply}</dd></div>
      <div><dt>Cost per request</dt><dd>${perRequest.toFixed(5)}</dd></div>
      <div><dt>Per month (30 days)</dt><dd>${month.toFixed(2)}</dd></div>
    </dl>
    <Feedback tone="warn">Illustrative prices: ${inPrice} per 1K input and ${outPrice} per 1K output tokens. Real prices vary by model and Region. Output tokens usually cost more than input tokens, and long system prompts are paid on every call. That's why prompt caching, shorter prompts and output limits save money.</Feedback>
  </div>;
}

const words: [word: string, x: number, y: number][] = [
  ['latte', 20, 25], ['cappuccino', 26, 18], ['espresso', 14, 32], ['cold brew', 30, 34],
  ['croissant', 72, 22], ['muffin', 80, 30], ['bagel', 66, 32], ['scone', 76, 14],
  ['grinder', 30, 76], ['kettle', 22, 84], ['espresso machine', 18, 68],
  ['cozy', 76, 76], ['relaxing', 82, 84], ['friendly', 68, 70],
];
function EmbeddingMap() {
  const [focus, setFocus] = useState('latte');
  const [, fx, fy] = words.find(([w]) => w === focus)!;
  const near = words.filter(([w]) => w !== focus).map(([w, x, y]) => [w, Math.hypot(x - fx, y - fy)] as const).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return <div className="stack">
    <div className="split narrow">
      <svg className="embedding-map" viewBox="0 0 100 100" role="img" aria-label={`Embedding map; ${focus} is nearest to ${near.map(([w]) => w).join(', ')}`}>
        {near.map(([w]) => { const [, x, y] = words.find(([v]) => v === w)!; return <line key={w} x1={fx} y1={fy} x2={x} y2={y} className="near-line" />; })}
        {words.map(([w, x, y]) => <g key={w} className={w === focus ? 'focus' : near.some(([n]) => n === w) ? 'near' : ''}>
          <circle cx={x} cy={y} r={w === focus ? 2.6 : 1.8} /><text x={x} y={y - 3.5} textAnchor="middle">{w}</text></g>)}
      </svg>
      <div className="stack">
        <div className="word-buttons">{words.map(([w]) => <Button key={w} size="small" variant={w === focus ? 'contained' : 'outlined'} aria-pressed={w === focus} onClick={() => setFocus(w)}>{w}</Button>)}</div>
        <Feedback tone="good"><strong>Nearest to "{focus}":</strong> {near.map(([w]) => w).join(', ')}. Similar meanings sit close together, so a vector search for "{focus}" retrieves them even when the exact words differ.</Feedback>
      </div>
    </div>
    <p className="muted">Real embeddings have hundreds or thousands of dimensions; this map squashes them into two for illustration.</p>
  </div>;
}

const widgets = { 'confusion-matrix': ConfusionMatrix, 'token-cost': TokenCost, 'embedding-map': EmbeddingMap };

function StepView({ step, id }: { step: Step; id: string }) {
  switch (step.kind) {
    case 'read': return <>{step.body.map((p) => <p key={p}>{p}</p>)}</>;
    case 'quiz': return <QuizStep step={step} id={id} />;
    case 'order': return <OrderStep step={step} id={id} />;
    case 'sort': return <SortStep step={step} id={id} />;
    case 'slider': return <SliderStep step={step} id={id} />;
    case 'toggles': return <TogglesStep step={step} />;
    case 'widget': { const Widget = widgets[step.widget]; return <><p>{step.prompt}</p><Widget /></>; }
  }
}

/* ---------- Pages ---------- */

export function TutorialsIndex() {
  return <div className="stack">
    <PageTitle eyebrow="Learn by doing" title="Interactive tutorials" lead="Story-driven lessons where you sort, slide, order and switch your way to understanding. Every chapter is mapped to real exam objectives." />
    <div className="card-grid">{tutorials.map((t) => <Link key={t.slug} to={paths.tutorial(t.slug)} className="panel entry-card">
      <span className="tutorial-emoji" aria-hidden="true">{t.chapters.map((c) => c.emoji).join(' ')}</span>
      <h2>{t.title}</h2><p className="muted">{t.description}</p><small>{t.chapters.length} chapters</small>
    </Link>)}</div>
  </div>;
}

export function TutorialPage() {
  const { slug = '', chapter: chapterId } = useParams();
  const tutorial = tutorialBySlug(slug);
  const { progress } = useProgress();
  if (!tutorial) return <Empty>This page does not exist. <Go to={paths.tutorials}>All tutorials</Go></Empty>;
  const done = progress.tutorials[tutorial.slug] ?? [];
  if (!chapterId) return <div className="stack">
    <PageTitle eyebrow={`Interactive tutorial · ${done.length}/${tutorial.chapters.length} badges`} title={tutorial.title} lead={tutorial.description} />
    <section className="panel stack">{tutorial.intro.map((p) => <p key={p}>{p}</p>)}
      <div><Go to={paths.tutorial(tutorial.slug, tutorial.chapters.find((c) => !done.includes(c.id))?.id ?? tutorial.chapters[0].id)} primary>{done.length ? 'Continue the story' : 'Start chapter 1'}</Go></div></section>
    <ol className="chapter-list">{tutorial.chapters.map((c, i) => <li key={c.id}><Link to={paths.tutorial(tutorial.slug, c.id)} className="panel chapter-card">
      <span className="tutorial-emoji" aria-hidden="true">{c.emoji}</span>
      <div><small>CHAPTER {i + 1} · TASKS {c.tasks.join(', ')}</small><h2>{c.title}</h2><p className="muted">{c.summary}</p></div>
      <span className={`badge ${done.includes(c.id) ? 'earned' : ''}`}>{done.includes(c.id) ? `🏅 ${c.badge}` : `Badge: ${c.badge}`}</span>
    </Link></li>)}</ol>
  </div>;
  const index = tutorial.chapters.findIndex((c) => c.id === chapterId);
  if (index < 0) return <Empty>This page does not exist. <Go to={paths.tutorial(tutorial.slug)}>Back to {tutorial.title}</Go></Empty>;
  return <ChapterView key={chapterId} tutorialSlug={tutorial.slug} chapter={tutorial.chapters[index]} index={index} total={tutorial.chapters.length}
    next={tutorial.chapters[index + 1]} />;
}

function ChapterView({ tutorialSlug, chapter, index, total, next }: { tutorialSlug: string; chapter: Chapter; index: number; total: number; next?: Chapter }) {
  const { progress, update } = useProgress();
  const earned = (progress.tutorials[tutorialSlug] ?? []).includes(chapter.id);
  const lessons = chapter.lessons.flatMap((id) => byId.get(id) ?? []);
  return <div className="stack tutorial">
    <PageTitle eyebrow={`Chapter ${index + 1} of ${total} · Exam tasks ${chapter.tasks.join(', ')}`} title={`${chapter.emoji} ${chapter.title}`} lead={chapter.summary} />
    <ol className="tutorial-steps">{chapter.steps.map((step, i) => <li key={step.title} className="panel tutorial-step">
      <h2><span className="step-number" aria-hidden="true">{i + 1}</span>{'emoji' in step && step.emoji ? `${step.emoji} ` : ''}{step.title}</h2>
      <StepView step={step} id={`${chapter.id}-${i}`} />
    </li>)}</ol>
    <section className="panel stack finish-panel">
      {earned ? <p className="success-text">🏅 You earned the <strong>{chapter.badge}</strong> badge.</p>
        : <><p>Finished the chapter? Claim your badge.</p><div><Button variant="contained" onClick={() => update((p) => ({
          ...p, tutorials: { ...p.tutorials, [tutorialSlug]: [...new Set([...(p.tutorials[tutorialSlug] ?? []), chapter.id])] },
        }))}>Earn the {chapter.badge} badge</Button></div></>}
      {lessons.length > 0 && <><h2>Go deeper</h2><ul className="link-list">{lessons.map((e) => <li key={e.id}><Link to={paths.entry(e.id)}>{e.name}</Link></li>)}</ul></>}
      <div className="actions">{next ? <Go to={paths.tutorial(tutorialSlug, next.id)} primary>Next: {next.emoji} {next.title}</Go> : <Go to={paths.tutorial(tutorialSlug)} primary>Back to all chapters</Go>}</div>
    </section>
  </div>;
}
