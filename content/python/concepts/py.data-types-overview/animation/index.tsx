import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.data-types-overview',
  title: "Built-in data types at a glance",
  assumes: 'Python 3',
  chapters: [{ slug: 'types-at-a-glance', title: "Every value has a type", load: () => import('./chapters/01-types-at-a-glance') }],
});
