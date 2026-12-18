import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.api-ingestion',
  title: 'Ingesting from APIs (pagination, rate limits, retries)',
  assumes: 'Python 3 with requests',
  chapters: [{ slug: 'page-by-page', title: 'Page by page, with backoff', load: () => import('./chapters/01-page-by-page') }],
});
