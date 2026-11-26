# Pending work: Grokpath

Snapshot at hand-off. Everything listed under "Done" is committed. Work through the rest from the top.

## Done in this session (not yet verified in production)

- **Rebrand to Grokpath** ("Grok tech by doing"): code, `index.html`, PWA manifest, storage key (old saves migrate automatically), workflow project (`grokpath`).
- **AWS Certified AI Practitioner (AIF-C01)**: all 14 tasks of exam guide v1.2.
  - 214 new lessons across 5 domains, plus 47 reused shared lessons.
  - About 265 authored and lab questions, plus auto-generated recall questions.
  - 14 new comparison labs, 4 mock exams, and curated cheat sheets.
- **The GenAI Café**: an interactive story tutorial, 5 chapters covering every AIF-C01 task. It has sort, order, quiz, slider and toggle steps; confusion-matrix, token-cost and embedding-map widgets; and badges.
- **Platform:**
  - Lessons can map to several certifications.
  - Domain pages show task-statement titles.
  - Routes are code-split.
  - Prerendering runs in parallel.
  - AWS lessons moved to `/aws/services/*`, with 301 redirects from `/services/*` in `public/_redirects`.
  - Content and tutorial integrity tests added (19 unit tests pass locally).

## 1. Release blockers: do these first

1. **Rename the GitHub repo** to `grokpath`: **Settings → General → Repository name**. GitHub redirects the old URL automatically. Locally, run `git remote set-url origin https://github.com/tarun1992/grokpath.git`.
2. **Check the CI run** for this push (**Actions → Build and deploy**). The last local build and the e2e suite were started but **not confirmed** before hand-off.
   - If e2e fails, run `npm run build:site` then `npm run test:e2e` locally and fix.
   - The likely suspects are the new tutorial or accessibility checks (axe on tutorial widgets: slider labels, SVG contrast in light theme), or prerender timing with lazy routes.
3. **Check the new Cloudflare site.** The workflow creates the `grokpath` Pages project automatically; check `https://grokpath.pages.dev`. Then delete the old `cloud-academy` Pages project, or redirect it to the new site.
4. **Register the domain** `grokpath.dev` (or `.com`; both were free when checked). Add it to the Pages project, then set `VITE_SITE_URL` in `.github/workflows/deploy.yml`.
5. **Google Search Console:** add the property and submit `/sitemap.xml`.
6. **Local Node is broken:** `%APPDATA%\nvm\v22.18.0\node.exe` is actually Node 26, which breaks `npm install`. Reinstall Node 22 with nvm. Until then, use Node 20's npm: `%APPDATA%\nvm\v20.19.0`.

## 2. Content quality (no-compromise bar)

- [ ] **Human review of all AIF-C01 content.** Writers flagged these points to verify:
  - SageMaker Clarify, A2I and Model Monitor are described as "no longer open to new customers". Confirm, and decide how questions should treat them; they currently remain correct answers because the exam guide names them.
  - Bedrock Agents is now "Agents Classic" and AgentCore is recommended. Bedrock customization no longer lists continued pre-training.
  - Vector search in ElastiCache and DocumentDB; ISO/IEC 42001 available in AWS Artifact; AI Security Scoping Matrix naming; custom models needing Provisioned Throughput.
  - Kiro and Amazon/AWS Quick descriptions (the docs now say "AWS Quick").
- [ ] Update `SYLLABUS_COVERAGE.md` with an AIF-C01 matrix, or split it into `docs/coverage/clf-c02.md` and `docs/coverage/aif-c01.md`.
- [ ] Update `README.md` sections about features and certifications for AIF-C01 and the tutorials.
- [ ] Add `CONTENT_GUIDELINES.md`: sources required per lesson, analogy and question style, a review checklist, and a re-check whenever an exam guide version changes.
- [ ] Add `.github/ISSUE_TEMPLATE/content-accuracy.yml` and a PR template with a content checklist.
- [ ] Memory City and the Playground are still AWS/CLF-focused. Consider AI districts and an "agent workflow" playground.

