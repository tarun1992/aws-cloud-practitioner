import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { byId, services } from './data/bank';
import type { Entry } from './data/schema';
import { Icon, PageTitle } from './ui';
import { paths } from './paths';
import './MemoryCity.css';

type District = {
  id: string;
  name: string;
  landmark: string;
  color: string;
  shade: string;
  icon: string;
  clue: string;
  ids: readonly string[];
  match?: (entry: Entry) => boolean;
};

const districts: readonly District[] = [
  { id: 'compute', name: 'Compute', landmark: 'Power Station', color: '#ffc078', shade: '#9e5537', icon: 'bolt', clue: 'A power station puts machinery to work. Rent a whole engine, run a packaged workshop, or turn on a single machine for just one job.', ids: ['ec2', 'lambda', 'ecs', 'eks', 'fargate'] },
  { id: 'storage', name: 'Storage', landmark: 'Freight Warehouse', color: '#71e2b4', shade: '#347f70', icon: 'stack', clue: 'Use a giant warehouse for labeled boxes, a locker attached to one machine, a shared shelf, or a deep freezer for long-term archives.', ids: ['s3', 'ebs', 'efs', 'fsx', 'glacier'] },
  { id: 'database', name: 'Database', landmark: 'Records Hall', color: '#a8bbff', shade: '#5666a1', icon: 'storage', clue: 'The records hall organizes data so you can ask for specific information, whether it lives in related tables or is looked up by key.', ids: ['rds', 'aurora', 'dynamodb'] },
  { id: 'security', name: 'Security', landmark: 'Citadel', color: '#f1a4c7', shade: '#985479', icon: 'shield', clue: 'Guards check who is allowed in; vault keys protect what is inside. Other checkpoints filter traffic or look for suspicious behavior.', ids: ['iam', 'kms', 'shield', 'waf', 'guardduty'] },
  { id: 'networking', name: 'Networking', landmark: 'Cable Bridge', color: '#75d9f9', shade: '#387da7', icon: 'network', clue: 'A bridge and its road signs connect private neighborhoods, direct visitors to named destinations, and bring popular content closer.', ids: ['vpc', 'route-53', 'cloudfront'] },
  { id: 'communication', name: 'Communication', landmark: 'Post Office', color: '#f8a88c', shade: '#9a5945', icon: 'send', clue: 'The post office can broadcast a notice, hold mail until someone collects it, or send an announcement to the right recipients based on its contents.', ids: ['sns', 'sqs', 'eventbridge'] },
  { id: 'monitoring', name: 'Monitoring', landmark: 'Watchtower', color: '#85dfd6', shade: '#3e817e', icon: 'eye', clue: 'The watchtower sounds alarms when measurements change, keeps a log of who did what, and checks whether the city still follows its rules.', ids: ['cloudwatch', 'cloudtrail', 'config'] },
  { id: 'financial', name: 'Financial', landmark: 'Treasury', color: '#f5d477', shade: '#a37b40', icon: 'chart', clue: 'The treasury estimates a project before it starts, charts where the money went, and warns you when you approach a spending limit.', ids: ['budgets', 'cost-explorer', 'pricing-calculator'] },
  { id: 'ai', name: 'AI', landmark: 'Robotics Lab', color: '#cea9ff', shade: '#7656a0', icon: 'flask', clue: 'In the robotics lab, machines can spot objects in pictures, speak text aloud, find meaning in language, or learn from examples.', ids: ['lex', 'polly', 'rekognition', 'comprehend'], match: ({ category, name, id }) => /\b(?:ai|machine learning)\b/i.test(category) || /sagemaker|sage-maker|bedrock|textract|transcribe|translate|kendra|personalize|forecast/i.test(`${id} ${name}`) },
  { id: 'migration', name: 'Migration', landmark: 'Moving Terminal', color: '#a9e598', shade: '#537f55', icon: 'plane', clue: 'The moving terminal helps relocate whole applications and databases, or moves large loads of data into a new home.', ids: ['application-migration-service', 'dms'], match: ({ category, name }) => /migrat|data transfer/i.test(category) || /migration|transfer family|datasync|snowball/i.test(name) },
];

