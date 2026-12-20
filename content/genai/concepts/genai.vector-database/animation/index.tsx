import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.vector-database',
  title: 'Vector databases',
  assumes: 'embeddings and embedding space',
  chapters: [{ slug: 'a-home-for-vectors', title: 'A home for vectors', load: () => import('./chapters/01-a-home-for-vectors') }],
});
