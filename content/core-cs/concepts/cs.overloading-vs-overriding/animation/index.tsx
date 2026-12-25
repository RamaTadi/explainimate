import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.overloading-vs-overriding',
  title: 'Overloading vs overriding',
  assumes: 'Java-style classes; Python supports overriding but not overloading',
  chapters: [{ slug: 'same-name-two-rules', title: 'Same name, two different rules', load: () => import('./chapters/01-same-name-two-rules') }],
});
