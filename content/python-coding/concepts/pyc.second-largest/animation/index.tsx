import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.second-largest',
  title: "Find the largest and second-largest numbers",
  assumes: 'Python 3',
  chapters: [{ slug: 'two-places-on-the-podium', title: "Find the largest and second-largest numbers", load: () => import('./chapters/01-two-places-on-the-podium') }],
});
