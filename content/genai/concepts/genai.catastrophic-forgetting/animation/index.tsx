import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.catastrophic-forgetting',
  title: 'Catastrophic forgetting',
  assumes: 'fine-tuning and its pitfalls; Python 3 for the data mix',
  chapters: [{ slug: 'overwrite', title: 'New training overwrites shared weights', load: () => import('./chapters/01-overwrite') }],
});
