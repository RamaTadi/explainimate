import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.read-heavy-vs-write-heavy',
  title: 'Read-heavy vs write-heavy systems',
  assumes: 'Web systems backed by a database',
  chapters: [{ slug: 'follow-the-ratio', title: 'Follow the ratio', load: () => import('./chapters/01-follow-the-ratio') }],
});
