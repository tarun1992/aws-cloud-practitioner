import { d1Entries, d1Labs, d1Questions } from './d1';
import { d2Entries, d2Labs, d2Questions } from './d2';
import { d3Entries, d3Labs, d3Questions } from './d3';
import { d4Entries, d4Labs, d4Questions } from './d4';
import { d5Entries, d5Labs, d5Questions } from './d5';

/** New lessons authored against the AIF-C01 outline (shared CLF lessons are re-mapped in the certification config). */
export const aifEntries = [...d1Entries, ...d2Entries, ...d3Entries, ...d4Entries, ...d5Entries];
const labs = [d1Labs, d2Labs, d3Labs, d4Labs, d5Labs];
export const aifComparisons = labs.flatMap((lab) => lab.comparisons);
/** Authored applied and comparison-lab questions for AIF-C01. */
export const aifAuthoredQuestions = [d1Questions, d2Questions, d3Questions, d4Questions, d5Questions, ...labs.map((lab) => lab.questions)].flat();