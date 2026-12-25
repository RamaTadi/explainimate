import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.file-sync-chunking',
  title: "File sync: chunking and deduplication",
  assumes: "a file-sync app like a shared drive, with object storage behind it",
  chapters: [{ slug: 'upload-only-what-changed', title: 'Upload only what changed', load: () => import('./chapters/01-upload-only-what-changed') }],
});
