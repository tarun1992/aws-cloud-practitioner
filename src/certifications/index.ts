import { aifC01 } from './aif-c01';
import { clfC02 } from './clf-c02';
import type { Certification, PlannedCertification } from './types';

export type { Certification, ExamDomain, PlannedCertification, RevisionPlan, TaskStatement } from './types';

/** Live certifications. Add a new exam by creating a config file and listing it here. */
export const certifications: Certification[] = [clfC02, aifC01];
export const defaultCertification = clfC02;
export const certificationById = new Map(certifications.map((cert) => [cert.id, cert]));

export const plannedCertifications: PlannedCertification[] = [
  { code: 'SAA-C03', name: 'AWS Certified Solutions Architect – Associate', level: 'Associate', provider: 'AWS' },
  { code: 'DVA-C02', name: 'AWS Certified Developer – Associate', level: 'Associate', provider: 'AWS' },
];

/** Every certification that tests a lesson, with the lesson mapped to that exam's domain and task. */
export function examMappings(entryId: string) {
  return certifications.flatMap((cert) => cert.entries.filter((entry) => entry.id === entryId).map((entry) => ({ cert, entry })));
}
/** The certification whose question bank contains a comparison lab's practice questions. */
export function certificationForLab(labId: string) {
  return certifications.find((cert) => cert.questions.some((q) => q.id.startsWith(`${labId}-`)));
}