const districtServices = districts.map(({ ids, match }) => {
  const entries = ids.flatMap((id) => {
    const entry = byId.get(id);
    return entry ? [entry] : [];
  });
  return [...new Set([...entries, ...(match ? services.filter(match) : [])])];
});

function lotPosition(index: number) {
  return { x: 110 + (index % 5) * 195, y: index < 5 ? 122 : 333 };
}

function Building({ district: { id, color, shade } }: { district: District }) {
  switch (id) {
    case 'compute':
      return <>
        <path fill={shade} d="M-65 33V-19h129v52Z" />
        <path fill={color} d="M-65-19-40-45v26l27-26v26l27-26v26h50v12H-65Z" />
        <path fill={shade} d="M23-20v-54h14v54m9 0v-66h14v66" />
        <path stroke={color} strokeWidth="4" d="M21-74h18m5-12h18" />
        <path d="M28-83q-11-8-4-16m30 5q-15-9-6-18" fill="none" stroke="#7995aa" strokeWidth="3" strokeLinecap="round" />
        <path fill="#14283b" d="M-56 2h102v31H-56z" />
        <path stroke={color} strokeWidth="3" d="M-49 10h13m-13 8h13m66-8h8m-8 8h8" />
        <path fill={color} d="M-1 1-15 17h12l-4 14L12 12H0l5-11Z" />
      </>;
    case 'storage':
      return <>
        <path fill={shade} d="M-68 33v-61L-17-59l52 31v61Z" />
        <path fill={color} d="m-73-28 57-35 57 35-5 8-52-30-52 30Z" />
        <path fill="#18374a" d="M-53 33V-14h74v47Z" />
        <path fill={shade} d="M-49 28v-17h20v17m3 0V8h20v20m2 0V5h20v23m-57-19V-8h20V9" />
        <path stroke={color} strokeWidth="2" d="M-49 20h20m3-2h20m2-3h20m-45-19h4" />
        <path fill={color} d="m36 18 17-11 20 9-17 11Z" />
        <path fill={shade} d="M36 18v12l20 9 17-10V16L56 27Z" />
        <path stroke={color} strokeWidth="2" d="M56 27v12m-13-18v11" />
      </>;
    case 'database':
      return <>
        <path fill={shade} d="M-65 33v-45h23v45m84 0v-59h24v59" />
        <path fill={color} d="M-63-7h14v5h-14zm0 12h14v5h-14zm112-24h12v5H49zm0 12h12v5H49zm0 12h12v5H49z" />
        <path fill={shade} d="M-44-59h88v79c0 20-88 20-88 0Z" />
        <ellipse cy="-59" rx="44" ry="15" fill={color} />
        <path fill="none" stroke={color} strokeWidth="3" d="M-44-35c0 19 88 19 88 0m-88 24c0 19 88 19 88 0m-88 24c0 19 88 19 88 0" />
        <path fill="none" stroke={shade} strokeWidth="2" d="M-26-59c12-7 40-7 52 0m-20 1 11 4" />
        <path stroke="#e8ecff" strokeWidth="4" strokeLinecap="round" d="M25-35h1m-1 24h1m-1 24h1" />
      </>;
    case 'security':
      return <>
        <path fill={shade} d="M-34-27h68v60h-68Z" />
        <path fill={color} d="M-38-33h76v14h-76Z" />
        <path fill={shade} d="M-66 33v-83h32v83m68 0v-83h32v83" />
        <path fill={color} d="M-70-44v-18h9v8h8v-8h8v8h8v-8h7v18Zm100 0v-18h8v8h8v-8h8v8h8v-8h8v18Z" />
        <path fill="#16293c" d="M-17 33V10a17 17 0 0 1 34 0v23ZM-54-30h8v15h-8zm101 0h8v15h-8z" />
        <path stroke={color} strokeWidth="2" d="M-10 33V9m10 24V4m10 29V9m-27 4h34" />
        <path stroke={color} strokeWidth="3" d="M0-32v-55" />
        <path fill={color} d="M1-86h29l-7 8 7 8H1Z" />
      </>;
    case 'networking':
      return <>
        <path fill="#14415c" d="M-75 24q55-23 150 0v12H-75Z" />
        <path d="M-70 30h25m23-1h12m40-1h32" fill="none" stroke={color} strokeOpacity=".6" strokeWidth="2" />
        <path fill={shade} d="M-50-57h12v82h-12Zm88 0h12v82H38Z" />
        <path fill="none" stroke={color} strokeWidth="3" d="M-77-3q18-15 33-50c23 53 65 53 88 0Q59-18 77-3M-27-24v30m18-14V6M9-8V6m18-30V6" />
        <path fill={color} d="M-77 1H77v9H-77ZM-52-60h16v6h-16Zm88 0h16v6H36Z" />
        <path stroke={color} strokeWidth="2" d="M-13-28v-31h28" />
        <path fill={color} d="M-13-60h26l7 6-7 6h-26Z" />
      </>;
    case 'communication':
      return <>
        <path fill={shade} d="M-61 33v-60H47v60Z" />
        <path fill={color} d="m-68-27 13-27H41l13 27Z" />
        <path fill="#523249" d="M-68-27H54v9H-68Z" />
        <rect x="-47" y="-10" width="52" height="31" rx="4" fill="#16283c" stroke={color} strokeWidth="2" />
        <path d="m-45-7 24 16L3-7m-48 24 14-13m34 13L-11 4" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        <path fill="#183046" d="M15 33V-9h19v42Z" />
        <path fill={color} d="M53 33v-13h16v13zm-3-13V4a11 11 0 0 1 22 0v16Z" />
        <path stroke={shade} strokeWidth="2" strokeLinecap="round" d="M56 6h10m-3 7h3" />
        <path fill={color} d="m29-77 39-9-23 26-3-11Z" />
        <path fill="none" stroke={color} strokeDasharray="2 5" strokeWidth="2" d="M17-73Q-2-75 4-60" />
      </>;
    case 'monitoring':
      return <>
        <path fill={shade} d="M-25 33-16-37h32l9 70Z" />
        <path fill="#142c40" d="M-10 32v-13h20v13ZM-7 4v-8H7v8Z" />
        <path fill={color} d="M-38-41h76v9h-76Zm5-23L0-82l33 18Z" />
        <path fill={shade} d="M-33-64h66v23h-66Z" />
        <path fill="#163e4f" d="M-26-60h52v15h-52Z" />
        <path fill="none" stroke={color} strokeWidth="2" d="M-22-52h11l5-5 5 9 5-6 4 2h14" />
        <path fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" d="M-57-67a16 16 0 0 0 0 25m-7-32a25 25 0 0 0 0 39m121-32a16 16 0 0 1 0 25m7-32a25 25 0 0 1 0 39" />
      </>;
    case 'financial':
      return <>
        <path fill={shade} d="M-59 31v-55H59v55Z" />
        <path fill={color} d="m-68-24 68-40 68 40Zm6 4h124v8H-62Z" />
        <path fill={shade} d="m-39-29 39-24 39 24Z" />
        <path fill={color} d="M-54-12h13v38h-13Zm26 0h13v38h-13Zm43 0h13v38H15Zm26 0h13v38H41ZM-63 25H63v6H-63Zm-5 6H68v5H-68Z" />
        <path fill="#192d3e" d="M-8 25V5a8 8 0 0 1 16 0v20Z" />
        <circle cy="-70" r="13" fill={color} stroke={shade} strokeWidth="2" />
        <path stroke={shade} strokeWidth="2" fill="none" strokeLinecap="round" d="M4-75h-6a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5h-6m4-13v16" />
      </>;
    case 'ai':
      return <>
        <path fill={shade} d="M-69 33V-4h138v37Z" />
        <path fill={color} d="M-44 4v-30a44 44 0 0 1 88 0V4Z" />
        <path fill="#392f62" d="M-37 3v-28a37 37 0 0 1 74 0V3Z" />
        <path fill="none" stroke={color} strokeOpacity=".55" strokeWidth="2" d="M-24-9q-4-32 15-46m34 45q4-18-5-31M-67 3h31m72 0h31" />
        <path stroke={color} strokeWidth="2" d="M0-32v-8" />
        <circle cy="-40" r="2.5" fill={color} />
        <rect x="-15" y="-33" width="30" height="22" rx="7" fill={color} />
        <circle cx="-6" cy="-23" r="2.5" fill="#392f62" /><circle cx="6" cy="-23" r="2.5" fill="#392f62" />
        <path d="M-24 32V11h48v21Z" fill="#262b46" />
        <path stroke={color} strokeWidth="3" d="M0 13v20m-58-20h15m86 0h15" />
      </>;
    case 'migration':
      return <>
        <path fill={shade} d="M-70 33v-26l22-23h45v49Z" />
        <path fill={color} d="m-74 6 24-27h51v9h-47L-66 9Z" />
        <path fill="#153247" d="M-47 33V1h33v32Z" />
        <path fill={shade} d="M-43 29V8h22v21Z" />
        <path stroke={color} strokeWidth="2" d="M-43 15h22m-22 7h22" />
        <path fill={color} d="M6 4h37v26H6Zm37 10h17l12 12v4H43Z" />
        <path fill={shade} d="M51 18h8l6 7H51Z" />
        <circle cx="19" cy="31" r="7" fill="#153247" stroke={color} strokeWidth="2" />
        <circle cx="59" cy="31" r="7" fill="#153247" stroke={color} strokeWidth="2" />
        <path fill={color} d="m15-44 23-5 4-18 5-1 2 17 15-3 9 3-6 5-17 4-4 16-5 1-3-15-17 3-7-2Z" />
        <path fill="none" stroke={color} strokeDasharray="3 5" strokeWidth="2" d="M-39-30q20-16 46-13" />
      </>;
    default:
      return null;
  }
}

