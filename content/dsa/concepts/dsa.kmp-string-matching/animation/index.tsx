import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.kmp-string-matching',
  title: 'KMP string matching',
  assumes: 'Python 3; strings as indexed characters',
  chapters: [{ slug: 'slide-dont-restart', title: "Slide, don't restart", load: () => import('./chapters/01-slide-dont-restart') }],
});
