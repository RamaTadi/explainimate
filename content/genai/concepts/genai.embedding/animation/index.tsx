import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.embedding',
  title: 'What is an embedding',
  assumes: 'tokens, token ids and what a vector is',
  chapters: [{ slug: 'numbers-that-mean', title: 'Numbers that carry meaning', load: () => import('./chapters/01-numbers-that-mean') }],
});
