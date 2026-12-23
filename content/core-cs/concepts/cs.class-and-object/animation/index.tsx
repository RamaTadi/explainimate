import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.class-and-object',
  title: 'Classes and objects',
  assumes: 'Python 3 classes; the idea is the same in Java, C++ and C#',
  chapters: [{ slug: 'blueprint-and-instances', title: 'One blueprint, many objects', load: () => import('./chapters/01-blueprint-and-instances') }],
});
