import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.ci-cd-for-data',
  title: 'CI/CD and version control for pipelines',
  assumes: 'git and a pipeline written in Python and SQL',
  chapters: [{ slug: 'from-branch-to-production', title: 'From branch to production', load: () => import('./chapters/01-from-branch-to-production') }],
});
