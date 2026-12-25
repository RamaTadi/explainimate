import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.invert-dict',
  title: "Invert a dictionary so values point to lists of keys",
  assumes: 'Python 3',
  chapters: [{ slug: 'group-keys-under-their-value', title: "Invert a dictionary so values point to lists of keys", load: () => import('./chapters/01-group-keys-under-their-value') }],
});
