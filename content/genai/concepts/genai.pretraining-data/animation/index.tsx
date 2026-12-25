import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.pretraining-data',
  title: 'Pretraining data and its problems',
  assumes: 'pretraining by next-token prediction',
  chapters: [{ slug: 'pipeline', title: 'From web crawl to training mix', load: () => import('./chapters/01-pipeline') }],
});
