import { domains, type Domain, type Question } from './data/schema';

export const KEY = 'aws-visual-academy-v1';
export const DAY = 86_400_000;
export type Rating = 'know' | 'unsure' | 'again';
export type Card = { due: number; level: number; rating: Rating };
export type Attempt = { id: string; task: string; topic: string; domain: Domain; ok: boolean; at: number; source: 'practice' | 'mock' | 'game' };
export type MockResult = {
  form: number; at: number; score: number; answers: Record<string, number[]>;
  domains: Record<Domain, { correct: number; total: number }>; flags: string[];
};
export type Session = { form: number; endsAt: number; index: number; answers: Record<string, number[]>; flags: string[] };
export type Progress = {
  version: 1; examDate: string; dailyMinutes: number; theme: 'light' | 'dark'; focus: boolean;
  studied: string[]; bookmarks: string[]; cards: Record<string, Card>; attempts: Attempt[]; mocks: MockResult[]; session: Session | null;
};
export const fresh = (): Progress => ({
  version: 1, examDate: '2026-11-30', dailyMinutes: 120, theme: 'dark', focus: false, studied: [],
  bookmarks: [], cards: {}, attempts: [], mocks: [], session: null,
});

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
export function studyOrder(attempts: readonly Attempt[]) {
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
function isMock(v: unknown) {
  if (!object(v) || !object(v.domains)) return false;
  const counts = v.domains;
  return range(v.form, 0, 3) && time(v.at) && range(v.score, 0, 50) && isAnswers(v.answers) && strings(v.flags)
    && domains.every(({ id }) => { const d = counts[id]; return object(d) && range(d.total, 0, 50) && range(d.correct, 0, d.total); });
}
function isSession(v: unknown) {
  return v === null || (object(v) && range(v.form, 0, 3) && time(v.endsAt) && range(v.index, 0, 64) && isAnswers(v.answers) && strings(v.flags));
}
export function isProgress(v: unknown): v is Progress {
  return object(v) && v.version === 1 && validDate(v.examDate) && range(v.dailyMinutes, 15, 720)
    && (v.theme === 'light' || v.theme === 'dark') && typeof v.focus === 'boolean' && strings(v.studied) && strings(v.bookmarks)
    && object(v.cards) && Object.values(v.cards).every((card) => object(card) && time(card.due) && range(card.level, 0, 4)
      && (card.rating === 'know' || card.rating === 'unsure' || card.rating === 'again'))
    && Array.isArray(v.attempts) && v.attempts.every((a) => object(a) && typeof a.id === 'string' && typeof a.task === 'string'
      && typeof a.topic === 'string' && range(a.domain, 1, 4) && typeof a.ok === 'boolean' && time(a.at)
      && (a.source === 'practice' || a.source === 'mock' || a.source === 'game'))
    && Array.isArray(v.mocks) && v.mocks.every(isMock) && isSession(v.session);
}
