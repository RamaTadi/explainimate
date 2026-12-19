import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.finetune-data-prep',
  title: 'Preparing fine-tuning data',
  assumes: 'instruction tuning; Python 3 dictionaries',
  chapters: [{ slug: 'clean-pairs', title: 'From messy logs to clean instruction-response pairs', load: () => import('./chapters/01-clean-pairs') }],
});
