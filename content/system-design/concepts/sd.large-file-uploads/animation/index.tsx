import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.large-file-uploads',
  title: 'Large file uploads and presigned URLs',
  assumes: 'Cloud object storage that supports presigned URLs and multipart uploads',
  chapters: [{ slug: 'parts-straight-to-storage', title: 'Parts straight to storage', load: () => import('./chapters/01-parts-straight-to-storage') }],
});
