import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.checkpointing-and-restart',
  title: 'Checkpoints and restartability',
  assumes: 'a multi-step batch pipeline',
  chapters: [{ slug: 'resume-from-checkpoint', title: 'Resume from the checkpoint', load: () => import('./chapters/01-resume-from-checkpoint') }],
});
