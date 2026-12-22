import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.database-per-service',
  title: 'Database per service',
  assumes: 'web applications',
  chapters: [{ slug: 'own-your-data', title: 'Own your data', load: () => import('./chapters/01-own-your-data') }],
});
