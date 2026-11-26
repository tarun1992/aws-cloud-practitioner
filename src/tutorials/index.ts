import { genaiCafe } from './genai-cafe';
import type { Tutorial } from './types';

export type { Chapter, Step, Tutorial } from './types';

/** Published interactive tutorials. Add one by writing a Tutorial data file and listing it here. */
export const tutorials: Tutorial[] = [genaiCafe];
export const tutorialBySlug = (slug: string) => tutorials.find((t) => t.slug === slug);