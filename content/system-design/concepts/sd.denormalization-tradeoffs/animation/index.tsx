import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.denormalization-tradeoffs',
  title: 'Denormalization for reads',
  assumes: 'Basic system design',
  chapters: [{ slug: 'copy-for-fast-reads', title: 'Copy for fast reads', load: () => import('./chapters/01-copy-for-fast-reads') }],
});
