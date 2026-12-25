import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.try-except',
  title: 'try / except',
  assumes: 'Python 3',
  chapters: [{ slug: 'jump-to-the-handler', title: 'Jump to the matching handler', load: () => import('./chapters/01-jump-to-the-handler') }],
});