## 3. Architecture decisions (write these up as ADRs in `docs/adr/`)

Decided in principle; each needs a proper ADR (context, decision, consequences):

| # | Decision | Status |
|---|---|---|
| 0001 | Record decisions as ADRs (Nygard format) | Accepted |
| 0002 | **Static-first**: every content page prerendered to HTML and served from a global CDN. It scales to millions of readers at near-zero marginal cost, with no origin servers to scale. | Accepted |
| 0003 | **Hosting**: Cloudflare Pages, plus Workers only when dynamic features are needed | Accepted |
| 0004 | **No MongoDB (for now).** Content is read-mostly and versioned, so it belongs in Git (content as code), not a database. Learner progress is local-first (`localStorage`, export/import). When accounts or sync are needed, use **Cloudflare D1** (SQLite at the edge) or **Postgres** (Neon or Supabase) behind Workers. Progress data is relational and small, and Postgres or D1 give transactions and SQL analytics. A document store adds operating cost without a matching access pattern. Revisit if user-generated content grows. | Accepted |
| 0005 | **Content as structured files**: move from pipe-delimited rows in TypeScript to MDX/YAML content collections with schema validation (zod), per-item source citations and review dates | Proposed |
| 0006 | **Rendering framework**: migrate from Vite SPA + Playwright prerender to **Astro with React islands**. HTML with zero JavaScript by default gives the best SEO and Core Web Vitals; content collections and incremental builds scale to tens of thousands of pages. Trigger: more than about 2k pages or prerender time over 10 minutes. Next.js was considered and rejected: it is heavier on the client and its ISR model needs a server. | Proposed |
| 0007 | **URL taxonomy**: `/tutorials/{slug}/{chapter}`, `/certifications/{cert}/…`, `/aws/services/{id}` (provider-scoped, ready for `/azure/…` and `/gcp/…`), `/concepts/{id}` (shared glossary), `/compare/{slug}`. Slugs are permanent; every move gets a 301 in `_redirects`. | Accepted |
| 0008 | **Tutorial engine**: data-driven steps plus a widget registry (`src/tutorials`); new tutorials are content, not code | Accepted |
| 0009 | **Quality gates in CI**: unit content-integrity tests, Playwright e2e, axe WCAG 2.2 AA; add Lighthouse CI budgets (LCP < 2.5 s, CLS < 0.1, initial JS < 200 KB gzip) | Partially done |
| 0010 | **Privacy**: no cookies or accounts by default; Cloudflare Web Analytics (cookieless) | Proposed |
| 0011 | **Search**: static index with Pagefind, built at deploy time, no server | Proposed |

Also write `docs/architecture.md`: C4 context and container diagrams (Mermaid), content pipeline, scaling and cost model, NFRs, roadmap.

## 4. Technical improvements for scale

- [ ] **Split content per certification and topic.** All lesson and question data currently ships in the main JS bundle. Lazy-load per certification with dynamic `import()`, or let Astro (ADR 0006) render it to HTML.
- [ ] Hydration: prerendered pages are re-rendered with `createRoot`. Move to `hydrateRoot` or Astro islands to remove the flash and save CPU.
- [ ] Pagefind search across lessons, tutorials and questions.
- [ ] Open Graph images per page (generated at build time) for social sharing.
- [ ] Lighthouse CI and a bundle-size budget in the workflow.
- [ ] Optional accounts and progress sync (ADR 0004) once demand is proven.
- [ ] i18n-ready routes (`/es/...`) and content structure.
- [ ] New tracks, using the same tutorial engine: Agentic AI deep dives (MCP, multi-agent patterns, evals), software engineering (system design, testing), research digests (interactive paper explainers), SAA-C03 and DVA-C02.

## 5. Known gaps and risks

- The latest local `build:site` and `test:e2e` runs were not confirmed. Rely on CI.
- `README.md` still describes only CLF-C02 in places, and its repo links point to the old name until the rename.
- Lesson IDs are a flat global namespace. Keep IDs unique; the knowledge-base test enforces this.
