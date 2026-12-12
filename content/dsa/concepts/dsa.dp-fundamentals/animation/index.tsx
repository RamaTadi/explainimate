import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dp-fundamentals',
  title: 'Defining state and transition (1D DP: stairs, house robber)',
  assumes: 'Python 3; tabulation; Big-O notation',
  chapters: [{ slug: 'state-and-transition', title: 'State and transition', load: () => import('./chapters/01-state-and-transition') }],
});
