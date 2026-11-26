import type { Domain, Question } from './data/schema';
import { certificationById, defaultCertification, type Certification, type ExamDomain } from './certifications';

export const KEY = 'grokpath';
/** Storage keys used by earlier versions of the site, newest first; read once and migrated to KEY. */
export const LEGACY_KEYS = ['cloud-visual-academy', 'aws-visual-academy-v1'];
export const DAY = 86_400_000;
export type Rating = 'know' | 'unsure' | 'again';
export type Card = { due: number; level: number; rating: Rating };
export type Attempt = { id: string; task: string; topic: string; domain: Domain; ok: boolean; at: number; source: 'practice' | 'mock' | 'game' };
export type MockResult = {
  form: number; at: number; score: number; answers: Record<string, number[]>;
  domains: Record<Domain, { correct: number; total: number }>; flags: string[];
};
export type Session = { form: number; endsAt: number; index: number; answers: Record<string, number[]>; flags: string[] };
/** Learning shared by every certification: a lesson studied for one exam counts for all. */
export type SharedProgress = {
  theme: 'light' | 'dark'; focus: boolean; studied: string[]; bookmarks: string[]; cards: Record<string, Card>;
  /** Completed chapter ids per tutorial slug. */
  tutorials: Record<string, string[]>;
};
/** State tied to one certification's exam. */
export type CertProgress = { examDate: string; dailyMinutes: number; attempts: Attempt[]; mocks: MockResult[]; session: Session | null };
/** What is persisted: shared learning plus one record per certification id. */
export type Stored = SharedProgress & { version: 2; certs: Record<string, CertProgress> };
/** The flattened view components work with for the active certification. */
export type Progress = SharedProgress & CertProgress;

function inDays(days: number, now = new Date()) {
  const date = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days));
  return date.toISOString().slice(0, 10);
}
export const freshCert = (): CertProgress => ({ examDate: inDays(30), dailyMinutes: 120, attempts: [], mocks: [], session: null });
export const freshStore = (): Stored => ({ version: 2, theme: 'dark', focus: false, studied: [], bookmarks: [], cards: {}, tutorials: {}, certs: {} });

export function viewOf(stored: Stored, certId: string): Progress {
  const { theme, focus, studied, bookmarks, cards, tutorials } = stored;
  return { theme, focus, studied, bookmarks, cards, tutorials, ...(stored.certs[certId] ?? freshCert()) };
}
export function mergeInto(stored: Stored, certId: string, next: Progress): Stored {
  const { theme, focus, studied, bookmarks, cards, tutorials, examDate, dailyMinutes, attempts, mocks, session } = next;
  return { version: 2, theme, focus, studied, bookmarks, cards, tutorials, certs: { ...stored.certs, [certId]: { examDate, dailyMinutes, attempts, mocks, session } } };
}

export function daysUntil(date: string, now = new Date()) {
  const [year, month, day] = date.split('-').map(Number);
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
}

