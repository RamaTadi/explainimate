import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-status-codes',
  title: 'Status codes',
  assumes: 'An HTTP response starts with a status line',
  chapters: [{ slug: 'four-lanes', title: 'Four lanes of outcomes', load: () => import('./chapters/01-four-lanes') }],
});
