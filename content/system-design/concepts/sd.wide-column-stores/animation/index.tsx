import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.wide-column-stores',
  title: 'Wide-column stores',
  assumes: 'Basic system design',
  chapters: [{ slug: 'rows-of-sorted-columns', title: 'Rows of sorted columns', load: () => import('./chapters/01-rows-of-sorted-columns') }],
});
