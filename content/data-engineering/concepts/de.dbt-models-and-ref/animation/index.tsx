import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dbt-models-and-ref',
  title: 'Models, ref() and the dependency graph',
  assumes: 'SQL and dbt basics',
  chapters: [{ slug: 'ref-builds-the-graph', title: 'ref() builds the graph', load: () => import('./chapters/01-ref-builds-the-graph') }],
});
