import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.contextual-embedding',
  title: 'Static vs contextual embeddings',
  assumes: 'embeddings and word embedding tables',
  chapters: [{ slug: 'two-banks', title: 'One word, two banks', load: () => import('./chapters/01-two-banks') }],
});
