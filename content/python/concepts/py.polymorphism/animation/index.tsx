import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.polymorphism',
  title: 'Polymorphism and duck typing',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-call-many-answers', title: 'One call, many answers', load: () => import('./chapters/01-one-call-many-answers') }],
});
