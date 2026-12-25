import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.staging-area',
  title: 'Staging area / landing zone (and file drops)',
  assumes: 'a batch pipeline loading CSV files into a SQL warehouse',
  chapters: [{ slug: 'land-check-load', title: 'Land, check, then load', load: () => import('./chapters/01-land-check-load') }],
});
