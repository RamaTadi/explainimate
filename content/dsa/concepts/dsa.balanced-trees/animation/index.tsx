import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.balanced-trees',
  title: 'Why balance matters (AVL/red-black idea, no code)',
  assumes: 'Binary search trees',
  chapters: [{ slug: 'chain-or-bush', title: 'Chain or bush', load: () => import('./chapters/01-chain-or-bush') }],
});
