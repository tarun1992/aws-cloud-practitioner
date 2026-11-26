import { useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Button, MenuItem, TextField } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import { byId, catalogue, services } from './data/bank';
import { comparisons } from './data/comparisons';
import { domains, taskSource, type Entry } from './data/schema';
import { useProgress } from './store';
import { Empty, glyph, Go, Icon, PageTitle, Tags } from './ui';

export function EntryArt({ entry, large = false }: { entry: Entry; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const official = officialIcons.get(entry.id);
  return <span className={`entry-art ${large ? 'large' : ''}`} data-domain={entry.domain}>
    {official && !failed ? <img src={official} alt="" onError={() => setFailed(true)} /> : <Icon name={glyph(entry.category)} size={large ? 42 : 25} />}
  </span>;
}
const officialIcons = new Map(Object.entries(import.meta.glob<string>('./assets/aws/*.svg', { eager: true, import: 'default', query: '?url' }))
  .map(([path, url]) => [path.split('/').pop()?.replace('.svg', ''), url] as const));

export function EntryCard({ entry }: { entry: Entry }) {
  const { progress } = useProgress();
  return <Link className="panel entry-card" to={`/learn/${entry.id}`}>
    <div className="inline spread"><EntryArt entry={entry} />{progress.studied.includes(entry.id) && <span className="success-text">Studied</span>}</div>
    <h3>{entry.name}</h3><p className="muted">{entry.definition}</p><small>{entry.category}</small>
  </Link>;
}

export function Catalogue({ domainOnly = false }: { domainOnly?: boolean }) {
  const params = useParams();
  const domain = domains.find((item) => item.id === Number(params.domain));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const base = domainOnly ? catalogue.filter((item) => item.domain === domain?.id) : services;
  const categories = [...new Set(base.map((entry) => entry.category))].sort();
  const needle = query.trim().toLowerCase();
  const filtered = base.filter((entry) => (!category || entry.category === category) && (!needle || [
    entry.name, entry.expansion, entry.definition, entry.category, entry.task, ...entry.keywords,
  ].some((value) => value.toLowerCase().includes(needle))));
  if (domainOnly && !domain) return <Empty>This domain does not exist. <Go to="/">Back to dashboard</Go></Empty>;
  const groups = domainOnly ? [...new Set(filtered.map((row) => row.task))].sort() : [''];
  return <div className="stack">
    <PageTitle eyebrow={domainOnly ? `Domain ${domain?.id} / ${domain?.weight}% of scored content` : 'Field guide / Learn'}
      title={domainOnly ? domain!.title : 'Service Encyclopedia'}
      lead={domainOnly ? 'Review each task, then use active recall to check what stuck.' : 'Find AWS services by name, category, purpose or clue word.'}
      action={domain && <Go to={`/practice?domain=${domain.id}`}>Practice this domain</Go>} />
    <div className="panel filters">
      <TextField size="small" label="Search lessons" value={query} onChange={(e) => setQuery(e.target.value)} />
      <TextField size="small" select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
        <MenuItem value="">All categories</MenuItem>{categories.map((name) => <MenuItem key={name} value={name}>{name}</MenuItem>)}
      </TextField>
      <span className="muted" aria-live="polite">{filtered.length} results</span>
    </div>
    {!filtered.length && <Empty>No matches. Try a broader keyword or another category.</Empty>}
    {groups.map((task) => <section key={task}>
      {task && <h2><a href={taskSource(task as Entry['task'])} target="_blank" rel="noreferrer">Task {task} <span aria-hidden="true">↗</span></a></h2>}
      <div className="card-grid">{filtered.filter((entry) => !task || entry.task === task).map((entry) => <EntryCard key={entry.id} entry={entry} />)}</div>
    </section>)}
  </div>;
}

export function Lesson() {
  const { id = '' } = useParams();
  const { progress, update } = useProgress();
  const entry = byId.get(id);
  if (!entry) return <Empty>Lesson not found. <Go to="/services">Browse services</Go></Empty>;
  const studied = progress.studied.includes(id);
  const bookmark = progress.bookmarks.includes(id);
  return <div className="stack">
    <PageTitle eyebrow={`Domain ${entry.domain} / Task ${entry.task} / ${entry.category}`} title={entry.name}
      lead={[entry.expansion, entry.definition].filter(Boolean).join(' — ')} action={<EntryArt entry={entry} large />} />
    <div className="actions">
      <Button variant={studied ? 'outlined' : 'contained'} onClick={() => update((p) => ({
        ...p, studied: studied ? p.studied.filter((item) => item !== id) : [...p.studied, id],
      }))}>{studied ? 'Unmark studied' : 'Mark lesson studied'}</Button>
      <Button aria-pressed={bookmark} onClick={() => update((p) => ({
        ...p, bookmarks: bookmark ? p.bookmarks.filter((item) => item !== id) : [...p.bookmarks, id],
      }))}>{bookmark ? 'Remove bookmark' : 'Bookmark lesson'}</Button>
      <Go to={`/practice?question=recall-${id}`}>Try a scenario</Go><Go to={`/flashcards?card=${id}`}>Recall card</Go>
    </div>
    <div className="split">
      <section className="panel"><h2>How it works</h2><p>{entry.detail}</p><h3>Exam keywords</h3><Tags labels={entry.keywords} /></section>
      <section className="panel memory-panel"><h2>Picture this</h2><EntryArt entry={entry} /><p>{entry.analogy}</p><p><strong>{entry.mnemonic}</strong></p></section>
    </div>
    <div className="split">
      <section className="panel"><h2>When to use it</h2><p>{entry.scenario}</p></section>
      <section className="panel"><h2>When not to use it</h2><p>{entry.avoid}</p></section>
    </div>
    <Accordion><AccordionSummary expandIcon={<span aria-hidden="true">+</span>}>Similar options and differences</AccordionSummary>
      <AccordionDetails className="stack">{entry.similar.map((key) => byId.get(key)).filter((item) => item !== undefined).map((other) =>
        <div key={other.id}><Link to={`/learn/${other.id}`}>{other.name}</Link> — {other.definition}</div>)}</AccordionDetails></Accordion>
    <div className="actions source-links"><a href={entry.url} target="_blank" rel="noreferrer">Official AWS reference ↗</a>
      <a href={taskSource(entry.task)} target="_blank" rel="noreferrer">Official task {entry.task} ↗</a></div>
  </div>;
}

export function ComparisonLab() {
  const { id } = useParams();
  const lab = comparisons.find((item) => item.id === id);
  if (!lab) return <div className="stack"><PageTitle eyebrow="Visual distinctions / Learn" title="Service Comparison Lab" lead="Tell similar services apart by the clue that changes the answer." />
    <div className="card-grid">{comparisons.map((item) => <Link className="panel entry-card" to={`/comparisons/${item.id}`} key={item.id}>
      <span className="entry-art"><Icon name="flask" /></span><h3>{item.title}</h3><p className="muted">{item.mnemonic}</p></Link>)}</div></div>;
  const rows = lab.choices.map((key) => byId.get(key)).filter((item) => item !== undefined);
  return <div className="stack">
    <PageTitle eyebrow="Comparison lab" title={lab.title} lead={lab.mnemonic} action={<Go to="/comparisons">All comparisons</Go>} />
    <div className="panel"><h2>Picture the difference</h2><div className="actions">{rows.map((entry) => <EntryArt key={entry.id} entry={entry} />)}</div><p>{lab.visual}</p></div>
    <div className="panel table-scroll"><table><thead><tr><th>Option</th><th>What it does</th><th>Exam clue</th><th>When not to use it</th></tr></thead>
      <tbody>{rows.map((entry) => <tr key={entry.id}><th scope="row"><Link to={`/learn/${entry.id}`}>{entry.name}</Link></th><td>{entry.definition}</td><td>{entry.keywords.join(', ')}</td><td>{entry.avoid}</td></tr>)}</tbody></table></div>
    <div className="panel stack"><h2>Decision tree</h2><ol className="decision-tree">{lab.decision.map(({ signal, choice }) => <li key={signal}>
      <strong>{signal}</strong> <span aria-hidden="true">→</span> {byId.has(choice) ? <Link to={`/learn/${choice}`}>{byId.get(choice)?.name}</Link> : choice}
    </li>)}</ol><p className="muted">If none of these clues fit, check the exact requirement before choosing.</p>
    <div><Go to={`/practice?set=${lab.id}`} primary>Practice this comparison</Go></div></div>
  </div>;
}
