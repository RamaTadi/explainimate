import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.aurora-serverless-global',
  title: 'Aurora Serverless and Global Database',
  assumes: 'Aurora architecture and AWS regions',
  chapters: [{ slug: 'stretch-in-time-and-space', title: 'Stretch in time and in space', load: () => import('./chapters/01-stretch-in-time-and-space') }],
});
