import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-lineage',
  title: 'Data lineage',
  assumes: 'a warehouse with sources, transformed tables and dashboards, and basic SQL',
  chapters: [{ slug: 'trace-the-number', title: 'Trace the number', load: () => import('./chapters/01-trace-the-number') }],
});
