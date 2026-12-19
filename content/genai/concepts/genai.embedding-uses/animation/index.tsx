import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.embedding-uses',
  title: 'What embeddings are used for',
  assumes: 'embeddings and nearest neighbours in embedding space',
  chapters: [{ slug: 'one-map-many-uses', title: 'One map, many uses', load: () => import('./chapters/01-one-map-many-uses') }],
});
