import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.shallow-vs-deep-copy',
  title: 'Shallow vs deep copy',
  assumes: 'Python 3 copy module; the idea is the same in any language with references',
  chapters: [{ slug: 'shared-inner-list', title: 'Copying an object that holds a list', load: () => import('./chapters/01-shared-inner-list') }],
});
