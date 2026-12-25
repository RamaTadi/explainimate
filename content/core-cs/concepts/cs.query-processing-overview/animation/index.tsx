import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.query-processing-overview',
  title: 'Query processing: parse, optimise, execute',
  assumes: 'a relational database such as PostgreSQL',
  chapters: [{ slug: 'text-to-rows', title: 'From SQL text to rows', load: () => import('./chapters/01-text-to-rows') }],
});
