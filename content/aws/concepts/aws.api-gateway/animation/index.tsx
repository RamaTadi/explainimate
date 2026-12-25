import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.api-gateway',
  title: 'API Gateway',
  assumes: 'AWS Lambda basics and HTTP requests; examples in Python',
  chapters: [{ slug: 'from-http-to-function', title: 'From HTTP request to function', load: () => import('./chapters/01-from-http-to-function') }],
});