export function validDate(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false;
  const parsed = new Date(`${s}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === s;
}

export function rateCard(prior: Card | undefined, rating: Rating, examDate: string, now = Date.now()): Card {
  const level = rating === 'know' ? Math.min((prior?.level ?? 0) + 1, 4) : Math.max(0, (prior?.level ?? 0) - (rating === 'again' ? 2 : 1));
  const gap = rating === 'again' ? 8 * 60_000 : rating === 'unsure' ? 4 * 3_600_000 : DAY * [0, 1, 2, 4, 7][level];
  const remaining = daysUntil(examDate, new Date(now));
  const maxGap = remaining >= 0 ? Math.max(10 * 60_000, remaining * DAY / 2) : 7 * DAY;
  return { due: now + Math.min(gap, maxGap), level, rating };
}
export function isMastered(card: Card | undefined) {
  return !!card && card.rating === 'know' && card.level >= 2;
}
export function makeAttempt(question: Question, ok: boolean, source: Attempt['source'], at = Date.now()): Attempt {
  return { id: question.id, task: question.task, topic: question.topic, domain: question.domain, ok, source, at };
}
export function stats(attempts: readonly Attempt[]) {
  const correct = attempts.filter((a) => a.ok).length;
  let streak = 0;
  let best = 0;
  for (const attempt of attempts) {
    streak = attempt.ok ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  return { correct, count: attempts.length, accuracy: attempts.length ? Math.round(correct / attempts.length * 100) : null, streak, best, xp: new Set(attempts.filter((a) => a.ok).map((a) => a.id)).size * 10 };
}

export function weaknesses(attempts: readonly Attempt[]) {
  const groups = new Map<string, { task: string; domain: Domain; topics: Set<string>; misses: number; count: number }>();
  const latest = new Map(attempts.map((a) => [a.id, a]));
  for (const a of latest.values()) {
    const group = groups.get(a.task) ?? { task: a.task, domain: a.domain, topics: new Set<string>(), misses: 0, count: 0 };
    group.count++;
    if (!a.ok) {
      group.misses++;
      group.topics.add(a.topic);
    }
    groups.set(a.task, group);
  }
  return [...groups.values()].filter((g) => g.misses > 0).sort((a, b) => b.misses - a.misses || b.misses / b.count - a.misses / a.count);
}
export function studyOrder(attempts: readonly Attempt[], domains: readonly ExamDomain[]) {
  const weak = weaknesses(attempts);
  return [...domains].sort((a, b) => {
    const priority = (domain: Domain, weight: number) => weight + weak.filter((w) => w.domain === domain).reduce((sum, w) => sum + w.misses * 3, 0);
    return priority(b.id, b.weight) - priority(a.id, a.weight);
  });
}

function object(v: unknown): v is Record<string, unknown> { return typeof v === 'object' && v !== null && !Array.isArray(v); }
function strings(v: unknown): v is string[] { return Array.isArray(v) && v.every((x) => typeof x === 'string'); }
function range(v: unknown, min: number, max: number): v is number { return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max; }
function time(v: unknown) { return range(v, 0, 8.64e15); }
function isAnswers(v: unknown) { return object(v) && Object.values(v).every((a) => Array.isArray(a) && a.every((n) => range(n, 0, 20))); }

function isShared(v: Record<string, unknown>) {
  return (v.theme === 'light' || v.theme === 'dark') && typeof v.focus === 'boolean' && strings(v.studied) && strings(v.bookmarks)
    && object(v.cards) && Object.values(v.cards).every((card) => object(card) && time(card.due) && range(card.level, 0, 4)
      && (card.rating === 'know' || card.rating === 'unsure' || card.rating === 'again'))
    && (v.tutorials === undefined || (object(v.tutorials) && Object.values(v.tutorials).every(strings)));
}
function isCertProgress(v: unknown, cert: Certification): v is CertProgress {
  const ids = cert.domains.map((d) => d.id);
  const { forms, scored, unscored } = cert.mock;
  const isMock = (m: unknown) => object(m) && object(m.domains) && range(m.form, 0, forms - 1) && time(m.at) && range(m.score, 0, scored)
    && isAnswers(m.answers) && strings(m.flags)
    && ids.every((id) => { const d = (m.domains as Record<string, unknown>)[id]; return object(d) && range(d.total, 0, scored) && range(d.correct, 0, d.total); });
  const isSession = (s: unknown) => s === null || (object(s) && range(s.form, 0, forms - 1) && time(s.endsAt)
    && range(s.index, 0, scored + unscored - 1) && isAnswers(s.answers) && strings(s.flags));
  return object(v) && validDate(v.examDate) && range(v.dailyMinutes, 15, 720)
    && Array.isArray(v.attempts) && v.attempts.every((a) => object(a) && typeof a.id === 'string' && typeof a.task === 'string'
      && typeof a.topic === 'string' && ids.includes(a.domain as number) && typeof a.ok === 'boolean' && time(a.at)
      && (a.source === 'practice' || a.source === 'mock' || a.source === 'game'))
    && Array.isArray(v.mocks) && v.mocks.every(isMock) && isSession(v.session);
}

/**
 * Validates saved or imported progress and upgrades older formats.
 * Accepts the current format (v2) and the single-exam v1 format, which becomes CLF-C02 progress.
 * Returns null when the data is invalid.
 */
export function readProgress(v: unknown): Stored | null {
  if (!object(v) || !isShared(v)) return null;
  const shared: SharedProgress = { theme: v.theme as SharedProgress['theme'], focus: v.focus as boolean, studied: v.studied as string[],
    bookmarks: v.bookmarks as string[], cards: v.cards as Record<string, Card>, tutorials: (v.tutorials ?? {}) as Record<string, string[]> };
  if (v.version === 1) {
    const cert = defaultCertification;
    return isCertProgress(v, cert) ? { version: 2, ...shared, certs: { [cert.id]: pickCert(v) } } : null;
  }
  if (v.version !== 2 || !object(v.certs)) return null;
  const certs: Record<string, CertProgress> = {};
  for (const [id, value] of Object.entries(v.certs)) {
    const cert = certificationById.get(id);
    // Keep records for unknown certifications untouched so newer backups survive a round trip through an older build.
    if (!cert) { if (object(value)) certs[id] = value as CertProgress; continue; }
    if (!isCertProgress(value, cert)) return null;
    certs[id] = pickCert(value);
  }
  return { version: 2, ...shared, certs };
}
function pickCert({ examDate, dailyMinutes, attempts, mocks, session }: CertProgress): CertProgress {
  return { examDate, dailyMinutes, attempts, mocks, session };
}