import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.finetune-pitfalls',
  title: 'Fine-tuning pitfalls and catastrophic forgetting',
  assumes: 'fine-tuning an LLM; overfitting; training and validation loss',
  chapters: [{ slug: 'worse-model', title: 'How fine-tuning makes a model worse', load: () => import('./chapters/01-worse-model') }],
});
