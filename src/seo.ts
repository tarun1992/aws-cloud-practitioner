import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { certificationById, certifications, examMappings, type Certification } from './certifications';
import { byId, comparisons, concepts, services } from './data/bank';
import { comparisonBySlug, paths } from './paths';
import { site } from './site';
import { tutorialBySlug, tutorials } from './tutorials';

export type Crumb = { name: string; path: string };
export type PageMeta = { title: string; description: string; crumbs: Crumb[]; noindex?: boolean; schema?: Record<string, unknown>[] };

const clip = (text: string, max = 158) => text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
const titled = (title: string) => `${title} | ${site.name}`;
const home: Crumb = { name: 'Home', path: paths.home };
const certsCrumb: Crumb = { name: 'Certifications', path: paths.certifications };

/** Absolute URL for an in-app path; canonical URLs always end with "/" to match the prerendered folders. */
export function absolute(path: string, origin = site.url ?? '') {
  const clean = path.replace(/\/+$/, '');
  return `${origin}${clean}/`;
}

const organization = { '@type': 'Organization', name: site.name, url: absolute('/') };

function courseSchema(cert: Certification) {
  return {
    '@type': 'Course', name: `${cert.name} (${cert.code}) – free study guide`, description: cert.summary,
    url: absolute(paths.cert(cert.id)), provider: organization, isAccessibleForFree: true, inLanguage: 'en',
    educationalLevel: cert.level === 'Foundational' ? 'Beginner' : 'Intermediate',
    teaches: cert.domains.map((d) => d.title),
    educationalCredentialAwarded: cert.name,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', category: 'Free' },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT20H' },
  };
}

const certPages: Record<string, (c: Certification) => { name: string; title: string; description: string; noindex?: boolean }> = {
  planner: (c) => ({ name: 'Study planner', title: `${c.code} Study Planner – Free ${c.shortName} Schedule`, description: `Plan your ${c.name} preparation by exam date and domain weight, with daily lesson and review targets.` }),
  practice: (c) => ({ name: 'Practice questions', title: `Free ${c.shortName} Practice Questions (${c.code})`, description: `${c.questions.length}+ scenario-based ${c.code} practice questions with an explanation for every answer option, filterable by exam domain.` }),
  mocks: (c) => ({ name: 'Mock exams', title: `Free ${c.shortName} Mock Exams (${c.code})`, description: `${c.mock.forms} timed ${c.code} mock exams in the real format: ${c.mock.scored + c.mock.unscored} questions in ${c.mock.minutes} minutes, scored by domain with a review of every answer.` }),
  flashcards: (c) => ({ name: 'Flashcards', title: `Free ${c.shortName} Flashcards (${c.code})`, description: `Spaced-repetition flashcards for every ${c.code} service and concept. Progress is saved in your browser.` }),
  games: (c) => ({ name: 'Learning games', title: `${c.shortName} Learning Games (${c.code})`, description: `Matching and recall games that help you tell AWS services apart before the ${c.code} exam.` }),
  revision: (c) => ({ name: 'Rapid revision', title: `${c.shortName} Rapid Revision Notes (${c.code})`, description: `Last-minute ${c.code} revision: key definitions, exam keywords, mnemonics and service distinctions on one page.` }),
  'cheat-sheets': (c) => ({ name: 'Cheat sheets', title: `${c.shortName} Cheat Sheets – Printable (${c.code})`, description: `Printable one-page ${c.code} cheat sheets for each exam domain: definitions, memory tricks, clue words and look-alikes.` }),
  weak: (c) => ({ name: 'Weak topics', title: `My Weak Topics – ${c.code}`, description: c.summary, noindex: true }),
};

