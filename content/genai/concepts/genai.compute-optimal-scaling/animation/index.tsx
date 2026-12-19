import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.compute-optimal-scaling',
  title: 'Compute-optimal scaling (Chinchilla idea)',
  assumes: 'transformer language models trained on next-token prediction',
  chapters: [{ slug: 'splitting-the-budget', title: 'Splitting a fixed compute budget', load: () => import('./chapters/01-splitting-the-budget') }],
});
