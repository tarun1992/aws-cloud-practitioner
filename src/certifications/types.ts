import type { MockBlueprint } from '../data/bank';
import type { Domain, Entry, Question } from '../data/schema';

export type TaskStatement = { id: string; title: string };
export type ExamDomain = { id: Domain; title: string; weight: number; glyph: string; summary: string; tasks: TaskStatement[] };

/** A study link: paths starting with "/" are site-wide, anything else is relative to the certification hub. */
export type StudyLink = [label: string, path: string];
export type RevisionPlan = { minutes: number; title: string; blocks: [time: string, ...StudyLink][] };

export type Certification = {
  /** URL slug, e.g. "clf-c02" -> /certifications/clf-c02/ */
  id: string;
  code: string;
  provider: 'AWS';
  name: string;
  shortName: string;
  level: 'Foundational' | 'Associate' | 'Professional' | 'Specialty';
  /** One-paragraph pitch used on the hub page, cards and meta descriptions. */
  summary: string;
  exam: { questions: number; minutes: number; passingScore: string; cost: string; format: string };
  guideUrl: string;
  guideVersion: string;
  taskUrl: (task: string) => string;
  domains: ExamDomain[];
  mock: MockBlueprint;
  revisionPlans: RevisionPlan[];
  cheatSheetTopics: Record<Domain, string[]>;
  /** Lessons and questions mapped to this certification's task outline. */
  entries: Entry[];
  questions: Question[];
  /** Learning-game modes that don't fit this exam (e.g. CLF-specific architecture builds). */
  excludedGames?: string[];
  /** Interactive tutorials (by slug) featured on this certification's hub. */
  tutorials?: string[];
};

/** A certification on the roadmap: listed on the home page, without a hub yet. */
export type PlannedCertification = Pick<Certification, 'code' | 'name' | 'level' | 'provider'>;
