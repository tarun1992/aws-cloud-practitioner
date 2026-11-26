import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { byId } from './data/bank';
import { comparisons } from './data/comparisons';
import { domains } from './data/schema';

export type PageMeta = { title: string; description: string; noindex?: boolean; schema?: Record<string, unknown> };

const brand = 'AWS Cloud Practitioner (CLF-C02) Free Study Guide';
const fallback = 'Free, interactive AWS Certified Cloud Practitioner (CLF-C02) prep: visual lessons, service comparisons, flashcards, practice questions and mock exams. No sign-up.';

const pages: Record<string, Omit<PageMeta, 'schema'>> = {
  '/': { title: brand, description: fallback },
  '/planner': { title: 'CLF-C02 Study Planner – Free AWS Cloud Practitioner Schedule', description: 'Plan your AWS Cloud Practitioner exam preparation by date and domain weight, with daily lesson and review targets.' },
  '/services': { title: 'AWS Service Encyclopedia for Cloud Practitioner (CLF-C02)', description: 'Every AWS service on the CLF-C02 exam explained in plain language, with analogies, mnemonics, exam clue words and look-alike services.' },
  '/city': { title: 'AWS Memory City – Visual Way to Remember AWS Services', description: 'Learn AWS services as buildings in a city: storage warehouses, security checkpoints and migration airports. Hide labels to test recall.' },
  '/playground': { title: 'AWS Architecture Playground – Interactive Cloud Simulations', description: 'Build simple AWS architectures and see how compute, storage, networking and security services fit together for the CLF-C02 exam.' },
  '/comparisons': { title: 'AWS Service Comparisons – EC2 vs Lambda, S3 vs EBS and More', description: 'Side-by-side comparisons of commonly confused AWS services, with decision signals and practice questions for the Cloud Practitioner exam.' },
  '/flashcards': { title: 'Free AWS Cloud Practitioner Flashcards (CLF-C02)', description: 'Spaced-repetition flashcards for every CLF-C02 service and concept. Progress is saved in your browser.' },
  '/games': { title: 'AWS Learning Games – Practise CLF-C02 Services Interactively', description: 'Matching and recall games that help you tell AWS services apart before the Cloud Practitioner exam.' },
  '/practice': { title: 'Free AWS Cloud Practitioner Practice Questions (CLF-C02)', description: 'Scenario-based CLF-C02 practice questions with explanations for every answer option, filterable by domain and task.' },
  '/mocks': { title: 'Free AWS Cloud Practitioner Mock Exams (CLF-C02)', description: 'Timed mock exams modelled on the CLF-C02 format, with scoring by domain and a review of every answer.' },
  '/revision': { title: 'AWS Cloud Practitioner Rapid Revision Notes', description: 'Last-minute CLF-C02 revision: key definitions, mnemonics and service distinctions on one page.' },
  '/cheat-sheets': { title: 'AWS Cloud Practitioner Cheat Sheets (Printable, CLF-C02)', description: 'Printable CLF-C02 cheat sheets covering cloud concepts, security, core services, pricing and support plans.' },
  '/weak': { title: 'My Weak Topics – CLF-C02 Study Space', description: fallback, noindex: true },
  '/settings': { title: 'Settings – CLF-C02 Study Space', description: fallback, noindex: true },
};

const clip = (text: string, max = 158) => text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;

export function metaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (pages[path]) return pages[path];
  const [, section, id] = path.split('/');
  if (section === 'domain') {
    const d = domains.find((item) => String(item.id) === id);
    if (d) return {
      title: `CLF-C02 Domain ${d.id}: ${d.title} (${d.weight}%) – Free Study Notes`,
      description: `Study every task in AWS Cloud Practitioner Domain ${d.id}, ${d.title}, which is ${d.weight}% of scored exam content. Visual lessons and practice.`,
    };
  }
  if (section === 'learn') {
    const entry = byId.get(id);
    if (entry) return {
      title: `${entry.name} Explained – AWS Cloud Practitioner (CLF-C02)`,
      description: clip(`${entry.name}: ${entry.definition} ${entry.analogy}`),
      schema: {
        '@context': 'https://schema.org', '@type': 'LearningResource', name: `${entry.name} for AWS Cloud Practitioner`,
        description: entry.definition, learningResourceType: 'Lesson', educationalLevel: 'Beginner', isAccessibleForFree: true,
        teaches: entry.name, keywords: entry.keywords.join(', '), inLanguage: 'en',
        educationalAlignment: { '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: `AWS Certified Cloud Practitioner CLF-C02 Task ${entry.task}` },
      },
    };
  }
  if (section === 'comparisons' && id) {
    const lab = comparisons.find((item) => item.id === id);
    if (lab) return { title: `${lab.title} – Differences for CLF-C02`, description: clip(`${lab.title}: when to choose each. ${lab.mnemonic}`) };
  }
  return { title: `Page not found – ${brand}`, description: fallback, noindex: true };
}

function upsert(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) { element = create(); document.head.append(element); }
  element.setAttribute(attr, value);
}
const tag = (name: string, attrs: Record<string, string>) => () => Object.assign(document.createElement(name), attrs);

// Absolute site URL baked in at build time so prerendered pages carry the public canonical URL.
const site = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '');

export function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    const root = site ?? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/+$/, '')}`;
    const url = pathname === '/' ? `${root}/` : `${root}${pathname.replace(/\/+$/, '')}/`;
    document.title = meta.title;
    upsert('meta[name="description"]', tag('meta', { name: 'description' }), 'content', meta.description);
    upsert('meta[name="robots"]', tag('meta', { name: 'robots' }), 'content', meta.noindex ? 'noindex, follow' : 'index, follow');
    upsert('link[rel="canonical"]', tag('link', { rel: 'canonical' }), 'href', url);
    upsert('meta[property="og:title"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m; }, 'content', meta.title);
    upsert('meta[property="og:description"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m; }, 'content', meta.description);
    upsert('meta[property="og:url"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m; }, 'content', url);
    document.getElementById('page-schema')?.remove();
    if (meta.schema) document.head.append(Object.assign(document.createElement('script'), { id: 'page-schema', type: 'application/ld+json', text: JSON.stringify(meta.schema) }));
  }, [pathname]);
  return null;
}
