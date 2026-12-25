import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.object-storage-and-blobs',
  title: 'Object / blob storage',
  assumes: 'Basic system design',
  chapters: [{ slug: 'bytes-in-buckets', title: 'Bytes in buckets', load: () => import('./chapters/01-bytes-in-buckets') }],
});
