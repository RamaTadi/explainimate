import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.instruction-tuning',
  title: 'Supervised fine-tuning for instructions',
  assumes: 'pretraining by next-token prediction',
  chapters: [{ slug: 'learn-to-answer', title: 'From rambling to answering', load: () => import('./chapters/01-learn-to-answer') }],
});
