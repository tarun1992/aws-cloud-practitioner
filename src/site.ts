/** Site-wide brand and URL settings. Nothing here is specific to one certification. */
export const site = {
  name: 'Cloud Visual Academy',
  tagline: 'Free, visual and interactive cloud certification prep',
  description: 'Learn AWS visually and prepare for cloud certifications for free: interactive lessons, service comparisons, flashcards, practice questions and mock exams. No sign-up.',
  repository: 'https://github.com/tarun1992/aws-cloud-practitioner',
  /** Absolute public URL (no trailing slash), injected at build time for canonical URLs and the sitemap. */
  url: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, ''),
};
