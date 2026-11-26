/** Site-wide brand and URL settings. Nothing here is specific to one topic or certification. */
export const site = {
  name: 'Grokpath',
  tagline: 'Grok tech by doing: visual, interactive lessons on cloud, software engineering and AI.',
  description: 'Grokpath is a free, visual and interactive place to learn tech by doing: cloud and AWS certification prep, generative and agentic AI, and software engineering. Hands-on tutorials, practice questions and mock exams. No sign-up.',
  repository: 'https://github.com/tarun1992/grokpath',
  /** Absolute public URL (no trailing slash), injected at build time for canonical URLs and the sitemap. */
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, ''),
};