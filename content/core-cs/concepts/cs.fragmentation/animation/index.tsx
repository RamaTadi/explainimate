import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.fragmentation',
  title: 'Internal vs external fragmentation',
  assumes: 'Memory allocation in general; sizes are illustrative',
  chapters: [{ slug: 'gaps-between-waste-inside', title: 'Gaps between, waste inside', load: () => import('./chapters/01-gaps-between-waste-inside') }],
});
