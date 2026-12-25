import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.api-gateway-auth-throttling',
  title: 'API Gateway: auth, throttling and stages',
  assumes: 'API Gateway routes and integrations; IAM roles',
  chapters: [{ slug: 'two-gates-before-your-code', title: 'Two gates before your code', load: () => import('./chapters/01-two-gates-before-your-code') }],
});
