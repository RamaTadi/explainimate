import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.text-to-image-prompting',
  title: 'Text-to-image conditioning',
  assumes: 'how a diffusion model removes noise step by step; Python 3 for the code',
  chapters: [{ slug: 'steer-every-step', title: 'Steer every step', load: () => import('./chapters/01-steer-every-step') }],
});
