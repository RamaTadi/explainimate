import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.search-and-inverted-index',
  title: 'Search and the inverted index',
  assumes: 'Basic system design',
  chapters: [{ slug: 'word-to-documents', title: 'Word to documents', load: () => import('./chapters/01-word-to-documents') }],
});
