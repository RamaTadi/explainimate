import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.measure-types',
  title: 'Additive, semi-additive and non-additive measures',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'can-you-sum-it', title: 'Can you sum it?', load: () => import('./chapters/01-can-you-sum-it') }],
});
