import { describe, expect, it } from 'vitest';
import { certifications } from './certifications';
import { clfC02 } from './certifications/clf-c02';
import { byId, catalogue, isCorrect, makeExamForms, questions, services } from './data/bank';
import { comparisons } from './data/comparisons';
import {
  daysUntil, freshCert, freshStore, isMastered, makeAttempt, mergeInto, rateCard, readProgress, stats, studyOrder, viewOf, weaknesses,
} from './progress';

describe('content and mock blueprint', () => {
  it('covers the 19 task statements, all listed services, and at least 300 unique practice questions', () => {
    expect(services).toHaveLength(111);
    expect(new Set(catalogue.map((entry) => entry.id)).size).toBe(catalogue.length);
    expect(questions.length).toBeGreaterThanOrEqual(300);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(new Set(questions.map((q) => q.prompt.toLowerCase().replace(/[\W\s]+/gu, ''))).size).toBe(questions.length);
    expect(new Set(questions.map((q) => q.task)).size).toBe(19);
    expect(questions.filter((q) => q.correct.length > 1).length).toBeGreaterThan(10);
  });
  it('validates option counts, answer keys, rationales and recall links', () => {
    for (const q of questions) {
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(q.correct.length > 1 ? 5 : 4);
      expect(q.correct.every((i) => q.options[i]), q.id).toBe(true);
      expect(new Set(q.options.map((o) => o.label)).size, q.id).toBe(q.options.length);
      expect(q.options.every((o) => o.why.trim().length > 8), q.id).toBe(true);
      if (q.id.startsWith('recall-')) expect(byId.has(q.id.slice(7)), q.id).toBe(true);
    }
  });
  it('has choices and at least three questions for every comparison', () => {
    expect(comparisons.length).toBeGreaterThanOrEqual(23);
    for (const lab of comparisons) {
      expect(lab.choices.every((id) => byId.has(id)), lab.id).toBe(true);
      expect(questions.filter((q) => q.id.startsWith(`${lab.id}-`)).length, lab.id).toBeGreaterThanOrEqual(3);
    }
  });
  it('has four disjoint 65-item mocks with weighted scored questions', () => {
    const forms = makeExamForms(clfC02.questions, clfC02.mock);
    expect(forms).toHaveLength(4);
    expect(new Set(forms.flat().map((item) => item.question.id)).size).toBe(260);
    for (const form of forms) {
      expect(form).toHaveLength(65);
      expect(form.filter((item) => !item.scored)).toHaveLength(15);
      expect([1, 2, 3, 4].map((domain) => form.filter((item) => item.scored && item.question.domain === domain).length)).toEqual([12, 15, 17, 6]);
    }
  });
  it('requires an exact set for multiple response', () => {
    const q = questions.find((item) => item.correct.length > 1)!;
    expect(isCorrect(q, [])).toBe(false);
    expect(isCorrect(q, [q.correct[0]])).toBe(false);
    expect(isCorrect(q, [...q.correct].reverse())).toBe(true);
    expect(isCorrect(q, [...q.correct, q.options.findIndex((_, i) => !q.correct.includes(i))])).toBe(false);
  });
});

describe('certification configs', () => {
  it('weights domains to 100%, fills the mock quota, and only references real lessons', () => {
    for (const cert of certifications) {
      expect(cert.domains.reduce((sum, d) => sum + d.weight, 0), cert.id).toBe(100);
      expect(Object.values(cert.mock.quota).reduce((a, b) => a + b, 0), cert.id).toBe(cert.mock.scored);
      expect(Object.values(cert.cheatSheetTopics).flat().filter((id) => !byId.has(id)), cert.id).toEqual([]);
    }
  });
});

describe('progress and revision', () => {
  it('returns a calendar countdown and rejects malformed backups', () => {
    expect(daysUntil('2026-11-30', new Date(2026, 10, 26, 19))).toBe(4);
    const valid = { ...freshStore(), certs: { [clfC02.id]: freshCert() } };
    expect(readProgress(valid)).toEqual(valid);
    expect(readProgress({ ...valid, certs: { [clfC02.id]: { ...freshCert(), examDate: '2026-02-31' } } })).toBeNull();
    expect(readProgress({ ...valid, certs: { [clfC02.id]: { ...freshCert(), session: { form: 9, index: 0, endsAt: 0, answers: {}, flags: [] } } } })).toBeNull();
    expect(readProgress({ ...valid, cards: { s3: { rating: 'invented', level: 4, due: 0 } } })).toBeNull();
  });
  it('upgrades single-exam v1 progress into the CLF-C02 record and keeps shared learning', () => {
    const { theme, focus, bookmarks, cards } = freshStore();
    const v1 = { version: 1, theme, focus, studied: ['s3'], bookmarks, cards, examDate: '2026-12-01', dailyMinutes: 60, attempts: [], mocks: [], session: null };
    expect(readProgress(v1)).toEqual({ version: 2, theme, focus, studied: ['s3'], bookmarks, cards: { ...cards },
      certs: { [clfC02.id]: { examDate: '2026-12-01', dailyMinutes: 60, attempts: [], mocks: [], session: null } } });
  });
  it('keeps exam progress separate per certification while sharing studied lessons', () => {
    const view = viewOf(freshStore(), 'clf-c02');
    const stored = mergeInto(freshStore(), 'clf-c02', { ...view, studied: ['ec2'], examDate: '2027-01-15' });
    expect(viewOf(stored, 'clf-c02').examDate).toBe('2027-01-15');
    expect(viewOf(stored, 'future-exam').studied).toEqual(['ec2']);
    expect(viewOf(stored, 'future-exam').examDate).not.toBe('2027-01-15');
  });
  it('prioritizes failed recalls and caps mastered-card intervals near the exam', () => {
    const now = new Date(2026, 10, 29, 12).getTime();
    const first = rateCard(undefined, 'know', '2026-11-30', now);
    const second = rateCard(first, 'know', '2026-11-30', now);
    const lapse = rateCard(second, 'again', '2026-11-30', now);
    expect(isMastered(first)).toBe(false);
    expect(isMastered(second)).toBe(true);
    expect(isMastered(lapse)).toBe(false);
    expect(lapse.due).toBeLessThan(second.due);
    expect(second.due - now).toBeLessThanOrEqual(43_200_000);
  });
  it('weights by syllabus and performance, and only rewards correct unique items', () => {
    const question = questions.find((q) => q.domain === 2)!;
    const miss = makeAttempt(question, false, 'practice', 1);
    const hit = makeAttempt(question, true, 'practice', 2);
    expect(studyOrder([], clfC02.domains).slice(0, 2).map((d) => d.id)).toEqual([3, 2]);
    expect(weaknesses([miss])[0].misses).toBe(1);
    expect(weaknesses([miss, hit])).toEqual([]);
    expect(stats([miss, hit, hit])).toMatchObject({ correct: 2, count: 3, streak: 2, xp: 10 });
  });
});
