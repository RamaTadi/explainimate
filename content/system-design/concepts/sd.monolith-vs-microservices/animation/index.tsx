import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.monolith-vs-microservices',
  title: 'Monolith vs microservices',
  assumes: 'web applications',
  chapters: [{ slug: 'one-box-or-many', title: 'One box or many', load: () => import('./chapters/01-one-box-or-many') }],
});
