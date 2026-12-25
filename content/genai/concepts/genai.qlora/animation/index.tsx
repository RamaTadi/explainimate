import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.qlora',
  title: 'QLoRA',
  assumes: 'LoRA; quantization; what a gradient is',
  chapters: [{ slug: 'four-bit-base', title: 'A 4-bit frozen base, 16-bit adapters', load: () => import('./chapters/01-four-bit-base') }],
});
