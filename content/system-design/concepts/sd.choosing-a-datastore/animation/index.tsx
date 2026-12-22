import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.choosing-a-datastore',
  title: 'Choosing a datastore',
  assumes: 'Basic system design',
  chapters: [{ slug: 'from-workload-to-store', title: 'From workload to store', load: () => import('./chapters/01-from-workload-to-store') }],
});
