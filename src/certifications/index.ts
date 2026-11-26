import { clfC02 } from './clf-c02';
import type { Certification, PlannedCertification } from './types';

export type { Certification, ExamDomain, PlannedCertification, RevisionPlan } from './types';

/** Live certifications. Add a new exam by creating a config file and listing it here. */
export const certifications: Certification[] = [clfC02];
export const defaultCertification = clfC02;
export const certificationById = new Map(certifications.map((cert) => [cert.id, cert]));

export const plannedCertifications: PlannedCertification[] = [
  { code: 'AIF-C01', name: 'AWS Certified AI Practitioner', level: 'Foundational', provider: 'AWS' },
  { code: 'SAA-C03', name: 'AWS Certified Solutions Architect – Associate', level: 'Associate', provider: 'AWS' },
  { code: 'DVA-C02', name: 'AWS Certified Developer – Associate', level: 'Associate', provider: 'AWS' },
];
