import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.inheritance',
  title: 'Inheritance and method overriding',
  assumes: 'Python 3',
  chapters: [{ slug: 'which-class-answers', title: 'Which class answers?', load: () => import('./chapters/01-which-class-answers') }],
});
