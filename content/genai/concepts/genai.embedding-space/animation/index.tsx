import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.embedding-space',
  title: 'Embedding space: similar meaning is nearby',
  assumes: 'what an embedding is',
  chapters: [{ slug: 'nearest-neighbours', title: 'Finding the nearest neighbours', load: () => import('./chapters/01-nearest-neighbours') }],
});
