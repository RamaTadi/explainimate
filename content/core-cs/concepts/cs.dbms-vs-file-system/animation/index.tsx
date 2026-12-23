import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dbms-vs-file-system',
  title: 'DBMS vs file system',
  assumes: 'any operating system with files',
  chapters: [{ slug: 'one-update', title: 'One update, two copies', load: () => import('./chapters/01-one-update') }],
});
