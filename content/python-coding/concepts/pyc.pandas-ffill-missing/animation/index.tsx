import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.pandas-ffill-missing',
  title: "Fill gaps with the last known value in pandas",
  assumes: 'Python 3 with pandas',
  chapters: [{ slug: 'carry-forward', title: "Fill gaps with the last known value in pandas", load: () => import('./chapters/01-carry-forward') }],
});
