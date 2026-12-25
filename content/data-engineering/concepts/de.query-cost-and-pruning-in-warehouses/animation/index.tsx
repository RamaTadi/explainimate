import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.query-cost-and-pruning-in-warehouses',
  title: 'Why a warehouse query is slow or expensive (scan size, clustering)',
  assumes: 'SQL on a cloud data warehouse',
  chapters: [{ slug: 'scanning-less', title: 'Scanning less', load: () => import('./chapters/01-scanning-less') }],
});
