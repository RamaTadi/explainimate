import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.parameter-count-scaling',
  title: 'Parameters, data and scaling laws',
  assumes: 'transformer language models trained on next-token prediction',
  chapters: [{ slug: 'bigger-predictably-better', title: 'Bigger, predictably better', load: () => import('./chapters/01-bigger-predictably-better') }],
});
