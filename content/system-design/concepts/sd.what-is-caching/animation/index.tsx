import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.what-is-caching',
  title: 'What caching is, why it works, hit ratio',
  assumes: 'A client reading data from a server with a database',
  chapters: [{ slug: 'shelf-and-warehouse', title: 'A shelf in front of a warehouse', load: () => import('./chapters/01-shelf-and-warehouse') }],
});
