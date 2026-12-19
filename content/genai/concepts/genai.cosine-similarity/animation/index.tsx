import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.cosine-similarity',
  title: 'Cosine similarity and distance metrics',
  assumes: 'embedding space, vectors and the dot product',
  chapters: [{ slug: 'angle-not-length', title: 'Angle, not length', load: () => import('./chapters/01-angle-not-length') }],
});
