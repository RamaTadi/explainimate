import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.what-is-orchestration',
  title: "What orchestration is (and why cron isn't enough)",
  assumes: 'a multi-step batch pipeline',
  chapters: [{ slug: 'cron-vs-orchestrator', title: 'Cron vs an orchestrator', load: () => import('./chapters/01-cron-vs-orchestrator') }],
});
