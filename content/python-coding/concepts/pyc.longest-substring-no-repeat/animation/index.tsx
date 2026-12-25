import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.longest-substring-no-repeat',
  title: "Find the longest substring without repeating characters",
  assumes: 'Python 3',
  chapters: [{ slug: 'jump-past-the-repeat', title: "Find the longest substring without repeating characters", load: () => import('./chapters/01-jump-past-the-repeat') }],
});
