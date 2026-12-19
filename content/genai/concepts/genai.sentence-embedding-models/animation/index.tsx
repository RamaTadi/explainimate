import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.sentence-embedding-models',
  title: 'Text embedding models and dimensions',
  assumes: 'embeddings and nearest neighbours in embedding space',
  chapters: [{ slug: 'one-text-one-vector', title: 'One text, one vector', load: () => import('./chapters/01-one-text-one-vector') }],
});
