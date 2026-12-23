import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-1-2-3',
  title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3',
  assumes: 'HTTP requests and responses; TCP delivers bytes reliably and in order',
  chapters: [{ slug: 'three-files-three-versions', title: 'Three files, three versions', load: () => import('./chapters/01-three-files-three-versions') }],
});
