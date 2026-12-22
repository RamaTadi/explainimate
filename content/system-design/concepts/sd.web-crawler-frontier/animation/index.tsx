import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.web-crawler-frontier',
  title: "Crawling: URL frontier, politeness and dedup",
  assumes: "a web crawler fetching public pages",
  chapters: [{ slug: 'frontier', title: 'The URL frontier', load: () => import('./chapters/01-frontier') }],
});
