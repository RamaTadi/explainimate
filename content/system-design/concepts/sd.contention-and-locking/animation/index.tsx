import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.contention-and-locking',
  title: 'Double booking: contention and locking',
  assumes: 'A SQL database with transactions and row locks',
  chapters: [{ slug: 'the-last-seat', title: 'The last seat', load: () => import('./chapters/01-the-last-seat') }],
});
