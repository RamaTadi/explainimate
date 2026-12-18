import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.backfill',
  title: 'Backfills and reprocessing',
  assumes: 'a daily batch pipeline writing date partitions',
  chapters: [{ slug: 'rerun-the-past', title: 'Rerunning the past, one day at a time', load: () => import('./chapters/01-rerun-the-past') }],
});
