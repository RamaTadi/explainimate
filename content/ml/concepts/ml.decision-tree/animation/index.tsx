import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.decision-tree',
  title: 'Decision trees (classification and regression)',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'twenty-questions', title: 'A chain of yes/no questions', load: () => import('./chapters/01-twenty-questions') }],
});
