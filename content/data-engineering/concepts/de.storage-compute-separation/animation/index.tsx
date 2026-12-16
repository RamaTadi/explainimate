import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.storage-compute-separation',
  title: 'Separation of storage and compute',
  assumes: 'a cloud data warehouse or lakehouse over object storage',
  chapters: [{ slug: 'scale-each-on-its-own', title: 'Scale each on its own', load: () => import('./chapters/01-scale-each-on-its-own') }],
});
