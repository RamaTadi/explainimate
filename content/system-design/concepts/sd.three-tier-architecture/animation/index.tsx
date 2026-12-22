import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.three-tier-architecture',
  title: 'Three-tier architecture',
  assumes: 'web applications',
  chapters: [{ slug: 'three-tiers', title: 'Three tiers', load: () => import('./chapters/01-three-tiers') }],
});
