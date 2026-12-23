import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.monolithic-vs-microkernel',
  title: 'Monolithic vs microkernel',
  assumes: 'General operating-system design; Linux and QNX as examples',
  chapters: [{ slug: 'where-the-services-live', title: 'Where the services live', load: () => import('./chapters/01-where-the-services-live') }],
});
