import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.user-data',
  title: 'User data and bootstrapping',
  assumes: 'what an EC2 instance is; basic Linux shell commands',
  chapters: [{ slug: 'runs-once-at-first-boot', title: 'A script that runs once at first boot', load: () => import('./chapters/01-runs-once-at-first-boot') }],
});
