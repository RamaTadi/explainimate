import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.compression',
  title: 'Compression: gzip, snappy, zstd',
  assumes: 'Python 3 with pandas and pyarrow',
  chapters: [{ slug: 'size-vs-speed', title: 'Size vs speed', load: () => import('./chapters/01-size-vs-speed') }],
});
