import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.access-log-orphans',
  title: "Find entries without exits and exits without entries",
  assumes: 'Python 3',
  chapters: [{ slug: 'who-is-inside', title: "Find entries without exits and exits without entries", load: () => import('./chapters/01-who-is-inside') }],
});
