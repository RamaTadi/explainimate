import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.fine-tuning',
  title: 'What is fine-tuning',
  assumes: 'a pretrained large language model; Python 3 for the data example',
  chapters: [{ slug: 'specialise', title: 'A pretrained model specialises', load: () => import('./chapters/01-specialise') }],
});
