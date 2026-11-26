import { describe, expect, it } from 'vitest';
import { byId, catalogue, examForms, isCorrect, questions, services } from './data/bank';
import { comparisons } from './data/comparisons';
import { daysUntil, fresh, isMastered, isProgress, makeAttempt, rateCard, stats, studyOrder, weaknesses } from './progress';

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
    const forms = examForms();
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

describe('progress and revision', () => {
  it('returns a calendar countdown and rejects malformed backups', () => {
    expect(daysUntil('2026-11-30', new Date(2026, 10, 26, 19))).toBe(4);
    expect(isProgress(fresh())).toBe(true);
    expect(isProgress({ ...fresh(), examDate: '2026-02-31' })).toBe(false);
    expect(isProgress({ ...fresh(), session: { form: 9, index: 0, endsAt: 0, answers: {}, flags: [] } })).toBe(false);
    expect(isProgress({ ...fresh(), cards: { s3: { rating: 'invented', level: 4, due: 0 } } })).toBe(false);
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
    expect(studyOrder([]).slice(0, 2).map((d) => d.id)).toEqual([3, 2]);
    expect(weaknesses([miss])[0].misses).toBe(1);
    expect(weaknesses([miss, hit])).toEqual([]);
    expect(stats([miss, hit, hit])).toMatchObject({ correct: 2, count: 3, streak: 2, xp: 10 });
  });
});