function certMeta(cert: Certification, rest: string[]): PageMeta | null {
  const hub: Crumb = { name: cert.code, path: paths.cert(cert.id) };
  const [section, id] = rest;
  if (!section) return {
    title: titled(`${cert.name} (${cert.code}) – Free Study Guide`),
    description: clip(`Free, interactive ${cert.code} prep: ${cert.domains.length} exam domains, visual lessons, ${cert.questions.length}+ practice questions and ${cert.mock.forms} mock exams. ${cert.summary}`),
    crumbs: [home, certsCrumb, hub], schema: [courseSchema(cert)],
  };
  if (section === 'domain') {
    const d = cert.domains.find((item) => String(item.id) === id);
    return d ? {
      title: titled(`${cert.code} Domain ${d.id}: ${d.title} (${d.weight}%)`),
      description: clip(`Study ${cert.name} Domain ${d.id}, ${d.title} (${d.weight}% of scored content). ${d.summary}`),
      crumbs: [home, certsCrumb, hub, { name: `Domain ${d.id}`, path: paths.cert(cert.id, `domain/${d.id}`) }],
    } : null;
  }
  const page = certPages[section]?.(cert);
  return page && !id ? { title: titled(page.title), description: page.description, noindex: page.noindex,
    crumbs: [home, certsCrumb, hub, { name: page.name, path: paths.cert(cert.id, section) }] } : null;
}

function lessonMeta(id: string, kind: 'service' | 'concept'): PageMeta | null {
  const entry = byId.get(id);
  if (!entry || entry.kind !== kind) return null;
  const listing: Crumb = kind === 'service' ? { name: 'AWS services', path: paths.services } : { name: 'Cloud concepts', path: paths.concepts };
  return {
    title: titled(`${entry.name} Explained Visually`),
    description: clip(`${entry.name}: ${entry.definition} ${entry.analogy}`),
    crumbs: [home, listing, { name: entry.name, path: paths.entry(id) }],
    schema: [{
      '@type': 'LearningResource', name: `${entry.name} explained`, description: entry.definition, url: absolute(paths.entry(id)),
      learningResourceType: 'Lesson', educationalLevel: 'Beginner', isAccessibleForFree: true, inLanguage: 'en',
      teaches: entry.name, keywords: entry.keywords.join(', '), provider: organization,
      educationalAlignment: examMappings(id).map(({ cert: c, entry: mapped }) => ({
        '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: `${c.name} (${c.code}) task ${mapped.task}`, targetUrl: c.taskUrl(mapped.task),
      })),
    }],
  };
}

