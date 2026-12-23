import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.priority-inversion',
  title: 'Priority inversion',
  assumes: 'a preemptive priority scheduler on one CPU core',
  chapters: [{ slug: 'stuck-behind-the-middle', title: 'Stuck behind the middle', load: () => import('./chapters/01-stuck-behind-the-middle') }],
});
