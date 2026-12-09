import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.matrices-and-matmul',
  title: 'Matrices and matrix multiplication',
  assumes: 'high-school algebra; Python 3 with NumPy for the code',
  chapters: [{ slug: 'rows-meet-columns', title: 'Rows meet columns', load: () => import('./chapters/01-rows-meet-columns') }],
});
