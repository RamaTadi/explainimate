import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.schema-and-serialization',
  title: 'Schema and serialization/deserialization',
  assumes: 'Python 3',
  chapters: [{ slug: 'bytes-and-the-key', title: 'Bytes and the key', load: () => import('./chapters/01-bytes-and-the-key') }],
});
