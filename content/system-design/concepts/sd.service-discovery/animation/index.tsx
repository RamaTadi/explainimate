import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.service-discovery',
  title: 'Service discovery',
  assumes: 'web applications',
  chapters: [{ slug: 'look-it-up', title: 'Look it up', load: () => import('./chapters/01-look-it-up') }],
});
