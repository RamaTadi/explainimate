import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.attribute-lookup',
  title: 'How attribute lookup works',
  assumes: 'Python 3',
  chapters: [{ slug: 'where-python-looks', title: 'Where Python looks for obj.attr', load: () => import('./chapters/01-where-python-looks') }],
});
