import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.legb-scope',
  title: "Scopes: LEGB, global and nonlocal",
  assumes: 'Python 3',
  chapters: [{ slug: 'lookup-order', title: "How Python looks up a name", load: () => import('./chapters/01-lookup-order') }],
});
