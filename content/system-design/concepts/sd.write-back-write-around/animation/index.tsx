import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.write-back-write-around',
  title: 'Write-back and write-around',
  assumes: 'An app, a cache and a database; write-through',
  chapters: [{ slug: 'later-or-around', title: 'Write later, or write around', load: () => import('./chapters/01-later-or-around') }],
});
