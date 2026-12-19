import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.feed-forward-residual-norm',
  title: 'Feed-forward layers, residuals and layer norm',
  assumes: 'Multi-head attention, layer norm and skip connections',
  chapters: [{ slug: 'inside-the-block', title: 'The rest of the block', load: () => import('./chapters/01-inside-the-block') }],
});
