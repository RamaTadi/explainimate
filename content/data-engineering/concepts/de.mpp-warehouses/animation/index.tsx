import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.mpp-warehouses',
  title: 'MPP warehouses: how queries run in parallel',
  assumes: 'a massively parallel (MPP) data warehouse, standard SQL',
  chapters: [{ slug: 'split-scan-merge', title: 'Split, scan, merge', load: () => import('./chapters/01-split-scan-merge') }],
});
