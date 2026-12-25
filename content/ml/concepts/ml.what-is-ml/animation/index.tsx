import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.what-is-ml',
  title: 'What is machine learning',
  assumes: 'no background; basic programming idea of if-rules',
  chapters: [{ slug: 'rules-vs-examples', title: 'Rules versus examples', load: () => import('./chapters/01-rules-vs-examples') }],
});
