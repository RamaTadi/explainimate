import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.first-class-functions',
  title: "Functions are objects",
  assumes: 'Python 3',
  chapters: [{ slug: 'name-store-pass', title: "Name it, store it, pass it", load: () => import('./chapters/01-name-store-pass') }],
});
