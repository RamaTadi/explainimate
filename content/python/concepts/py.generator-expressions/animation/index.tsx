import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.generator-expressions',
  title: "Generator expressions",
  assumes: 'Python 3',
  chapters: [{ slug: 'all-at-once-or-one-at-a-time', title: "All at once, or one at a time", load: () => import('./chapters/01-all-at-once-or-one-at-a-time') }],
});
