import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ec2-lifecycle',
  title: 'Instance states: stop, terminate, hibernate',
  assumes: 'what an EC2 instance is',
  chapters: [{ slug: 'what-survives', title: 'What survives each state', load: () => import('./chapters/01-what-survives') }],
});
