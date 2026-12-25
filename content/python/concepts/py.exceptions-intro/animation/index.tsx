import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.exceptions-intro',
  title: 'What exceptions are; reading a traceback',
  assumes: 'Python 3',
  chapters: [{ slug: 'read-it-bottom-up', title: 'Read it bottom up', load: () => import('./chapters/01-read-it-bottom-up') }],
});
