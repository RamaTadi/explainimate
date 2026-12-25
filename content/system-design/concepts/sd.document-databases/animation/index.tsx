import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.document-databases',
  title: 'Document databases',
  assumes: 'SQL vs NoSQL; JSON',
  chapters: [{ slug: 'embed-or-reference', title: 'Embed or reference', load: () => import('./chapters/01-embed-or-reference') }],
});
