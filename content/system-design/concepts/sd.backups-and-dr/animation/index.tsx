import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.backups-and-dr',
  title: 'Backups, RPO and RTO',
  assumes: 'A database with a replica',
  chapters: [{ slug: 'the-bad-afternoon', title: 'The bad afternoon', load: () => import('./chapters/01-the-bad-afternoon') }],
});
