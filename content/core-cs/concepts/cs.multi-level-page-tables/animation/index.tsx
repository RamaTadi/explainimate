import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.multi-level-page-tables',
  title: 'Multi-level page tables',
  assumes: 'A two-level page table; page numbers and sizes are illustrative',
  chapters: [{ slug: 'only-build-what-you-use', title: 'Only build the tables you use', load: () => import('./chapters/01-only-build-what-you-use') }],
});
