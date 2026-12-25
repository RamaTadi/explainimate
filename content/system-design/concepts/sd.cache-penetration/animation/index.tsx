import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-penetration',
  title: 'Cache penetration',
  assumes: 'A cache-aside setup in front of a database',
  chapters: [{ slug: 'missing-keys-slip-through', title: 'Missing keys slip through', load: () => import('./chapters/01-missing-keys-slip-through') }],
});
