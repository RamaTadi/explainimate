import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.read-write-pointers',
  title: 'Same-direction pointers: compacting in place',
  assumes: 'two pointers and in-place array updates; Python lists and for loops',
  chapters: [{ slug: 'reader-and-writer', title: 'A fast reader and a slow writer', load: () => import('./chapters/01-reader-and-writer') }],
});
