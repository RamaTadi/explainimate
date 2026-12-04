import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.instance-vs-class-attributes',
  title: 'Instance vs class attributes',
  assumes: 'Python 3',
  chapters: [{ slug: 'shared-box-own-boxes', title: 'One shared box, many own boxes', load: () => import('./chapters/01-shared-box-own-boxes') }],
});
