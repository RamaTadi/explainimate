import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.find-duplicates',
  title: "Find the duplicates in a list",
  assumes: 'Python 3',
  chapters: [{ slug: 'remember-what-you-have-seen', title: "Remember what you have already seen", load: () => import('./chapters/01-remember-what-you-have-seen') }],
});
