import { aifComparisons, aifEntries } from "./aif";
import { appliedQuestions } from "./applied";
import { clfComparisons, comparisonQuestions } from "./comparisons";
import { concepts as clfConcepts } from "./concepts";
import { services as clfServices } from "./services";
import type { Domain, Entry, Question, Task } from "./schema";

/** Lessons authored against the CLF-C02 outline. */
export const clfEntries = [...clfConcepts, ...clfServices];
/** The shared AWS knowledge base: every lesson from every certification, once. */
export const catalogue = [...clfEntries, ...aifEntries];
export const byId = new Map(catalogue.map((entry) => [entry.id, entry]));
export const concepts = catalogue.filter((entry) => entry.kind === "concept");
export const services = catalogue.filter((entry) => entry.kind === "service");
export const comparisons = [...clfComparisons, ...aifComparisons];
export const categories = [
  ...new Set(catalogue.map((entry) => entry.category)),
].sort();

/** Re-maps shared lessons onto another certification's task outline, e.g. reuse "comprehend" as AIF-C01 task 1.2. */
export function mapToTasks(mapping: Record<Task, string[]>): Entry[] {
  return Object.entries(mapping).flatMap(([task, ids]) => ids.map((id) => {
    const entry = byId.get(id);
    if (!entry) throw new Error(`Unknown lesson in task mapping: ${id}`);
    return { ...entry, task: task as Task, domain: Number(task.split(".")[0]) as Domain };
  }));
}
export function shuffled<T>(
  values: readonly T[],
  seed = Math.floor(Math.random() * 2 ** 32),
) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function seedOf(value: string) {
  return Array.from(value).reduce(
    (seed, char) => (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0,
    0,
  );
}

export function alternates(entry: Entry, pool: readonly Entry[], count = 3) {
  const related = entry.similar.flatMap((id) => {
    const other = byId.get(id);
    return other && other.id !== entry.id ? [other] : [];
  });
  const nearby = pool.filter(
    (other) =>
      other.id !== entry.id &&
      other.category === entry.category &&
      other.kind === entry.kind,
  );
  const sameDomain = pool.filter(
    (other) =>
      other.id !== entry.id &&
      other.domain === entry.domain &&
      other.kind === entry.kind,
  );
  return [
    ...new Set([
      ...related,
      ...shuffled(nearby, seedOf(entry.id)),
      ...shuffled(sameDomain, seedOf(entry.id)),
    ]),
  ].slice(0, count);
}

export function scenarioFor(entry: Entry, pool: readonly Entry[]): Question {
  const options = shuffled(
    [entry, ...alternates(entry, pool)],
    seedOf(entry.id + "options"),
  );
  return {
    id: `recall-${entry.id}`,
    domain: entry.domain,
    task: entry.task,
    topic: entry.name,
    difficulty: "Core",
    related: [entry.id],
    prompt: `${entry.scenario.replace(/[.?!]+$/, "")}. Which option best matches this requirement?`,
    options: options.map((item) => ({
      label: item.name,
      why:
        item.id === entry.id
          ? `${entry.definition} ${entry.detail}`
          : `${item.definition} That is a different requirement from the one described.`,
    })),
    correct: [options.indexOf(entry)],
    clues: entry.keywords,
    mnemonic: entry.mnemonic,
  };
}

function permute(q: Question): Question {
  const order = shuffled(
    q.options.map((_, i) => i),
    seedOf(q.id),
  );
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correct: order.flatMap((i, n) => (q.correct.includes(i) ? [n] : [])),
  };
}

/** A certification's question bank: one recall scenario per lesson (distractors from the same lessons) plus authored questions. */
export function buildQuestions(entries: readonly Entry[], authoredQuestions: readonly Question[]) {
  return [...entries.map((entry) => scenarioFor(entry, entries)), ...authoredQuestions.map(permute)];
}

export const clfQuestions = buildQuestions(clfEntries, [...appliedQuestions, ...comparisonQuestions]);
export function isCorrect(question: Question, selections: readonly number[]) {
  const unique = new Set(selections);
  return (
    unique.size === question.correct.length &&
    question.correct.every((i) => unique.has(i))
  );
}

/** Exam-format rules for building mock forms; each certification supplies its own. */
export type MockBlueprint = { forms: number; scored: number; unscored: number; minutes: number; quota: Record<Domain, number> };
export type ExamItem = { question: Question; scored: boolean };
export function makeExamForms(bank: readonly Question[], blueprint: MockBlueprint) {
  const domainIds = Object.keys(blueprint.quota).map(Number);
  const pools = domainIds.map((domain) =>
    shuffled(
      bank.filter((q) => q.domain === domain && q.difficulty !== "Core"),
      350 + domain,
    ).concat(
      shuffled(
        bank.filter((q) => q.domain === domain && q.difficulty === "Core"),
        710 + domain,
      ),
    ),
  );
  const forms: ExamItem[][] = Array.from({ length: blueprint.forms }, () => []);
  for (const form of forms) {
    pools.forEach((pool, i) => {
      form.push(
        ...pool
          .splice(0, blueprint.quota[domainIds[i]])
          .map((question) => ({ question, scored: true })),
      );
    });
    if (form.length !== blueprint.scored)
      throw new Error("Insufficient questions for scored mock blueprint.");
  }
  const reserve = shuffled(pools.flat(), 26065);
  return forms.map((form, i) => {
    const pilot = reserve.splice(0, blueprint.unscored);
    if (pilot.length !== blueprint.unscored)
      throw new Error("Insufficient questions for unscored mock blueprint.");
    return shuffled(
      [...form, ...pilot.map((question) => ({ question, scored: false }))],
      9020 + i,
    );
  });
}