import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.prompt-tuning-adapters',
  title: 'Prompt tuning and adapters',
  assumes: 'LoRA and parameter-efficient fine-tuning; transformer blocks; embeddings',
  chapters: [{ slug: 'where-to-train', title: 'Train a few vectors at the input or a tiny layer in each block', load: () => import('./chapters/01-where-to-train') }],
});
