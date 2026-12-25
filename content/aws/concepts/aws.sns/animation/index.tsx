import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sns',
  title: 'SNS topics and fan-out',
  assumes: 'Services that need to react to the same event',
  chapters: [{ slug: 'one-publish-many-copies', title: 'One publish, many copies', load: () => import('./chapters/01-one-publish-many-copies') }],
});
