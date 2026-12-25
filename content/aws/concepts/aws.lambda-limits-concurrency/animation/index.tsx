import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-limits-concurrency',
  title: 'Timeout, memory and concurrency',
  assumes: 'AWS Lambda basics and cold starts',
  chapters: [{ slug: 'slots-in-a-shared-pool', title: 'Slots in a shared pool', load: () => import('./chapters/01-slots-in-a-shared-pool') }],
});
