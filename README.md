# Grokpath

**Grok tech by doing: visual, interactive lessons on cloud, software engineering and AI. Free, no sign-up, no ads.**

> Now live: AWS Cloud Practitioner (CLF-C02), AWS AI Practitioner (AIF-C01) and the interactive **GenAI Café** tutorial. See [PENDING_WORK.md](PENDING_WORK.md) for the roadmap and open items.

Learn AWS services through pictures, analogies and hands-on simulations, then prove you're ready with flashcards, scenario questions and full mock exams. It starts with the **AWS Certified Cloud Practitioner (CLF-C02)** and is built to grow into every AWS certification.

### ▶ [grokpath.pages.dev](https://grokpath.pages.dev/)

[![Build and deploy](https://github.com/tarun1992/aws-cloud-practitioner/actions/workflows/deploy.yml/badge.svg)](https://github.com/tarun1992/aws-cloud-practitioner/actions/workflows/deploy.yml)
![Price](https://img.shields.io/badge/price-free-2ea44f)
![Sign-up](https://img.shields.io/badge/sign--up-not%20required-blue)
![Accessibility](https://img.shields.io/badge/WCAG%202.2-AA%20tested-6f42c1)

---

## Why this exists

Certification exams rarely ask "what is S3?". They ask which service fits a scenario, often with three plausible answers. Every lesson here is built around that skill. You get an everyday analogy, a mnemonic, the clue words to look for, and the look-alike services it's confused with.

## What's inside

### AWS knowledge base (shared by every certification)

| | Feature | |
|---|---|---|
| 📚 | [**Service Encyclopedia**](https://grokpath.pages.dev/aws/services/) | 111 AWS services explained visually |
| ☁️ | [**Concept Library**](https://grokpath.pages.dev/concepts/) | 86 core ideas: shared responsibility, Well-Architected pillars, pricing models and more |
| 🧪 | [**Comparison Lab**](https://grokpath.pages.dev/compare/) | 23 side-by-side labs, e.g. [EC2 vs Lambda vs Fargate](https://grokpath.pages.dev/compare/ec2-lambda-fargate/), with decision trees |
| 🏙️ | [**Memory City**](https://grokpath.pages.dev/memory-city/) | AWS services as buildings on a city map. Hide the labels to test your recall. |
| 🏗️ | [**Architecture Playground**](https://grokpath.pages.dev/playground/) | Interactive simulations: traffic and autoscaling, packet paths, event-driven designs |

### Certification hubs

**[AWS Certified Cloud Practitioner (CLF-C02)](https://grokpath.pages.dev/certifications/clf-c02/)**: all four exam domains, 380+ scenario questions with an explanation for every option, 4 mock exams in the real format (65 questions, 90 minutes, 50 scored and weighted by domain), spaced-repetition flashcards, learning games, a study planner, weak-topic analysis, rapid revision and printable cheat sheets.

Coming next: AI Practitioner (AIF-C01), Solutions Architect – Associate (SAA-C03), Developer – Associate (DVA-C02).

### CLF-C02 syllabus coverage

Checked line by line against the [official exam guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/) (version 1.3). All 19 task statements, 47 knowledge bullets and 88 skill bullets are covered, and **all 111 in-scope services have a dedicated lesson**. Evidence: [SYLLABUS_COVERAGE.md](SYLLABUS_COVERAGE.md).

> Grokpath is an independent study aid. It is not affiliated with or endorsed by Amazon Web Services. Always check the latest exam guide before you book.

## Built for everyone

- **Accessible:** every build runs an automated WCAG 2.2 AA audit (axe-core) on 19 page types in both themes. Other features include a skip link, a labelled landmark structure, visible breadcrumbs, full keyboard support, focus management on navigation, accessible toggle buttons, and dark and light themes.
- **Private:** everything runs in your browser. There are no accounts, cookies or analytics, and the app never calls AWS. Progress is saved in `localStorage` and can be exported from **Settings**.
- **Offline-ready:** installable as an app (PWA); pages you've visited work without a connection.

---

## URL structure

URLs are organised by topic, not by exam, so content can be shared as certifications are added:

| Path | Content |
|---|---|
| `/` | Home |
| `/aws/services/{id}` · `/concepts/{id}` | Lessons, e.g. `/aws/services/s3`, `/concepts/shared-responsibility` |
| `/compare/{slug}` | Comparison labs, e.g. `/compare/s3-storage-classes` |
| `/memory-city` · `/playground` | Visual and interactive tools |
| `/certifications/{cert}/` | Certification hub, e.g. `/certifications/clf-c02/` |
| `/certifications/{cert}/domain/{n}` · `practice` · `mocks` · `flashcards` · `games` · `revision` · `cheat-sheets` · `planner` · `weak` | Study tools for that exam |

All URLs are built in [`src/paths.ts`](src/paths.ts), so the scheme can change in one place.

## Architecture

```text
src/
  site.ts                 Brand name, description, public URL
  paths.ts                Every in-app URL
  certifications/
    types.ts              Certification type: domains, weights, exam facts, mock blueprint, study plans
    clf-c02.ts            CLF-C02 config
    index.ts              Registry of live and planned certifications
  cert.ts                 useCert(): the active certification and helpers to build its links
  data/                   Lesson, question and comparison content (pipe-delimited rows)
  progress.ts · store.tsx Progress model: shared learning plus per-certification exam progress
  seo.ts                  Per-route titles, descriptions, canonical URLs, breadcrumbs, JSON-LD
  main.tsx                App shell, navigation, routes
  Home.tsx                Home, certification index, certification dashboard
  Learn.tsx               Encyclopedia, concept library, lessons, Comparison Lab
  Questions.tsx           Practice questions and mock exams
  Recall.tsx              Flashcards and games
  Revision.tsx            Planner, weak topics, revision, cheat sheets, settings
  MemoryCity.tsx · Playground.tsx
scripts/prerender.mjs     Static prerendering, sitemap.xml, robots.txt
e2e/                      Playwright behaviour, SEO and accessibility tests
```

Every page component reads its exam from `useCert()`: domains, weights, the mock-exam format (questions, minutes, quotas), revision plans and the official guide links. Nothing in the UI is hardcoded to CLF-C02. Progress is split the same way. Lessons you've studied and flashcards you've learned are **shared** across certifications. Exam dates, attempts and mock results are kept **per certification**. Old saved progress migrates automatically.

### Adding a certification

1. Map lessons and questions to the new exam's task outline (`"<domain>.<task>"`) in `src/data/`.
2. Create `src/certifications/<code>.ts` with a `Certification` config: domains and weights, exam facts, mock blueprint, guide URLs, revision plans and cheat-sheet topics.
3. Add it to `certifications` in [`src/certifications/index.ts`](src/certifications/index.ts) and remove it from `plannedCertifications`.

Routes, navigation, SEO metadata, structured data, the sitemap, progress storage and settings all pick it up automatically. `npm test` checks that domain weights total 100%, that the mock quotas add up, and that every referenced lesson exists.

## SEO

- **Prerendered:** [`scripts/prerender.mjs`](scripts/prerender.mjs) crawls every route in headless Chromium and writes static HTML. Search engines get the full content on an HTTP 200 response for all 241 pages. Unknown URLs get a real 404.
- **Per-page metadata:** title, description, canonical URL, Open Graph and Twitter tags are generated in [`src/seo.ts`](src/seo.ts) from the site and certification configs.
- **Structured data:** `WebSite` on the home page, a free `Course` per certification hub, `LearningResource` for lessons and comparisons (aligned to exam tasks), and `BreadcrumbList` everywhere. Breadcrumbs are also visible on the page.
- **Discovery:** an auto-generated `sitemap.xml` (indexable pages only), `robots.txt`, and dense internal linking between lessons, look-alike services, comparisons and exam domains.

## Development

Requires Node.js 20.19+.

```bash
git clone https://github.com/tarun1992/aws-cloud-practitioner.git
cd aws-cloud-practitioner
npm install
npm run dev          # http://127.0.0.1:5173
```

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Type-check and build the single-page app into `dist/` |
| `npm run build:site` | Build, then prerender every page and generate `sitemap.xml` and `robots.txt` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests: content integrity, mock blueprints, certification configs, progress migration (Vitest) |
| `npm run test:e2e` | Browser, SEO and WCAG 2.2 AA tests against the built site (Playwright + axe-core). Run `build:site` first. |

Environment variables for `build:site`: `VITE_SITE_URL` (public URL for canonical links and the sitemap) and optionally `BASE_PATH` (only when hosting under a subpath).

## Deployment

Hosted free on **Cloudflare Pages**. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) lints, tests, prerenders and runs the browser and accessibility suite, then deploys. Pushes to `main` go to production; pull requests get their own preview URL, which is kept out of search results via [`public/_headers`](public/_headers).

**One-time setup:**

1. In Cloudflare, go to **My Profile → API Tokens → Create Token → Custom token** and grant **Account → Cloudflare Pages → Edit**. Copy the token, plus your **Account ID** (shown on the account home page).
2. In GitHub, go to **Settings → Secrets and variables → Actions** and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Push to `main`. The first run creates the `cloud-academy` Pages project.

To use a custom domain later, add it to the Pages project in Cloudflare and change `VITE_SITE_URL` in the workflow.

## Contributing

Found an inaccurate explanation or a debatable answer? [Open an issue](https://github.com/tarun1992/aws-cloud-practitioner/issues) with the lesson or question ID and a link to the AWS documentation. Accuracy fixes are the most valuable contribution.

---

If this helped you pass, ⭐ star the repo so other learners can find it.
