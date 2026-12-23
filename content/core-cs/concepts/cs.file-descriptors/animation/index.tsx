import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.file-descriptors',
  title: 'File descriptors and standard streams',
  assumes: 'Python 3 on Linux or macOS',
  chapters: [{ slug: 'the-fd-table', title: 'The descriptor table', load: () => import('./chapters/01-the-fd-table') }],
});
