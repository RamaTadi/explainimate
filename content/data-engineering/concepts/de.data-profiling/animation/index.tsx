import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-profiling',
  title: 'Data profiling',
  assumes: 'Python with pandas',
  chapters: [{ slug: 'scan-a-column', title: 'Scanning a column', load: () => import('./chapters/01-scan-a-column') }],
});