function Tree({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="2" cy="6" rx="10" ry="4" fill="#071624" />
    <path d="M0 7V-7" stroke="#88a99a" strokeWidth="2" />
    <circle cx="-4" cy="-5" r="6" fill="#2b675e" />
    <circle cx="3" cy="-8" r="7" fill="#438e78" />
    <circle cx="4" cy="-10" r="3" fill="#70b996" />
  </g>;
}

function CityMap({ selected, hidden, solved, detailId, onSelect }: {
  selected: number;
  hidden: boolean;
  solved: ReadonlySet<number>;
  detailId: string;
  onSelect: (index: number) => void;
}) {
  const texture = useId();
  return <div className="mc-map">
    <svg viewBox="0 0 1000 465" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={texture} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#406076" opacity=".34" />
        </pattern>
      </defs>
      <rect width="1000" height="465" fill="#0c1e30" />
      <rect width="1000" height="465" fill={`url(#${texture})`} />
      <rect x="17" y="12" width="966" height="419" rx="29" fill="none" stroke="#142d43" strokeWidth="19" />
      <path d="M13 227h974M207 19v406m195-406v406m195-406v406m195-406v406" stroke="#375165" strokeWidth="25" />
      <path d="M13 227h974M207 19v406m195-406v406m195-406v406m195-406v406" stroke="#263c51" strokeWidth="21" />
      <path d="M15 227h970M207 19v406m195-406v406m195-406v406m195-406v406" stroke="#8aa7bb" strokeWidth="1.5" strokeDasharray="7 8" />
      {[207, 402, 597, 792].map((x) => <g key={x}>
        <rect x={x - 11} y="216" width="22" height="22" fill="#263c51" />
        <path d={`M${x - 9} 214h18m-18-4h18m-18 30h18m-18 4h18`} stroke="#b1c2cf" strokeWidth="2" />
      </g>)}
      <path d="M23 435h954" stroke="#375165" />
      <path d="M28 445l-7 13 7-4 7 4Z" fill="#75d9f9" />
      <text x="44" y="456" className="mc-cartography">NORTH</text>
      <text x="974" y="456" textAnchor="end" className="mc-cartography">CLOUD AVENUE · CITY GRID</text>
      <rect x="285" y="223" width="22" height="8" rx="3" fill="#e8ba74" />
      <path d="M299 224v6" stroke="#70482d" strokeWidth="3" />
      <rect x="679" y="223" width="20" height="8" rx="3" fill="#7ad0f3" />
      <path d="M685 224v6" stroke="#34557a" strokeWidth="3" />
      {districts.map((district, index) => {
        const { x, y } = lotPosition(index);
        const showName = !hidden || solved.has(index);
        return <g key={district.id} transform={`translate(${x} ${y})`}>
          <rect x="-89" y="-104" width="178" height="189" rx="16" fill={index === selected ? '#203851' : '#132b40'} stroke={index === selected ? district.color : '#2f4b62'} strokeWidth={index === selected ? 2 : 1} />
          <path d="M-85 50H85" stroke="#375165" strokeDasharray="2 5" />
          <ellipse cy="31" rx="78" ry="14" fill="#0b1c2c" />
          <path d="M-69 36h138" stroke={district.color} strokeOpacity=".25" strokeWidth="2" />
          <Tree x={-70} y={28} /><Tree x={73} y={32} />
          <Building district={district} />
          <rect className="mc-map-number-plate" x="-79" y="-94" width="29" height="23" rx="6" fill="#081827" stroke={district.color} />
          <text x="-64.5" y="-78" textAnchor="middle" fill={district.color} className="mc-map-number">{String(index + 1).padStart(2, '0')}</text>
          <text x="0" y="73" textAnchor="middle" fill={showName ? district.color : '#b4c6d6'} className="mc-map-name">{showName ? district.name : '· · ·'}</text>
        </g>;
      })}
    </svg>
    <div role="group" aria-label="City map landmarks" className="mc-map-controls">
      {districts.map((district, index) => {
        const { x, y } = lotPosition(index);
        return <button
          key={district.id}
          type="button"
          className="mc-map-button"
          style={{ left: `${(x - 89) / 10}%`, top: `${(y - 104) / 4.65}%` }}
          aria-pressed={selected === index}
          aria-label={`Stop ${index + 1}: ${hidden && !solved.has(index) ? district.landmark : district.name}`}
          aria-controls={detailId}
          onClick={() => onSelect(index)}
        >
          <span className="mc-compact-number" aria-hidden="true">{index + 1}</span>
        </button>;
      })}
    </div>
  </div>;
}

function guessOptions(index: number) {
  return [index, (index + 2) % districts.length, (index + 4) % districts.length, (index + 7) % districts.length]
    .sort((a, b) => a - b);
}

export function MemoryCity() {
  const detailId = useId();
  const [selected, setSelected] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [solved, setSolved] = useState<ReadonlySet<number>>(() => new Set());
  const [wrong, setWrong] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const district = districts[selected];
  const isSolved = solved.has(selected);
  const isMystery = hidden && !isSolved;
  const districtNumber = String(selected + 1).padStart(2, '0');
  const entries = districtServices[selected];

  function chooseStop(index: number) {
    setSelected(index);
    setWrong(null);
    setFeedback('');
  }

  function resetRound() {
    setSolved(new Set());
    chooseStop(selected);
  }

  function guess(index: number) {
    if (isSolved) return;
    if (index === selected) {
      setSolved(new Set([...solved, selected]));
      setWrong(null);
      setFeedback(`Correct! ${district.landmark} is the ${district.name} district.${solved.size === districts.length - 1 ? ' You found all 10 districts!' : ''}`);
    } else {
      setWrong(index);
      setFeedback(`Not ${districts[index].name}. Think about the job this landmark does and try again.`);
    }
  }

  return <div className="mc-city stack">
    <PageTitle eyebrow="Visual study atlas" title="Memory City" lead="Turn AWS services into places you can picture. Explore the city, then hide its labels and see what you remember." />
    <div className="mc-layout">
      <section className="panel mc-map-panel" aria-label="Explore the city">
        <div className="mc-map-heading">
          <div>
            <p className="eyebrow">01 / City atlas</p>
            <h2>Explore the map</h2>
          </div>
          <button type="button" className="mc-toggle" aria-pressed={hidden} onClick={() => { setHidden(!hidden); resetRound(); }}>
            <Icon name="eye" size={18} /> Hide labels
          </button>
        </div>
        <CityMap selected={selected} hidden={hidden} solved={solved} detailId={detailId} onSelect={chooseStop} />
        <div className="mc-map-footer">
          <p className="muted">{hidden ? 'Pick a numbered landmark and guess its district.' : 'Pick a building to see the services inside.'}</p>
          {hidden ? <span className="mc-progress"><span className="mc-progress-dot" />{solved.size} / {districts.length} found</span> : <span className="mc-progress">10 districts</span>}
        </div>
        <label className="mc-compact-picker">
          Jump to a stop
          <select value={selected} aria-controls={detailId} onChange={(event) => chooseStop(Number(event.target.value))}>
            {districts.map(({ id, name, landmark }, index) => <option key={id} value={index}>
              {String(index + 1).padStart(2, '0')} · {hidden && !solved.has(index) ? landmark : name}
            </option>)}
          </select>
        </label>
      </section>

      <section className="panel mc-detail" id={detailId} aria-label="Selected landmark">
        <div className="mc-detail-heading">
          <span className="mc-emblem" style={{ color: district.color }}>
            {isMystery ? <span aria-hidden="true">?</span> : <Icon name={district.icon} size={25} />}
          </span>
          <div>
            <p className="eyebrow">Stop {districtNumber} / {isMystery ? 'Mystery district' : district.name}</p>
            <h2>{district.landmark}</h2>
          </div>
        </div>
        <p className="mc-clue">{district.clue}</p>
        {hidden && <div className="mc-quiz">
          <p className="mc-list-heading">{isSolved ? 'District identified' : 'Which district is this?'}</p>
          <div className="mc-answers" role="group" aria-label="Guess the district">
            {guessOptions(selected).map((index) => <button
              key={index}
              type="button"
              className="mc-answer"
              data-result={isSolved && index === selected ? 'correct' : wrong === index ? 'incorrect' : undefined}
              aria-disabled={isSolved || undefined}
              onClick={() => guess(index)}
            >
              {districts[index].name}
              {isSolved && index === selected ? <span aria-hidden="true">✓</span> : wrong === index ? <span aria-hidden="true">×</span> : null}
            </button>)}
          </div>
          <p className="mc-feedback" data-result={isSolved ? 'correct' : wrong !== null ? 'incorrect' : undefined} role="status">{feedback}</p>
          <div className="mc-quiz-actions">
            <button type="button" className="mc-text-button" onClick={resetRound}>Restart round</button>
          </div>
        </div>}
        {!isMystery && <>
          <h3 className="mc-list-heading">Services at this stop <span>{entries.length}</span></h3>
          {entries.length ? <ul className="mc-services">
            {entries.map((entry) => <li key={entry.id}>
              <Link to={paths.entry(entry.id)}>
                <span><strong>{entry.name}</strong><small>{entry.analogy}</small></span>
                <Icon name="arrow" size={17} />
              </Link>
            </li>)}
          </ul> : <p className="muted">No service lessons are available for this stop yet.</p>}
        </>}
      </section>
    </div>
  </div>;
}

export function CityPreview({ className }: { className?: string } = {}) {
  return <svg className={className ? `mc-preview ${className}` : 'mc-preview'} viewBox="0 0 420 252" role="img" aria-label="Cloud city skyline with a glowing bridge and winding streets">
    <path d="M17 186 203 103l199 76-178 70Z" fill="#112d46" stroke="#335a76" />
    <path d="m62 206 179-87m-94 110 175-84M91 153l211 61m-143-91 214 66" fill="none" stroke="#437490" strokeWidth="2" />
    <path d="m89 213 171-82 60 17-112 54 55 18" fill="none" stroke="#83e0ff" strokeOpacity=".9" strokeWidth="2" strokeDasharray="4 5" />
    <path d="M14 182Q60 90 181 65t218 15" fill="none" stroke="#7ad8f9" strokeWidth="1.5" strokeDasharray="3 6" opacity=".65" />
    <path d="M282 35h53m-40-13h20M68 55h38m-19-11h33" stroke="#799cb7" strokeWidth="2" strokeLinecap="round" opacity=".65" />
    <circle cx="347" cy="38" r="15" fill="#ffd482" opacity=".9" />
    <path d="M46 111h17m-8-8v16m213-70h10m-5-5v10m104 65h12m-6-6v12" fill="none" stroke="#f6c982" strokeWidth="2" />
    <path d="M73 174v-41l28-28 36 13v55l-31 13Z" fill="#397f79" />
    <path d="m69 134 32-32 42 17-35 25Z" fill="#8fe7bf" />
    <path d="M106 149v37l-19-7v-32Z" fill="#142d47" />
    <path d="M142 166V83l34-14 40 14v84l-35 21Z" fill="#506da3" />
    <path d="M142 83l34-14 40 14-35 18Z" fill="#b0c1ff" />
    <path d="M181 101v87l35-21V83Z" fill="#304777" />
    <path d="m150 101 22 9m-22 5 22 9m-22 6 22 9m-22 6 22 9m-22 6 22 9m17-53 18-9m-18 24 18-9m-18 24 18-9m-18 24 18-9" fill="none" stroke="#b8d5ff" strokeWidth="3" />
    <path d="M226 156v-33l33-14 41 13v34l-39 17Z" fill="#8b63ac" />
    <path d="M226 123c0-23 15-39 36-39s38 15 38 38l-39 18Z" fill="#d5acff" />
    <path d="M261 140v33l39-17v-34Z" fill="#503c78" />
    <path d="M243 116q2-16 15-22m7 39q19-12 17-28M232 137l20 7m-20 3 20 7" fill="none" stroke="#f2d9ff" strokeWidth="2" strokeLinecap="round" />
    <path d="m269 198 88-38 22 8-87 39Z" fill="#21506a" />
    <path d="M286 183v-31m62 5v-31m-62 26q24 22 62-26m-50 33v19m15-22v16m16-26v19m-58 34 95-42" fill="none" stroke="#8ee5fc" strokeWidth="3" />
    <path d="M216 218v-33l21-10 23 10v32l-23 11Z" fill="#ad734d" />
    <path d="m213 185 24-21 26 21-26 13Z" fill="#ffd18c" />
    <path d="M226 223v-23l10 5v22" fill="#28374d" />
    <circle cx="59" cy="189" r="4" fill="#9be5ac" /><circle cx="200" cy="196" r="4" fill="#9be5ac" /><circle cx="312" cy="183" r="3" fill="#ffe09b" />
  </svg>;
}
