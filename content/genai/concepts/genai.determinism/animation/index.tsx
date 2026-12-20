import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.determinism',
  title: 'Why outputs differ run to run',
  assumes: 'sampling and temperature; Python 3 for the code',
  chapters: [{ slug: 'two-runs-diverge', title: 'Two runs diverge', load: () => import('./chapters/01-two-runs-diverge') }],
});
