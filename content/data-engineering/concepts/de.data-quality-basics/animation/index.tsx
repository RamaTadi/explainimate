import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-quality-basics',
  title: 'Data quality dimensions (accuracy, completeness, consistency, timeliness, uniqueness)',
  assumes: 'Tables of rows and columns',
  chapters: [{ slug: 'five-stamps', title: 'Five stamps on one table', load: () => import('./chapters/01-five-stamps') }],
});
