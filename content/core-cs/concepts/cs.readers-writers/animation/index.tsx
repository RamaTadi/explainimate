import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.readers-writers',
  title: 'Readers-writers problem',
  assumes: 'threads on a general-purpose OS',
  chapters: [{ slug: 'many-readers-one-writer', title: 'Many readers or one writer', load: () => import('./chapters/01-many-readers-one-writer') }],
});
