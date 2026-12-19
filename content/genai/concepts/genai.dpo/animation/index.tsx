import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.dpo',
  title: 'Direct preference optimisation (DPO)',
  assumes: 'RLHF basics: preference pairs and a reward model; log and probability',
  chapters: [{ slug: 'pairs', title: 'Preference pairs train the model directly', load: () => import('./chapters/01-pairs') }],
});
