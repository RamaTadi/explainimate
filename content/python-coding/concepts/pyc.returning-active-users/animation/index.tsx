import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.returning-active-users',
  title: "Find users who bought again within 7 days",
  assumes: 'Python 3',
  chapters: [{ slug: 'compare-with-the-last-purchase', title: "Find users who bought again within 7 days", load: () => import('./chapters/01-compare-with-the-last-purchase') }],
});
