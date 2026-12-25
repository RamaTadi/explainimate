import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.phone-number-cleanup',
  title: "Clean up messy phone numbers",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Clean up messy phone numbers", load: () => import('./chapters/01-walkthrough') }],
});
