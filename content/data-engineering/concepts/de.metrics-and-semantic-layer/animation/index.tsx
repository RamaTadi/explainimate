import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.metrics-and-semantic-layer',
  title: 'Metrics and the semantic layer',
  assumes: 'warehouse marts read by dashboards',
  chapters: [{ slug: 'one-definition', title: 'One definition, one number', load: () => import('./chapters/01-one-definition') }],
});
