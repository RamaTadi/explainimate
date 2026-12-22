import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.two-phase-commit',
  title: "Two-phase commit",
  assumes: "Two databases owned by one system",
  chapters: [{ slug: 'prepare-then-commit', title: "Prepare, then commit", load: () => import('./chapters/01-prepare-then-commit') }],
});
