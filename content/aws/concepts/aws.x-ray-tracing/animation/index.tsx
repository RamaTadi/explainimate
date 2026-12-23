import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.x-ray-tracing',
  title: 'X-Ray and distributed tracing',
  assumes: 'CloudWatch metrics and logs; API Gateway and Lambda',
  chapters: [{ slug: 'where-did-the-time-go', title: 'Where did the time go?', load: () => import('./chapters/01-where-did-the-time-go') }],
});
