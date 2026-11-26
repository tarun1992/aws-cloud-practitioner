import { byId, comparisons } from './data/bank';

/** Every in-app URL is built here so the URL scheme can change in one place. */
export const paths = {
  home: '/',
  services: '/aws/services',
  concepts: '/concepts',
  memoryCity: '/memory-city',
  playground: '/playground',
  settings: '/settings',
  certifications: '/certifications',
  tutorials: '/tutorials',
  tutorial: (slug: string, chapter?: string) => `/tutorials/${slug}${chapter ? `/${chapter}` : ''}`,
  /** Lesson URL: provider-scoped for services (/aws/services/s3), shared for concepts (/concepts/rag). */
  entry: (id: string) => (byId.get(id)?.kind === 'concept' ? `/concepts/${id}` : `/aws/services/${id}`),
  compare: (id?: string) => (id ? `/compare/${compareSlug(id)}` : '/compare'),
  cert: (certId: string, sub = '') => `/certifications/${certId}${sub ? `/${sub}` : ''}`,
};

export const compareSlug = (id: string) => id.replace(/^lab-/, '');
export const comparisonBySlug = (slug: string | undefined) => comparisons.find((lab) => compareSlug(lab.id) === slug);

/** Resolves a config study link: "/..." is site-wide, anything else is relative to the certification hub. */
export const studyPath = (certId: string, path: string) => (path.startsWith('/') ? path : paths.cert(certId, path));