export function metaFor(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/';
  const [, section, id, ...rest] = path.split('/');
  const notFound: PageMeta = { title: titled('Page not found'), description: site.description, crumbs: [home], noindex: true };
  switch (section) {
    case undefined: case '':
      return {
        title: `${site.name} – Free AWS Certification Study Guides`, description: site.description, crumbs: [],
        schema: [{ '@type': 'WebSite', name: site.name, url: absolute('/'), description: site.description, publisher: organization }],
      };
    case 'certifications': {
      if (!id) return {
        title: titled('Free AWS Certification Study Guides'), crumbs: [home, certsCrumb],
        description: `Free interactive study guides for AWS certifications, starting with ${certifications.map((c) => `${c.name} (${c.code})`).join(', ')}.`,
        schema: [{ '@type': 'ItemList', itemListElement: certifications.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(paths.cert(c.id)), name: c.name })) }],
      };
      const cert = certificationById.get(id);
      return (cert && certMeta(cert, rest)) ?? notFound;
    }
    case 'aws':
      if (id !== 'services') return notFound;
      return rest[0] ? lessonMeta(rest[0], 'service') ?? notFound : {
        title: titled('AWS Service Encyclopedia – Every Service Explained Visually'), crumbs: [home, { name: 'AWS services', path: paths.services }],
        description: `${services.length} AWS services explained in plain language, with analogies, mnemonics, exam clue words and the look-alike services they are confused with.`,
      };
    case 'concepts':
      return id ? lessonMeta(id, 'concept') ?? notFound : {
        title: titled('Cloud Concept Library – Core AWS Ideas Explained'), crumbs: [home, { name: 'Cloud concepts', path: paths.concepts }],
        description: `${concepts.length} core cloud concepts, from shared responsibility and high availability to pricing models and support plans, explained visually.`,
      };
    case 'compare': {
      const listing: Crumb = { name: 'Comparisons', path: paths.compare() };
      if (!id) return {
        title: titled('AWS Service Comparisons – EC2 vs Lambda, S3 vs EBS and More'), crumbs: [home, listing],
        description: `${comparisons.length} side-by-side comparisons of commonly confused AWS services, with decision trees and practice questions.`,
      };
      const lab = comparisonBySlug(id);
      return lab ? {
        title: titled(`${lab.title}: Differences and When to Use Each`), crumbs: [home, listing, { name: lab.title, path: paths.compare(lab.id) }],
        description: clip(`${lab.title}: when to choose each, with a decision tree and practice questions. ${lab.mnemonic}`),
        schema: [{ '@type': 'LearningResource', name: lab.title, url: absolute(paths.compare(lab.id)), learningResourceType: 'Comparison', isAccessibleForFree: true, inLanguage: 'en', provider: organization }],
      } : notFound;
    }
    case 'tutorials': {
      const listing: Crumb = { name: 'Tutorials', path: paths.tutorials };
      if (!id) return {
        title: titled('Interactive Tech Tutorials – Learn by Doing'), crumbs: [home, listing],
        description: `Story-driven, interactive tutorials: ${tutorials.map((t) => t.title).join(', ')}. Sort, slide and build your way to understanding.`,
      };
      const tutorial = tutorialBySlug(id);
      if (!tutorial) return notFound;
      const hub: Crumb = { name: tutorial.title, path: paths.tutorial(tutorial.slug) };
      const cert = certificationById.get(tutorial.certId);
      if (!rest[0]) return {
        title: titled(`${tutorial.title}: Interactive ${cert?.shortName ?? ''} Tutorial`.replace(/\s+/g, ' ')), crumbs: [home, listing, hub],
        description: clip(tutorial.description),
        schema: [{ '@type': 'LearningResource', name: tutorial.title, description: tutorial.description, url: absolute(paths.tutorial(tutorial.slug)),
          learningResourceType: 'Interactive tutorial', interactivityType: 'active', isAccessibleForFree: true, inLanguage: 'en', provider: organization,
          hasPart: tutorial.chapters.map((c) => ({ '@type': 'LearningResource', name: c.title, url: absolute(paths.tutorial(tutorial.slug, c.id)) })) }],
      };
      const chapter = tutorial.chapters.find((c) => c.id === rest[0]);
      return chapter ? {
        title: titled(`${chapter.title} – ${tutorial.title}`), crumbs: [home, listing, hub, { name: chapter.title, path: paths.tutorial(tutorial.slug, chapter.id) }],
        description: clip(`${chapter.summary} An interactive ${cert?.code ?? ''} lesson with hands-on exercises.`.replace(/\s+/g, ' ')),
        schema: [{ '@type': 'LearningResource', name: chapter.title, description: chapter.summary, url: absolute(paths.tutorial(tutorial.slug, chapter.id)),
          learningResourceType: 'Interactive tutorial', interactivityType: 'active', isAccessibleForFree: true, inLanguage: 'en', provider: organization,
          isPartOf: { '@type': 'LearningResource', name: tutorial.title, url: absolute(paths.tutorial(tutorial.slug)) },
          educationalAlignment: cert ? chapter.tasks.map((task) => ({ '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: `${cert.name} (${cert.code}) task ${task}`, targetUrl: cert.taskUrl(task) })) : undefined }],
      } : notFound;
    }
    case 'memory-city':
      return { title: titled('AWS Memory City – A Visual Way to Remember AWS Services'), crumbs: [home, { name: 'Memory City', path: paths.memoryCity }],
        description: 'Learn AWS services as buildings in a city: storage warehouses, security checkpoints and migration airports. Hide the labels to test your recall.' };
    case 'playground':
      return { title: titled('AWS Architecture Playground – Interactive Cloud Simulations'), crumbs: [home, { name: 'Architecture Playground', path: paths.playground }],
        description: 'Interactive simulations that show how AWS compute, storage, networking and security services work together, from autoscaling to event-driven designs.' };
    case 'settings':
      return { title: titled('Settings'), description: site.description, crumbs: [home, { name: 'Settings', path: paths.settings }], noindex: true };
    default:
      return notFound;
  }
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) { element = document.createElement('meta'); element.setAttribute(attr, key); document.head.append(element); }
  element.content = content;
}

export function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    const origin = site.url ?? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/+$/, '')}`;
    const url = absolute(pathname, origin);
    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = Object.assign(document.createElement('link'), { rel: 'canonical' }); document.head.append(canonical); }
    canonical.href = url;
    const graph = [...(meta.schema ?? [])];
    if (meta.crumbs.length > 1) graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: absolute(crumb.path, origin) })),
    });
    document.getElementById('page-schema')?.remove();
    if (graph.length) document.head.append(Object.assign(document.createElement('script'), {
      id: 'page-schema', type: 'application/ld+json', text: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
    }));
  }, [pathname]);
  return null;
}
