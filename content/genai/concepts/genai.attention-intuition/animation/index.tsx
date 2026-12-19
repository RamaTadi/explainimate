import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.attention-intuition',
  title: 'Attention: looking at the relevant words',
  assumes: 'Embeddings as vectors of numbers',
  chapters: [{ slug: 'what-does-it-mean', title: 'What does "it" mean?', load: () => import('./chapters/01-what-does-it-mean') }],
});
