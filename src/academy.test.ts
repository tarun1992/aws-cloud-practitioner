import { describe, expect, it } from 'vitest';
import { certifications } from './certifications';
import { tutorials } from './tutorials';
import { clfC02 } from './certifications/clf-c02';
import { byId, catalogue, comparisons, isCorrect, makeExamForms } from './data/bank';
import {
  daysUntil, freshCert, freshStore, isMastered, makeAttempt, mergeInto, rateCard, readProgress, stats, studyOrder, viewOf, weaknesses,
} from './progress';

describe('knowledge base', () => {
  it('has unique lesson ids, complete CLF in-scope services, and valid look-alike links', () => {
    expect(new Set(catalogue.map((entry) => entry.id)).size).toBe(catalogue.length);
    expect(clfC02.entries.filter((entry) => entry.kind === 'service')).toHaveLength(111);
    for (const entry of catalogue) {
      expect(entry.similar.filter((id) => !byId.has(id)), entry.id).toEqual([]);
      expect(entry.url, entry.id).toMatch(/^https:\/\//);
    }
  });
  it('has choices for every comparison', () => {
    expect(comparisons.length).toBeGreaterThanOrEqual(23);
    for (const lab of comparisons) expect(lab.choices.every((id) => byId.has(id)), lab.id).toBe(true);
  });
});

describe.each(certifications.map((cert) => [cert.code, cert] as const))('%s content', (_, cert) => {
  const { questions } = cert;
  it('covers every task statement with lessons and questions, without duplicates', () => {
    const tasks = cert.domains.flatMap((d) => d.tasks.map((t) => t.id));
    expect(new Set(cert.entries.map((e) => e.id)).size, 'duplicate lesson ids').toBe(cert.entries.length);
    expect(tasks.filter((task) => !cert.entries.some((e) => e.task === task)), 'tasks without lessons').toEqual([]);
    expect(tasks.filter((task) => questions.filter((q) => q.task === task).length < 5), 'tasks with < 5 questions').toEqual([]);
    expect([...new Set([...cert.entries.map((e) => e.task), ...questions.map((q) => q.task)])].filter((t) => !tasks.includes(t)), 'unknown tasks').toEqual([]);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    const prompts = questions.map((q) => q.prompt.toLowerCase().replace(/[\W\s]+/gu, ''));
    expect(prompts.filter((p, i) => prompts.indexOf(p) !== i), 'duplicate prompts').toEqual([]);
    expect(questions.filter((q) => q.correct.length > 1).length).toBeGreaterThan(10);
  });
  it('validates option counts, answer keys, rationales and links', () => {
    for (const q of questions) {
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(q.correct.length > 1 ? 5 : 4);
      expect(q.correct.every((i) => q.options[i]), q.id).toBe(true);
      expect(new Set(q.options.map((o) => o.label)).size, q.id).toBe(q.options.length);
      expect(q.options.every((o) => o.why.trim().length > 8), q.id).toBe(true);
      expect(q.related.filter((id) => !byId.has(id)), q.id).toEqual([]);
      if (q.id.startsWith('recall-')) expect(cert.entries.some((e) => `recall-${e.id}` === q.id), q.id).toBe(true);
    }
  });
  it('builds disjoint, domain-weighted mock exams', () => {
    const forms = makeExamForms(questions, cert.mock);
    const size = cert.mock.scored + cert.mock.unscored;
    expect(forms).toHaveLength(cert.mock.forms);
    expect(new Set(forms.flat().map((item) => item.question.id)).size).toBe(size * cert.mock.forms);
    for (const form of forms) {
      expect(form).toHaveLength(size);
      expect(cert.domains.map((d) => form.filter((item) => item.scored && item.question.domain === d.id).length))
        .toEqual(cert.domains.map((d) => cert.mock.quota[d.id]));
    }
  });
  it('gives every comparison lab in this exam at least three questions', () => {
    const labIds = new Set(questions.map((q) => q.id.match(/^(lab-[a-z0-9-]+)-\d+$/)?.[1]).filter(Boolean));
    for (const id of labIds) expect(questions.filter((q) => q.id.startsWith(`${id}-`)).length, id).toBeGreaterThanOrEqual(3);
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

describe('tutorials', () => {
  it('link to real lessons and to tasks of their certification', () => {
    for (const tutorial of tutorials) {
      const cert = certifications.find((c) => c.id === tutorial.certId)!;
      expect(cert, tutorial.slug).toBeTruthy();
      const tasks = cert.domains.flatMap((d) => d.tasks.map((t) => t.id));
      expect(new Set(tutorial.chapters.map((c) => c.id)).size).toBe(tutorial.chapters.length);
      for (const chapter of tutorial.chapters) {
        expect(chapter.lessons.filter((id) => !byId.has(id)), chapter.id).toEqual([]);
        expect(chapter.tasks.filter((t) => !tasks.includes(t)), chapter.id).toEqual([]);
        for (const step of chapter.steps) {
          if (step.kind === 'quiz') expect(step.options.some((o) => o.correct), step.title).toBe(true);
          if (step.kind === 'sort') expect(step.items.every((i) => step.buckets.includes(i.bucket)), step.title).toBe(true);
          if (step.kind === 'slider') expect(step.stops.at(-1)!.max, step.title).toBeGreaterThanOrEqual(step.max);
        }
      }
      expect([...new Set(tutorial.chapters.flatMap((c) => c.tasks))].sort(), 'tutorial covers every task').toEqual([...tasks].sort());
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
    expect(readProgress(v1)).toEqual({ version: 2, theme, focus, studied: ['s3'], bookmarks, cards: { ...cards }, tutorials: {},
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
    const question = clfC02.questions.find((q) => q.domain === 2)!;
    const miss = makeAttempt(question, false, 'practice', 1);
    const hit = makeAttempt(question, true, 'practice', 2);
    expect(studyOrder([], clfC02.domains).slice(0, 2).map((d) => d.id)).toEqual([3, 2]);
    expect(weaknesses([miss])[0].misses).toBe(1);
    expect(weaknesses([miss, hit])).toEqual([]);
    expect(stats([miss, hit, hit])).toMatchObject({ correct: 2, count: 3, streak: 2, xp: 10 });
  });
});
