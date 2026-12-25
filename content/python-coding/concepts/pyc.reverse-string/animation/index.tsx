import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.reverse-string',
  title: "Reverse a string",
  assumes: 'Python 3',
  chapters: [{ slug: 'each-new-letter-in-front', title: "Each new letter goes in front", load: () => import('./chapters/01-each-new-letter-in-front') }],
});
