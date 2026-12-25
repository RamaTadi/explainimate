import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dbt-materializations',
  title: 'Materializations: view, table, incremental, ephemeral',
  assumes: 'SQL views and dbt models',
  chapters: [{ slug: 'four-ways-to-save', title: 'One model, four ways to save it', load: () => import('./chapters/01-four-ways-to-save') }],
});
