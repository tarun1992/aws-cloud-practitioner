import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button, Chip } from '@mui/material';

const paths: Record<string, string> = {
  cloud: 'M6 17h12a4 4 0 0 0 .4-8A6 6 0 0 0 7 8.5 4.3 4.3 0 0 0 6 17Z',
  shield: 'M12 22S4 18 4 12V5l8-3 8 3v7c0 6-8 10-8 10Z M9 12l2 2 4-4',
  stack: 'M12 2 2 7l10 5 10-5-10-5Z M2 12l10 5 10-5 M2 17l10 5 10-5',
  chart: 'M3 3v18h18 M7 16v-3m5 3V9m5 7V5',
  city: 'M3 21V10l5-3v14m3 0V6l5-3v18m3 0V10l3 2v9M2 21h21',
  home: 'm3 11 9-8 9 8v10h-6v-6H9v6H3Z',
  book: 'M3 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H3Zm18 0h-6a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h6Z',
  flask: 'M9 3h6m-5 0v7l-6 10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1L14 10V3M7 16h10',
  cards: 'M7 6h13a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-4 9V4h12m-5 7h7m-7 4h5',
  games: 'M7 7h10c2 0 3 1 4 3l1 5a2 2 0 0 1-3 2l-3-2H8l-3 2a2 2 0 0 1-3-2l1-5c1-2 2-3 4-3Zm0 3v4m-2-2h4m7 0h.01m3 0h.01',
  target: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-5 0a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5 0h.01',
  timer: 'M9 2h6m-3 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm0 4v4l3 2m4-8 2-2',
  bolt: 'm13 2-9 12h7l-1 8 10-12h-7Z',
  printer: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-2h1',
  calendar: 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18m-14 5h2m4 0h2',
  settings: 'M4 7h16M4 12h16M4 17h16m-11-3v6m6-11v6M9 4v6',
  storage: 'M3 7c0-2 4-4 9-4s9 2 9 4-4 4-9 4-9-2-9-4Zm0 0v10c0 2 4 4 9 4s9-2 9-4V7M3 12c0 2 4 4 9 4s9-2 9-4',
  network: 'M12 3 5 8v8l7 5 7-5V8Zm0 0v18M5 8l14 8M19 8 5 16',
  cpu: 'M6 6h12v12H6Zm3 3h6v6H9ZM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m12 0h3M3 15h3m12 0h3',
  send: 'm2 3 20 9-20 9 4-9Zm4 9h16',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  plane: 'm2 12 7-3 3-7h2l-1 7 8 3v2l-8-1-1 7-2 1-1-8-7 1Z',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1.6 4.4L21 21',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  moon: 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  check: 'm4 12 5 5L20 6',
};

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] ?? paths.book} /></svg>;
}

export function glyph(category: string) {
  if (/storag|database/i.test(category)) return 'storage';
  if (/compute|serverless|container/i.test(category)) return 'cpu';
  if (/secur|identity|compliance/i.test(category)) return 'shield';
  if (/network|infrastruct/i.test(category)) return 'network';
  if (/migration/i.test(category)) return 'plane';
  if (/integrat|application/i.test(category)) return 'send';
  if (/cost|bill|financ|analytic/i.test(category)) return 'chart';
  if (/machine|analytics|framework/i.test(category)) return 'flask';
  if (/manage|govern/i.test(category)) return 'eye';
  return 'cloud';
}

export function PageTitle({ eyebrow, title, lead, action }: { eyebrow: string; title: string; lead: string; action?: ReactNode }) {
  return <header className="page-title"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{lead}</p></div>{action}</header>;
}
export function Go({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) {
  return <Button component={Link} to={to} variant={primary ? 'contained' : 'outlined'} endIcon={<Icon name="arrow" size={16} />}>{children}</Button>;
}
export function Tags({ labels }: { labels: string[] }) {
  return <div className="tags">{labels.map((label) => <Chip key={label} size="small" label={label} variant="outlined" />)}</div>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="panel empty">{children}</div>;
}
