import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mutability-and-immutability',
  title: "Mutable vs immutable types",
  assumes: 'Python 3',
  chapters: [{ slug: 'mutable-vs-immutable', title: "Mutable vs immutable", load: () => import('./chapters/01-mutable-vs-immutable') }],
});
