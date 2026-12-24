import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.consecutive-days-users',
  title: "Find users active on three days in a row",
  assumes: 'Python 3',
  chapters: [{ slug: 'look-for-the-next-two-days', title: "Find users active on three days in a row", load: () => import('./chapters/01-look-for-the-next-two-days') }],
});
