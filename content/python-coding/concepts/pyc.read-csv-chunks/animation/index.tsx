import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.read-csv-chunks',
  title: "Average a huge CSV file in chunks",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-piece-at-a-time', title: "Average a huge CSV file in chunks", load: () => import('./chapters/01-one-piece-at-a-time') }],
});
