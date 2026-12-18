import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.sla-and-freshness',
  title: 'SLAs, SLOs and data freshness',
  assumes: 'an hourly batch pipeline and SQL',
  chapters: [{ slug: 'freshness-clock', title: 'The freshness clock', load: () => import('./chapters/01-freshness-clock') }],
});
