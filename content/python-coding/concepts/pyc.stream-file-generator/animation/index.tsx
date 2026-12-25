import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.stream-file-generator',
  title: "Read a huge file one record at a time",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-record-in-memory', title: "Read a huge file one record at a time", load: () => import('./chapters/01-one-record-in-memory') }],
});
