import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.funnel-conversion',
  title: "Compute funnel counts and step-to-step conversion",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Compute funnel counts and step-to-step conversion", load: () => import('./chapters/01-walkthrough') }],
});
