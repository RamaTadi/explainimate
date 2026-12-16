import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.object-storage',
  title: 'Object storage (S3-style)',
  assumes: 'general data engineering; S3-style object storage',
  chapters: [{ slug: 'a-flat-bucket-of-keys', title: 'A flat bucket of keys', load: () => import('./chapters/01-a-flat-bucket-of-keys') }],
});
