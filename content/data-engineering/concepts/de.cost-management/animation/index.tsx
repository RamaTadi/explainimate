import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.cost-management',
  title: 'Controlling pipeline cost (storage tiers, lifecycle, right-sizing)',
  assumes: 'a pipeline on cloud storage and compute',
  chapters: [{ slug: 'shrinking-the-bill', title: 'Shrinking the bill', load: () => import('./chapters/01-shrinking-the-bill') }],
});
