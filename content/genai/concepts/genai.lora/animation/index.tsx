import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.lora',
  title: 'LoRA and parameter-efficient fine-tuning',
  assumes: 'fine-tuning an LLM; matrix multiplication; Python 3 with NumPy',
  chapters: [{ slug: 'low-rank', title: 'Two thin matrices beside a frozen one', load: () => import('./chapters/01-low-rank') }],
});
