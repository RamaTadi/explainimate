import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-pipeline',
  title: 'What a data pipeline is',
  assumes: 'Python 3',
  chapters: [{ slug: 'one-run-step-by-step', title: 'One pipeline run, step by step', load: () => import('./chapters/01-one-run-step-by-step') }],
});
