import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.relational-algebra',
  title: 'Relational algebra: select, project, join',
  assumes: 'relational database theory',
  chapters: [{ slug: 'operators', title: 'Tables in, a table out', load: () => import('./chapters/01-operators') }],
});
