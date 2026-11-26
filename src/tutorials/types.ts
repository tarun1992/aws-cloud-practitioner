/** Interactive, story-driven tutorials. Steps are data, so new tutorials need no new UI code. */

export type Tone = 'good' | 'warn' | 'bad';

export type Step =
  /** Story or explanation card. */
  | { kind: 'read'; title: string; body: string[]; emoji?: string; lessons?: string[] }
  /** Single or multiple choice; mark correct options with `correct: true`. */
  | { kind: 'quiz'; title: string; prompt: string; options: { label: string; why: string; correct?: boolean }[] }
  /** Put items in the right order (stored in correct order, shown shuffled). */
  | { kind: 'order'; title: string; prompt: string; items: string[]; explain: string }
  /** Assign each item to a bucket. */
  | { kind: 'sort'; title: string; prompt: string; buckets: string[]; items: { label: string; bucket: string; why: string }[] }
  /** Move a slider and watch the outcome change; each stop covers values up to `max`. */
  | { kind: 'slider'; title: string; prompt: string; label: string; min: number; max: number; step: number; initial: number;
      stops: { max: number; title: string; text: string; tone: Tone }[] }
  /** Switch controls on and off; segments disappear when a control that blocks them is on. */
  | { kind: 'toggles'; title: string; prompt: string; toggles: { id: string; label: string; description: string }[];
      segments: { text: string; blockedBy?: string; replacement?: string }[] }
  /** Custom interactive widgets. */
  | { kind: 'widget'; title: string; prompt: string; widget: 'confusion-matrix' | 'token-cost' | 'embedding-map' };

export type Chapter = {
  /** URL slug. */
  id: string;
  title: string;
  emoji: string;
  /** Exam tasks this chapter teaches, e.g. ['1.1', '1.2']. */
  tasks: string[];
  summary: string;
  badge: string;
  steps: Step[];
  /** Knowledge-base lessons to study next. */
  lessons: string[];
};

export type Tutorial = {
  slug: string;
  title: string;
  description: string;
  /** Certification this tutorial prepares for. */
  certId: string;
  intro: string[];
  chapters: Chapter[];
};
