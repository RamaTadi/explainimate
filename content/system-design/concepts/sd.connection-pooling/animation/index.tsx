import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.connection-pooling',
  title: 'Connection pooling',
  assumes: 'Basic system design',
  chapters: [{ slug: 'borrow-and-return', title: 'Borrow and return', load: () => import('./chapters/01-borrow-and-return') }],
});
