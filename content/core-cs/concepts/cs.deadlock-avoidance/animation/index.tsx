import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.deadlock-avoidance',
  title: 'Deadlock avoidance and safe states',
  assumes: 'A general-purpose OS allocating one kind of resource',
  chapters: [{ slug: 'is-it-safe', title: 'Is this grant safe?', load: () => import('./chapters/01-is-it-safe') }],
});
