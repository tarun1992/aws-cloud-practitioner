import { byId } from './data/bank';
import { comparisons } from './data/comparisons';

/** Every in-app URL is built here so the URL scheme can change in one place. */
export const paths = {
  home: '/',
  services: '/services',
  concepts: '/concepts',
  memoryCity: '/memory-city',
  playground: '/playground',
  settings: '/settings',
  certifications: '/certifications',
  /** Lesson URL for a service or concept, e.g. /services/s3 or /concepts/shared-responsibility. */
  entry: (id: string) => `/${byId.get(id)?.kind === 'concept' ? 'concepts' : 'services'}/${id}`,
  compare: (id?: string) => (id ? `/compare/${compareSlug(id)}` : '/compare'),
  cert: (certId: string, sub = '') => `/certifications/${certId}${sub ? `/${sub}` : ''}`,
};

export const compareSlug = (id: string) => id.replace(/^lab-/, '');
export const comparisonBySlug = (slug: string | undefined) => comparisons.find((lab) => compareSlug(lab.id) === slug);

/** Resolves a config study link: "/..." is site-wide, anything else is relative to the certification hub. */
export const studyPath = (certId: string, path: string) => (path.startsWith('/') ? path : paths.cert(certId, path));
