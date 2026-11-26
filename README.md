# AWS Cloud Practitioner (CLF-C02): Free Visual Study Guide

**A free, interactive, no-sign-up study app for the AWS Certified Cloud Practitioner (CLF-C02) exam.**

Learn AWS services with visual lessons, tell look-alike services apart in comparison labs, and check yourself with flashcards, scenario questions and full mock exams. No account, no paywall, no ads. Progress stays in your browser.

### ▶ [Start studying: tarun1992.github.io/aws-cloud-practitioner](https://tarun1992.github.io/aws-cloud-practitioner/)

[![Deploy to GitHub Pages](https://github.com/tarun1992/aws-cloud-practitioner/actions/workflows/deploy.yml/badge.svg)](https://github.com/tarun1992/aws-cloud-practitioner/actions/workflows/deploy.yml)
![Exam](https://img.shields.io/badge/exam-CLF--C02-ff9900)
![Price](https://img.shields.io/badge/price-free-2ea44f)
![Sign-up](https://img.shields.io/badge/sign--up-not%20required-blue)

---

## Why this exists

The Cloud Practitioner exam rarely asks "what is S3?". It asks which service fits a scenario, often with three plausible answers. This app is built around that skill. Each lesson includes an everyday analogy, a mnemonic, the exam clue words to listen for, and the services it's commonly confused with.

## What's inside

| | Feature | What you get |
|---|---|---|
| 📚 | **Service Encyclopedia** | 197 lessons: all 111 in-scope AWS services plus 86 core concepts (shared responsibility, Well-Architected pillars, pricing models, and more) |
| 🗺️ | **Domain study paths** | Lessons grouped by the four exam domains and each official task statement, weighted like the real exam |
| 🏙️ | **Memory City** | AWS services shown as buildings in a city (storage warehouse, security checkpoint, migration airport). Hide the labels to test recall. |
| 🧪 | **Comparison Lab** | 23 side-by-side labs for commonly confused services, e.g. EC2 vs Lambda vs Fargate, S3 storage classes, CloudWatch vs CloudTrail vs Config |
| 🏗️ | **Architecture Playground** | Interactive simulations (traffic, autoscaling, and more) that show how services work together |
| 🃏 | **Flashcards** | Spaced repetition across every lesson, with a daily due-card queue |
| 🎯 | **Practice Questions** | 380+ scenario questions that explain why *every* option is right or wrong, filterable by domain |
| ⏱️ | **Mock Exams** | 4 distinct forms in the real format: 65 questions, 90 minutes, 50 scored items weighted by domain |
| 📈 | **Weak Topics & Planner** | Finds your weakest task statements and builds a day-by-day plan to your exam date |
| ⚡ | **Rapid Revision & Cheat Sheets** | 15-, 30- and 60-minute review plans and printable domain cheat sheets |

Other features: dark and light themes, focus mode, keyboard and screen-reader accessibility, installable as an offline app (PWA), and progress export/import.

## Syllabus coverage

Mapped item by item against the [official CLF-C02 exam guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/) (version 1.3):

| Domain | Exam weight | Tasks | Coverage |
|---|---:|---:|---|
| 1 · Cloud Concepts | 24% | 4 | ✅ All knowledge and skill bullets |
| 2 · Security & Compliance | 30% | 4 | ✅ All knowledge and skill bullets |
| 3 · Cloud Technology & Services | 34% | 8 | ✅ All knowledge and skill bullets |
| 4 · Billing, Pricing & Support | 12% | 3 | ✅ All knowledge and skill bullets |
| In-scope services list | n/a | n/a | ✅ 111 / 111 services have a dedicated lesson |

That's 19 task statements, 47 knowledge bullets and 88 skill bullets. The line-by-line evidence matrix, with a link to each lesson, is in [SYLLABUS_COVERAGE.md](SYLLABUS_COVERAGE.md).

> This is an independent study aid. It is not affiliated with or endorsed by Amazon Web Services. Always check the latest exam guide before you book.

## Privacy

Everything runs in your browser. There are no accounts, cookies or analytics, and the app never calls AWS. Study progress is saved in `localStorage` and can be exported as a backup from **Settings**.

---

## Run locally

Requires Node.js 20+.

```bash
git clone https://github.com/tarun1992/aws-cloud-practitioner.git
cd aws-cloud-practitioner
npm install
npm run dev          # http://127.0.0.1:5173
```

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the single-page app into `dist/` |
| `npm run build:site` | Build, then prerender every page to static HTML and generate `sitemap.xml` and `robots.txt` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests, including question-bank and mock-blueprint integrity (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) |

## Tech stack

React 19 · TypeScript · Vite · Material UI · React Router · vite-plugin-pwa · Vitest · Playwright

## SEO and deployment

The app is a Vite single-page app that is **prerendered at build time**. [`scripts/prerender.mjs`](scripts/prerender.mjs) crawls every route in headless Chromium and writes a static HTML file for each one. Search engines get real content on an HTTP 200 response for every lesson, domain and comparison page. Each page has its own title, meta description, canonical URL and Open Graph tags, and lessons include `LearningResource` structured data. The site as a whole is described as a free `Course`.

Every push to `main` deploys to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow runs lint and tests, builds with `BASE_PATH=/<repo>/`, prerenders, and publishes.

**First-time setup:** in **Settings → Pages**, set **Source** to **GitHub Actions**.

To host elsewhere (Netlify, Cloudflare Pages, Vercel), run `npm run build:site` with `BASE_PATH=/` and `VITE_SITE_URL=https://your-domain`, then publish `dist/`.

## Project structure

```text
src/
  data/            Lesson, service, question and comparison content (the syllabus lives here)
  main.tsx         App shell, routes and dashboard
  seo.ts           Per-route titles, descriptions, canonical URLs and structured data
  Learn.tsx        Encyclopedia, domain pages, lessons, Comparison Lab
  Questions.tsx    Practice questions and mock exams
  Recall.tsx       Flashcards and games
  Revision.tsx     Planner, weak topics, revision, cheat sheets, settings
  MemoryCity.tsx   Memory City
  Playground.tsx   Architecture Playground
scripts/
  prerender.mjs    Static prerendering, sitemap and robots.txt
e2e/               Playwright tests
```

## Contributing

Found an inaccurate explanation or a question with a debatable answer? Please [open an issue](https://github.com/tarun1992/aws-cloud-practitioner/issues) with the lesson or question ID and a link to the AWS documentation. Accuracy fixes are the most valuable contributions.

Content lives in pipe-delimited rows in `src/data/`. After editing, run `npm test`; it validates that every question has a correct answer and explanations and that the mock-exam blueprint can still be built.

---

If this helped you pass, ⭐ star the repo so other learners can find it.
