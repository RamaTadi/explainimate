import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.diffusion',
  title: 'Diffusion models for images',
  assumes: 'what generative AI is and how a network learns from a loss; Python 3 with NumPy for the code',
  chapters: [{ slug: 'noise-to-image', title: 'From noise to image', load: () => import('./chapters/01-noise-to-image') }],
});
